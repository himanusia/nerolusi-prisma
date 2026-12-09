"use client";

import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ErrorPage from "~/app/error";
import LoadingPage from "~/app/loading";
import { api } from "~/trpc/react";
import { toast } from "sonner";
import { ArrowLeft, Clock } from "lucide-react";
import { ScoreHeader } from "./_components/score-header";
import { UserScoreCard } from "./_components/user-score-card";
import { SubtestScoreItem } from "./_components/subtest-score-item";
import {
  getSubtestDisplayName,
  sortSubtests,
} from "../_components/subtest-utils";

export default function ScoresPage() {
  const { packageId } = useParams();
  const packageIdString = Array.isArray(packageId)
    ? (packageId[0] ?? "")
    : packageId;
  const router = useRouter();
  const { data: session } = useSession();

  const {
    data: packageData,
    isLoading: isPackageLoading,
    isError: isPackageError,
  } = api.quiz.getPackageWithSubtest.useQuery({ id: packageIdString });

  const {
    data: scoresSummary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = api.quiz.getPackageScoresSummary.useQuery({ id: packageIdString });

  const sortedSubtests = packageData?.subtests
    ? sortSubtests(packageData.subtests)
    : [];

  const handleDownloadCertificate = async () => {
    if (!scoresSummary?.isPackageEndDatePassed) {
      toast.error("Sertifikat akan tersedia setelah tryout berakhir");
      return;
    }
    try {
      const response = await fetch(`/api/certificate/${packageId}`);
      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || "Gagal mengunduh sertifikat");
        return;
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Sertifikat_${session?.user?.name.replace(/\s+/g, "_")}_${packageData?.name.replace(/\s+/g, "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Sertifikat berhasil diunduh");
    } catch (error) {
      toast.error("Gagal mengunduh sertifikat");
    }
  };

  if (isPackageError || isSummaryError) {
    return <ErrorPage />;
  }

  if (isPackageLoading || isSummaryLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="nero-in flex flex-col gap-10">
      <button
        type="button"
        onClick={() => router.push("/tryout")}
        className="-mb-6 -ml-2 inline-flex h-9 items-center gap-1.5 self-start rounded-[10px] pl-2 pr-3 text-sm font-semibold text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-ink"
      >
        <ArrowLeft className="size-[18px]" />
        Kembali
      </button>

      <ScoreHeader
        packageName={scoresSummary.packageName}
        averageScore={scoresSummary.averageScore}
        userName={session?.user?.name || ""}
        totalCorrect={scoresSummary.totalCorrect}
        totalWrong={scoresSummary.totalWrong}
        totalKosong={scoresSummary.totalKosong}
        isPackageEndDatePassed={scoresSummary.isPackageEndDatePassed}
      />

      {/* Main Content */}
      <div className="grid items-start gap-5 md:grid-cols-[320px_minmax(0,1fr)]">
        <UserScoreCard
          userName={session?.user?.name || ""}
          userImage={session?.user?.image || null}
          averageScore={scoresSummary.averageScore}
          isPackageEndDatePassed={scoresSummary.isPackageEndDatePassed}
          onViewPembahasan={() => router.push(`/tryout/${packageId}`)}
          onDownloadCertificate={handleDownloadCertificate}
          certificateDisabled={!scoresSummary.isPackageEndDatePassed}
        />

        {/* Right Panel - Detailed Scores */}
        <div className="flex min-w-0 flex-col gap-4">
          {/* Waiting Message */}
          {!scoresSummary.isPackageEndDatePassed && (
            <div className="flex items-start gap-3.5 rounded-2xl bg-[#fdf3df] px-[18px] py-4 text-[#6f4304]">
              <Clock className="mt-px size-[22px] shrink-0" />
              <div>
                <b className="block text-[15px]">
                  Skor dan pembahasan akan tersedia setelah tryout berakhir
                </b>
                <small className="mt-0.5 block text-sm">
                  Tanggal berakhir:{" "}
                  {scoresSummary.TOend
                    ? new Date(scoresSummary.TOend).toLocaleDateString(
                        "id-ID",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )
                    : "Belum ditentukan"}
                </small>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-nero-line bg-white p-6">
            <h2 className="mb-3 text-lg font-extrabold">Bobot Penilaian</h2>

            <ul>
              {sortedSubtests.map((subtest) => {
                const subtestName = getSubtestDisplayName(subtest.type);
                const score = Math.min(
                  subtest.quizSession?.[0]?.score || 0,
                  1000,
                );
                const totalQuestions =
                  subtest.quizSession?.[0]?.numQuestion || 0;
                const correctAnswers =
                  subtest.quizSession?.[0]?.numCorrect || 0;
                const emptyAnswers =
                  totalQuestions -
                  (subtest.quizSession?.[0]?.numAnswered ?? 0);
                const wrongAnswers =
                  totalQuestions - correctAnswers - emptyAnswers;
                const adjustedScore = Math.max(score - wrongAnswers, 0);
                const isCompleted =
                  subtest.quizSession?.[0] &&
                  new Date(subtest.quizSession[0].endTime ?? "") <=
                    new Date();

                return (
                  <SubtestScoreItem
                    key={subtest.id}
                    subtestShort={subtestName.short}
                    subtestFull={subtestName.full}
                    score={adjustedScore}
                    totalQuestions={totalQuestions}
                    correctAnswers={correctAnswers}
                    wrongAnswers={wrongAnswers}
                    emptyAnswers={emptyAnswers}
                    isCompleted={isCompleted}
                    isPackageEndDatePassed={
                      scoresSummary.isPackageEndDatePassed
                    }
                  />
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
