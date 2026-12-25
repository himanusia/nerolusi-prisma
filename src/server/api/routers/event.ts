import { z } from "zod";
import {
  createTRPCRouter,
  publicProcedure,
  userProcedure,
} from "~/server/api/trpc";

export const eventRouter = createTRPCRouter({
  getAllEvents: publicProcedure
    .input(
      z
        .object({
          limit: z.number().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const now = new Date();
      const whereClause = {
        AND: [
          {
            OR: [
              { endTime: { gte: now } },
              { endTime: null }, // Include events without end time
            ],
          },
          {
            OR: [
              { classId: ctx.session?.user?.classid ?? null},
              { classId: null },
            ],
          },
        ],
      };
      const events = await ctx.db.event.findMany({
        where: whereClause,
        orderBy: [{ startTime: "asc" }, { createdAt: "desc" }],
        take: input?.limit,
      });

      // Link kegiatan hanya untuk yang sudah login.
      return ctx.session?.user
        ? events
        : events.map((event) => ({ ...event, url: null }));
    }),

  // Get event by ID
  getEventById: userProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const event = await ctx.db.event.findUnique({
        where: { id: input.id },
      });

      if (!event) {
        throw new Error("Event not found");
      }

      return event;
    }),
});
