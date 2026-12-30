import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  compareRapor,
  latestGrade,
  majorDetailSchema,
} from "~/lib/jurusanDetail";
import {
  createTRPCRouter,
  publicProcedure,
  subscriberProcedure,
  userProcedure,
} from "~/server/api/trpc";

const id = z.number().int();
const include = { university: true, detail: true } as const;

type MajorRow = {
  id: number;
  name: string;
  university: { name: string };
  detail: { data: unknown } | null;
};

/** Baris yang datanya rusak dilewati, supaya halaman tetap terbuka. */
const toMajor = (row: MajorRow) => {
  const parsed = majorDetailSchema.safeParse(row.detail?.data);
  if (!parsed.success) return [];
  const { data } = parsed;
  return [
    { id: row.id, name: row.name, university: row.university.name, detail: data },
  ];
};

/** Halaman Cek Peluang PTN. */
export const analysisRouter = createTRPCRouter({
  /** Hanya jurusan yang datanya sudah diisi admin. */
  options: publicProcedure.query(({ ctx }) =>
    ctx.db.university.findMany({
      where: { Major: { some: { detail: { isNot: null } } } },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        Major: {
          where: { detail: { isNot: null } },
          orderBy: { name: "asc" },
          select: { id: true, name: true },
        },
      },
    }),
  ),

  /** Untuk yang belum login: hanya deskripsi, tanpa angka analisis. */
  info: publicProcedure
    .input(z.object({ id }))
    .query(async ({ ctx, input }) => {
      const row = await ctx.db.major.findUnique({
        where: { id: input.id },
        include,
      });
      const [major] = row ? toMajor(row) : [];
      if (!major) return null;
      const { jenjang, rumpun, deskripsi, matkul, prospek } = major.detail;
      return {
        id: major.id,
        name: major.name,
        university: major.university,
        detail: { jenjang, rumpun, deskripsi, matkul, prospek },
      };
    }),

  get: userProcedure
    .input(z.object({ ids: z.array(id).min(1).max(4) }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db.major.findMany({
        where: { id: { in: input.ids } },
        include,
      });
      return rows.flatMap(toMajor);
    }),

  /** Tiga jurusan serumpun dengan passing grade tepat di bawahnya. */
  alternatives: userProcedure
    .input(z.object({ id, jalur: z.enum(["snbp", "snbt"]) }))
    .query(async ({ ctx, input }) => {
      const row = await ctx.db.major.findUnique({
        where: { id: input.id },
        include,
      });
      const [current] = row ? toMajor(row) : [];
      const target = current && latestGrade(current.detail, input.jalur!);
      if (!current?.detail.rumpun || !target) return [];

      const family = await ctx.db.major.findMany({
        where: {
          id: { not: current.id },
          detail: { data: { path: ["rumpun"], equals: current.detail.rumpun } },
        },
        include,
      });
      return family
        .flatMap(toMajor)
        .map(({ detail, ...major }) => ({
          ...major,
          grade: latestGrade(detail, input.jalur!) ?? 0,
        }))
        .filter((major) => major.grade > 0 && major.grade < target)
        .sort((a, b) => b.grade - a.grade)
        .slice(0, 3)
        .map((major) => ({
          ...major,
          diff: Math.round((target - major.grade) * 10) / 10,
        }));
    }),

  /** Fitur premium: untuk siswa yang enroll UTBK atau TKA. */
  checkRapor: subscriberProcedure
    .input(
      z.object({
        id,
        average: z.number().min(0).max(100),
        subjects: z.array(z.number().min(0).max(100)).length(2),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const row = await ctx.db.major.findUnique({
        where: { id: input.id },
        include,
      });
      const [major] = row ? toMajor(row) : [];
      const passingGrade = major && latestGrade(major.detail, "snbp");
      if (!passingGrade) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Passing grade rapor jurusan ini belum diisi.",
        });
      }
      return {
        passingGrade,
        ...compareRapor(passingGrade, input.average!, input.subjects!),
      };
    }),
});
