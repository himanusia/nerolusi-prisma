import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { adminProcedure, createTRPCRouter } from "~/server/api/trpc";

const name = z.string().trim().min(1, "Nama tidak boleh kosong").max(200);
const passingGrade = z.number().int().min(0).max(1000).nullable();

const importRow = z.object({
  university: name,
  major: z.string().trim().max(200),
  passingGrade,
});

/** Nama dianggap sama walau beda huruf besar atau spasi. */
const key = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase();

const duplicate = (message: string) =>
  new TRPCError({ code: "CONFLICT", message });

/** CRUD universitas dan jurusan impian, khusus admin. */
export const majorRouter = createTRPCRouter({
  list: adminProcedure.query(async ({ ctx }) => {
    return await ctx.db.university.findMany({
      orderBy: { name: "asc" },
      include: {
        Major: {
          orderBy: { name: "asc" },
          include: { _count: { select: { UserMajorChoice: true } } },
        },
      },
    });
  }),

  createUniversity: adminProcedure
    .input(z.object({ name }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.university.findFirst({
        where: { name: { equals: input.name, mode: "insensitive" } },
      });
      if (existing) throw duplicate("Universitas ini sudah ada");

      return await ctx.db.university.create({ data: { name: input.name } });
    }),

  updateUniversity: adminProcedure
    .input(z.object({ id: z.number().int(), name }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.university.findFirst({
        where: {
          name: { equals: input.name, mode: "insensitive" },
          id: { not: input.id },
        },
      });
      if (existing) throw duplicate("Universitas ini sudah ada");

      return await ctx.db.university.update({
        where: { id: input.id },
        data: { name: input.name },
      });
    }),

  // Jurusan di universitas ini dan pilihan siswa ikut terhapus (cascade).
  deleteUniversity: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.university.delete({ where: { id: input.id } });
    }),

  createMajor: adminProcedure
    .input(z.object({ universityId: z.number().int(), name, passingGrade }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.major.findFirst({
        where: {
          universityId: input.universityId,
          name: { equals: input.name, mode: "insensitive" },
        },
      });
      if (existing) throw duplicate("Jurusan ini sudah ada di universitas tersebut");

      return await ctx.db.major.create({
        data: {
          universityId: input.universityId!,
          name: input.name!,
          passingGrade: input.passingGrade,
        },
      });
    }),

  updateMajor: adminProcedure
    .input(z.object({ id: z.number().int(), name, passingGrade }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const current = await ctx.db.major.findUnique({ where: { id } });
      if (!current) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Jurusan tidak ditemukan" });
      }

      const existing = await ctx.db.major.findFirst({
        where: {
          universityId: current.universityId,
          name: { equals: data.name, mode: "insensitive" },
          id: { not: id },
        },
      });
      if (existing) throw duplicate("Jurusan ini sudah ada di universitas tersebut");

      return await ctx.db.major.update({ where: { id }, data });
    }),

  // Pilihan siswa untuk jurusan ini ikut terhapus (cascade).
  deleteMajor: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.major.delete({ where: { id: input.id } });
    }),

  /**
   * Import dari Excel. Hanya menambah data baru dan mengubah passing grade,
   * tidak pernah menghapus. `dryRun` menghitung tanpa menyimpan.
   */
  importRows: adminProcedure
    .input(
      z.object({
        rows: z.array(importRow).min(1).max(20000),
        dryRun: z.boolean(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.$transaction(
        async (tx) => {
          const existing = await tx.university.findMany({
            include: { Major: true },
            orderBy: { id: "asc" },
          });
          const byName = new Map(existing.map((u) => [key(u.name), u]));

          const newUniversities = new Map<string, string>();
          const newMajors = new Map<
            string,
            { campus: string; name: string; passingGrade: number | null }
          >();
          const changes = new Map<number, number>();

          for (const row of input.rows) {
            const campus = key(row.university!);
            const university = byName.get(campus);
            if (!university && !newUniversities.has(campus)) {
              newUniversities.set(campus, row.university!);
            }
            if (!row.major) continue;

            const major = university?.Major.find(
              (m) => key(m.name) === key(row.major!),
            );
            const grade = row.passingGrade ?? null;
            if (major) {
              // Sel kosong tidak menghapus passing grade yang sudah ada.
              if (grade !== null && grade !== major.passingGrade) {
                changes.set(major.id, grade);
              }
              continue;
            }

            const id = `${campus}|${key(row.major)}`;
            newMajors.set(id, {
              campus,
              name: row.major,
              passingGrade: grade ?? newMajors.get(id)?.passingGrade ?? null,
            });
          }

          const summary = {
            universities: newUniversities.size,
            majors: newMajors.size,
            updated: changes.size,
          };
          if (input.dryRun) return summary;

          const ids = new Map(existing.map((u) => [key(u.name), u.id]));
          if (newUniversities.size) {
            const created = await tx.university.createManyAndReturn({
              data: [...newUniversities.values()].map((value) => ({
                name: value,
              })),
            });
            for (const u of created) ids.set(key(u.name), u.id);
          }
          if (newMajors.size) {
            await tx.major.createMany({
              data: [...newMajors.values()].map((m) => ({
                universityId: ids.get(m.campus)!,
                name: m.name,
                passingGrade: m.passingGrade,
              })),
            });
          }
          for (const [id, grade] of changes) {
            await tx.major.update({
              where: { id },
              data: { passingGrade: grade },
            });
          }
          return summary;
        },
        { timeout: 60000, maxWait: 10000 },
      );
    }),
});
