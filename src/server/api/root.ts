import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";
import { userRouter } from "./routers/user";
import { classRouter } from "./routers/class";
import { packageRouter } from "./routers/package";
import { videoRouter } from "./routers/video";
import { fileRouter } from "./routers/file";
import { quizRouter } from "./routers/quiz";
import { adminRouter } from "./routers/admin";
import { materiRouter } from "./routers/materi";
import { modulRouter } from "./routers/modul";
import { paymentRouter } from "./routers/payment";
import { eventRouter } from "./routers/event";
import { majorRouter } from "./routers/major";
import { analysisRouter } from "./routers/analysis";
import { freeTryoutRouter } from "./routers/freeTryout";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  user: userRouter,
  class: classRouter,
  package: packageRouter,
  video: videoRouter,
  file: fileRouter,
  quiz: quizRouter,
  admin: adminRouter,
  materi: materiRouter,
  modul: modulRouter,
  payment: paymentRouter,
  event: eventRouter,
  major: majorRouter,
  analysis: analysisRouter,
  freeTryout: freeTryoutRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
