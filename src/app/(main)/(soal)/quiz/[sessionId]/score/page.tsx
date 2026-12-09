"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getSubjectByName } from "~/app/_components/constants";
import { Button } from "~/app/_components/ui/button";
import ErrorPage from "~/app/error";
import LoadingPage from "~/app/loading";
import { api } from "~/trpc/react";

export default function ScorePage() {
  const { sessionId } = useParams();
  const router = useRouter();
  const [scorePercantage, setScorePercantage] = useState(0);
  const [subjectSlug, setSubjectSlug] = useState("");
  const [completedAt, setCompletedAt] = useState("");

  const sessionIdString = Array.isArray(sessionId)
    ? sessionId[0]
    : (sessionId ?? "");

  const {
    data: quizResult,
    isLoading,
    isError,
  } = api.quiz.getQuizSessionResult.useQuery({
    sessionId: sessionIdString,
  });

  const session = useSession();

  const startSessionMutation = api.quiz.createSession.useMutation();
  const getSessionMutation = api.quiz.getSession.useMutation();

  async function goToQuizSession(subtestId: string, duration: number) {
    if (!session.data || !session.data.user) {
      toast.error("Anda harus login terlebih dahulu");
      return;
    }

    const userId = session.data.user.id;

    try {
      const quizSession = await startSessionMutation.mutateAsync({
        userId,
        subtestId,
        duration: duration ?? 10000,
      });

      router.push(`/quiz/${quizSession.id}`);
    } catch (error) {
      console.error(error);
      toast.error("Error creating session", {
        description: error.message,
      });
    }
  }

  useEffect(() => {
    if (
      !isLoading &&
      !isError &&
      (!quizResult ||
        quizResult?.score === undefined ||
        quizResult?.score === null)
    ) {
      router.push(`/quiz/${sessionIdString}/`);
    }
  }, [quizResult, isLoading, isError, router, sessionIdString]);

  useEffect(() => {
    if (!isLoading && !isError) {
      setScorePercantage(
        Math.round((quizResult.numCorrect / quizResult.numQuestion) * 100),
      );
      setSubjectSlug(
        getSubjectByName(quizResult.subtest.topics?.material.subject.name ?? "")
          ?.slug || "",
      );
      setCompletedAt(
        new Date(quizResult.endTime).toLocaleDateString("id-ID", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    }
  }, [quizResult, isLoading, isError, router, sessionIdString]);
  if (isLoading) {
    return <LoadingPage />;
  }

  if (isError) {
    return <ErrorPage />;
  }

  const tone =
    scorePercantage >= 80 ? "great" : scorePercantage >= 60 ? "good" : "low";
  const ringColor =
    tone === "low" ? "#c2412d" : tone === "good" ? "#9a5d06" : "#2b7f57";
  const wrong = quizResult.numQuestion - quizResult.numCorrect;
  const topicName =
    quizResult.subtest.topics?.name ?? quizResult.subtest.package?.name;

  return (
    <div className="nero-in mx-auto flex w-full max-w-[880px] flex-col gap-5">
      {/* Score Card */}
      <div className="grid items-center gap-8 rounded-2xl border border-nero-line bg-white p-6 text-center sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:text-left">
        <div
          className="relative mx-auto grid size-40 place-items-center rounded-full"
          style={{
            background: `conic-gradient(${ringColor} ${scorePercantage || 0}%, #e2f0e8 0)`,
          }}
          role="img"
          aria-label={`Skor ${scorePercantage} persen`}
        >
          <span className="absolute inset-[13px] rounded-full bg-white" />
          <div className="relative text-center">
            <b
              className="tabular block text-[38px] font-extrabold leading-none tracking-[-0.03em]"
              style={{ color: ringColor }}
            >
              {scorePercantage}%
            </b>
            <small className="mt-1 block text-[13px] font-semibold text-nero-soft">
              Skor
            </small>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold leading-tight">
            Hasil Drill: {topicName}
          </h1>
          <p className="mt-0.5 text-nero-soft">
            {quizResult.subtest.topics?.video.title ??
              "Berikut adalah hasil drill soal yang telah Anda kerjakan"}
          </p>
          <dl className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-nero-line bg-nero-bg px-3.5 py-3">
              <dt className="text-xs font-semibold text-nero-soft">Total Soal</dt>
              <dd className="tabular text-2xl font-extrabold">
                {quizResult.numQuestion}
              </dd>
            </div>
            <div className="rounded-xl border border-nero-line bg-nero-bg px-3.5 py-3">
              <dt className="text-xs font-semibold text-nero-soft">Jawaban Benar</dt>
              <dd className="tabular text-2xl font-extrabold text-nero-green">
                {quizResult.numCorrect}
              </dd>
            </div>
            <div className="rounded-xl border border-nero-line bg-nero-bg px-3.5 py-3">
              <dt className="text-xs font-semibold text-nero-soft">Jawaban Salah</dt>
              <dd className="tabular text-2xl font-extrabold text-nero-red">
                {wrong}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-nero-soft">
            Diselesaikan pada: {completedAt}
          </p>
        </div>
      </div>

      {/* Performance Analysis */}
      <div className="rounded-2xl border border-nero-line bg-white p-6">
        <h2 className="text-[17px] font-bold">Analisis Performa</h2>

        <div
          className={`mt-3.5 flex items-start gap-4 rounded-xl p-4 ${
            tone === "low"
              ? "bg-nero-red-tint"
              : tone === "good"
                ? "bg-[#fdf3df]"
                : "bg-nero-tint"
          }`}
        >
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-xl text-xl ${
              tone === "low"
                ? "bg-nero-red"
                : tone === "good"
                  ? "bg-nero-amber"
                  : "bg-nero-green"
            }`}
            aria-hidden="true"
          >
            {tone === "great" ? "🎉" : tone === "good" ? "👍" : "💪"}
          </span>
          <div>
            <b className="block text-[17px]">
              {tone === "great"
                ? "Excellent!"
                : tone === "good"
                  ? "Good Job!"
                  : "Keep Trying!"}
            </b>
            <p className="mt-0.5 text-nero-soft">
              {tone === "great" &&
                `Anda telah menguasai ${quizResult.subtest.type === "materi" ? "materi" : "tryout"} ${topicName} dengan sangat baik!`}
              {tone === "good" &&
                "Pemahaman Anda cukup baik, terus tingkatkan lagi!"}
              {tone === "low" &&
                "Jangan menyerah! Ulangi video dan coba drill lagi."}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2.5">
        <Link href={`/quiz/${sessionIdString}`}>
          <Button className="h-[46px] px-5">
            {/* TODO: Add review functionality */}
            Review Jawaban
          </Button>
        </Link>

        {quizResult.subtest.type === "materi" && (
          <Button
            variant="outline"
            className="h-[46px] px-5"
            onClick={() =>
              goToQuizSession(
                quizResult.subtest.id,
                quizResult.subtest.duration,
              )
            }
          >
            Try Again
          </Button>
        )}

        <Link
          href={`${quizResult.subtest.type === "materi" ? `/video/materi/${subjectSlug}` : `/tryout/${quizResult.subtest.package?.id}`}`}
        >
          <Button variant="outline" className="h-[46px] px-5">
            Kembali ke{" "}
            {`${quizResult.subtest.type === "materi" ? "Materi" : "Tryout"}`}
          </Button>
        </Link>
        {quizResult.subtest.type === "materi" && (
          <Link href={`/video/${quizResult.subtest.topics?.videoId}`}>
            <Button variant="outline" className="h-[46px] px-5">
              Tonton Ulang Video
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
