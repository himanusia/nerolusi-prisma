import { type PrismaClient } from "@prisma/client";

import { getSubtestResult, getTryoutSummary } from "~/lib/tryoutScore";
import { sortSubtests } from "~/app/(main)/(soal)/tryout/[packageId]/_components/subtest-utils";

/** Riwayat tryout (UTBK dan TKA) per user, paket terbaru di atas. */
export async function getActivities(db: PrismaClient, userIds: string[]) {
  const where = { userId: { in: userIds } };
  const packages = await db.package.findMany({
    where: {
      type: "tryout",
      subtests: { some: { quizSession: { some: where } } },
    },
    select: {
      id: true,
      name: true,
      mode: true,
      subtests: {
        select: {
          id: true,
          type: true,
          quizSession: {
            where,
            orderBy: { startTime: "desc" },
            select: {
              userId: true,
              startTime: true,
              score: true,
              numQuestion: true,
              numAnswered: true,
              numCorrect: true,
            },
          },
        },
      },
    },
  });

  const activityOf = (userId: string) =>
    packages
      .flatMap((pkg) => {
        const sessions = pkg.subtests.flatMap((subtest) =>
          subtest.quizSession.filter((q) => q.userId === userId),
        );
        if (!sessions.length) return [];

        const results = sortSubtests(pkg.subtests).map((subtest) => {
          const own = subtest.quizSession.filter((q) => q.userId === userId);
          // Pengerjaan selesai terbaru; yang belum selesai tidak punya skor.
          const done = own.find((q) => q.score != null);
          return {
            done,
            subtest: {
              id: subtest.id,
              type: subtest.type,
              status: done
                ? ("done" as const)
                : own.length
                  ? ("started" as const)
                  : ("none" as const),
              ...getSubtestResult(done),
            },
          };
        });

        return [
          {
            id: pkg.id,
            name: pkg.name,
            mode: pkg.mode === "utbk" ? ("UTBK" as const) : ("TKA" as const),
            lastActivity: new Date(
              Math.max(...sessions.map((q) => q.startTime.getTime())),
            ),
            averageScore: getTryoutSummary(results.map((r) => r.done))
              .averageScore,
            subtests: results.map((r) => r.subtest),
          },
        ];
      })
      .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());

  return Object.fromEntries(userIds.map((id) => [id, activityOf(id)]));
}
