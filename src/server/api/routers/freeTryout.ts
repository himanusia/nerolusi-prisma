import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  fieldSchema,
  hasOptions,
  readAnswers,
  type Answer,
  type FormField,
} from "~/lib/freeTryout";
import {
  adminProcedure,
  createTRPCRouter,
  publicProcedure,
  userProcedure,
} from "~/server/api/trpc";

/** Koin yang diberikan saat admin memverifikasi pendaftaran. */
const COIN_REWARD = 1;

const bad = (message: string) =>
  new TRPCError({ code: "BAD_REQUEST", message });

const settings = z.object({
  title: z.string().trim().min(1, "Judul tidak boleh kosong").max(100),
  groupLink: z
    .string()
    .trim()
    .url("Link grup tidak valid")
    .startsWith("https://", "Link grup harus diawali https://"),
  isOpen: z.boolean(),
  fields: z.array(fieldSchema).min(1, "Form minimal punya 1 pertanyaan").max(30),
});

export const freeTryoutRouter = createTRPCRouter({
  /** Untuk tombol di beranda, boleh dilihat guest. */
  getButton: publicProcedure.query(async ({ ctx }) => {
    const latest = await ctx.db.freeTryout.findFirst({
      orderBy: [{ isOpen: "desc" }, { id: "desc" }],
      select: { title: true, isOpen: true },
    });
    return { configured: !!latest, title: latest?.isOpen ? latest.title : null };
  }),

  /** Form yang sedang dibuka, beserta status pendaftaran user. */
  getForm: userProcedure.query(async ({ ctx }) => {
    const event = await ctx.db.freeTryout.findFirst({
      where: { isOpen: true },
      orderBy: { id: "desc" },
    });
    if (!event) return null;

    const registration = await ctx.db.freeTryoutRegistration.findUnique({
      where: {
        freeTryoutId_userId: {
          freeTryoutId: event.id,
          userId: ctx.session.user.id,
        },
      },
      select: { status: true },
    });
    return {
      id: event.id,
      title: event.title,
      fields: event.fields as FormField[],
      status: registration?.status ?? null,
      // Link grup hanya diberikan setelah mendaftar.
      groupLink: registration ? event.groupLink : null,
    };
  }),

  register: userProcedure
    .input(
      z.object({
        freeTryoutId: z.number().int(),
        values: z.record(z.union([z.string(), z.array(z.string()).max(30)])),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const event = await ctx.db.freeTryout.findUnique({
        where: { id: input.freeTryoutId },
      });
      if (!event?.isOpen) throw bad("Pendaftaran sudah ditutup.");

      const { answers, error } = readAnswers(
        event.fields as FormField[],
        input.values,
      );
      if (!answers) throw bad(error);

      // createMany + skipDuplicates: klik dua kali tidak membuat data dobel.
      await ctx.db.freeTryoutRegistration.createMany({
        data: [
          {
            freeTryoutId: event.id,
            userId: ctx.session.user.id,
            answers,
          },
        ],
        skipDuplicates: true,
      });
      // Yang ditolak boleh mengirim ulang, misalnya karena screenshot salah.
      await ctx.db.freeTryoutRegistration.updateMany({
        where: {
          freeTryoutId: event.id,
          userId: ctx.session.user.id,
          status: "rejected",
        },
        data: { answers, status: "pending", createdAt: new Date() },
      });
      return { groupLink: event.groupLink };
    }),

  // ---- Admin ----

  adminList: adminProcedure.query(async ({ ctx }) => {
    const events = await ctx.db.freeTryout.findMany({
      orderBy: { id: "desc" },
      include: { _count: { select: { registrations: true } } },
    });
    return events.map((e) => ({ ...e, fields: e.fields as FormField[] }));
  }),

  /** Tanpa `id` berarti membuat free tryout baru. */
  save: adminProcedure
    .input(settings.extend({ id: z.number().int().optional() }))
    .mutation(async ({ ctx, input }) => {
      const fields = input.fields as FormField[];
      for (const field of fields) {
        if (hasOptions(field.type) && !field.options.length) {
          throw bad(`"${field.label}" belum punya pilihan jawaban.`);
        }
      }
      if (new Set(fields.map((f) => f.id)).size !== fields.length) {
        throw bad("Ada pertanyaan dengan ID yang sama.");
      }

      const data = {
        title: input.title!,
        groupLink: input.groupLink!,
        isOpen: input.isOpen!,
        fields,
      };
      return await ctx.db.$transaction(async (tx) => {
        const saved = input.id
          ? await tx.freeTryout.update({ where: { id: input.id }, data })
          : await tx.freeTryout.create({ data });
        // Hanya satu pendaftaran yang dibuka pada satu waktu.
        if (saved.isOpen) {
          await tx.freeTryout.updateMany({
            where: { id: { not: saved.id }, isOpen: true },
            data: { isOpen: false },
          });
        }
        return { id: saved.id };
      });
    }),

  registrations: adminProcedure
    .input(z.object({ freeTryoutId: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db.freeTryoutRegistration.findMany({
        where: { freeTryoutId: input.freeTryoutId },
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true, token: true } },
        },
      });
      return rows.map((r) => ({ ...r, answers: r.answers as Answer[] }));
    }),

  /** Verifikasi memberi koin. Sekali terverifikasi tidak bisa diulang. */
  verify: adminProcedure
    .input(z.object({ ids: z.array(z.string()).min(1).max(1000) }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.db.$transaction(
        async (tx) => {
          let verified = 0;
          for (const id of new Set(input.ids)) {
            // Syarat status membuat koin tidak bisa diberikan dua kali,
            // walau dua admin menekan tombol bersamaan.
            const { count } = await tx.freeTryoutRegistration.updateMany({
              where: { id, status: { not: "verified" } },
              data: { status: "verified", verifiedAt: new Date() },
            });
            if (!count) continue;

            const { userId } =
              await tx.freeTryoutRegistration.findUniqueOrThrow({
                where: { id },
                select: { userId: true },
              });
            await tx.user.update({
              where: { id: userId },
              data: { token: { increment: COIN_REWARD } },
            });
            verified++;
          }
          return { verified };
        },
        { timeout: 60000 },
      );
    }),

  reject: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Yang sudah terverifikasi tidak bisa ditolak karena koinnya sudah masuk.
      const { count } = await ctx.db.freeTryoutRegistration.updateMany({
        where: { id: input.id, status: "pending" },
        data: { status: "rejected" },
      });
      if (!count) throw bad("Pendaftaran ini sudah diproses.");
    }),
});
