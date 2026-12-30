"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Play, Lock, Loader2, ArrowLeft, ChevronDown, Clock, Check } from "lucide-react";
import { Button } from "~/app/_components/ui/button";
import { getSubjectBySlug } from "~/app/_components/constants";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { HiOutlineDocumentReport } from "react-icons/hi";
import { RiPencilFill } from "react-icons/ri";
import { api } from "~/trpc/react";
import { MaterialSection, Video } from "~/server/api/routers/materi";
import LoadingPage from "~/app/loading";
import ErrorPage from "~/app/error";
import NoPackagePage from "~/app/no-package";
import Link from "next/link";
import { useMode } from "~/contexts/mode-context";

export default function SubjectMateriPage() {
  const params = useParams();
  const router = useRouter();
  const session = useSession();
  const subject = getSubjectBySlug(params.subject as string);

  const [sections, setSections] = useState<MaterialSection[]>([]);
  const [updatingTopicIds, setUpdatingTopicIds] = useState<Set<number>>(
    new Set(),
  );

  const { mode } = useMode();

  const {
    data: materialData,
    isLoading: isMaterialLoading,
    isError: isMaterialError,
  } = api.materi.getSubjectsMaterial.useQuery({
    subjectName: subject.title,
  });

  const updateUserProgressMutation =
    api.materi.updateUserMaterialProgress.useMutation({
      onMutate: (variables) => {
        const vars = variables as { topicId?: number };
        if (vars?.topicId) {
          setUpdatingTopicIds((prev) => new Set(prev).add(vars.topicId));
        }
      },
      onSettled: (data, error, variables) => {
        const vars = variables as { topicId?: number };
        if (vars?.topicId) {
          setUpdatingTopicIds((prev) => {
            const newSet = new Set(prev);
            newSet.delete(vars.topicId);
            return newSet;
          });
        }
      },
      onSuccess: (data, variables) => {
        if (variables && variables.topicId) {
          toggleVideoCompleted(variables.topicId);
        }
      },
    });

  useEffect(() => {
    if (materialData) {
      setSections(materialData as MaterialSection[]);
    }
  }, [materialData]);

  const startSessionMutation = api.quiz.createSession.useMutation();
  const getSessionMutation = api.quiz.getSession.useMutation();

  async function goToQuizSession(subtestId: string, duration: number) {
    if (!session.data || !session.data.user) {
      toast.error("Anda harus login terlebih dahulu");
      return;
    }

    const userId = session.data.user.id;

    try {
      let quizSession;

      quizSession = await getSessionMutation.mutateAsync({
        userId,
        subtestId,
      });

      if (!quizSession) {
        quizSession = await startSessionMutation.mutateAsync({
          userId,
          subtestId,
          duration: duration ?? 10000,
        });
      }

      router.push(`/quiz/${quizSession.id}`);
    } catch (error) {
      console.error(error);
      toast.error("Error creating session", {
        description: error.message,
      });
    }
  }

  const toggleSection = (sectionId: number) => {
    setSections(
      sections.map((section) =>
        section.id === sectionId
          ? { ...section, isExpanded: !section.isExpanded }
          : section,
      ),
    );
  };
  // updateUserProgressMutation.mutate({
  //   topicId,
  // });

  const toggleVideoCompleted = (topicId: number) => {
    const updatedSections = sections.map((section) => ({
      ...section,
      videos: section.videos.map((video) =>
        video.topicId === topicId
          ? { ...video, isCompleted: !video.isCompleted }
          : video,
      ),
    }));

    // Reapply locking logic after updating completion status
    setSections(updatedSections as MaterialSection[]);
  };

  // const toggleDrillCompleted = (videoId: string) => {
  //   const updatedSections = sections.map((section) => ({
  //     ...section,
  //     videos: section.videos.map((video) =>
  //       video.id === videoId
  //         ? { ...video, isDrillCompleted: !video.isDrillCompleted }
  //         : video,
  //     ),
  //   }));

  //   // Reapply locking logic after updating drill completion status
  //   setSections(updatedSections as MaterialSection[]);
  // };

  const handleVideoClick = (video: Video) => {
    if (video.isLocked) return;

    // Navigate to video player page
    router.push(`/video/${video.id}`);
  };

  const handleDrillClick = (video: Video) => {
    if (!video.isCompleted || video.isLocked) return;

    if (!session.data?.user) {
      toast.error("Anda harus login terlebih dahulu");
      return;
    }

    // Navigate to drill page
    if (subject?.title) {
      // toast.success("Drill belum tersedia untuk materi ini");
      // router.push(`/quiz/${video.id}`);
      goToQuizSession(video.drillId, video.duration);
    } else {
      toast.error("Subject tidak valid untuk drill");
    }
  };

  const handleViewScoreClick = async (video: Video) => {
    if (!video.isDrillCompleted) return;

    // Navigate to drill score page
    if (subject?.title) {
      const userId = session.data?.user.id;
      const quizSession = await getSessionMutation.mutateAsync({
        userId,
        subtestId: video.drillId,
      });

      if (quizSession) {
        router.push(`/quiz/${quizSession.id}`);
      }
    } else {
      toast.error("Subject tidak valid untuk melihat score");
    }
  };

  const formatDuration = (duration: number) => {
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  if (!subject) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-nero-soft">Subject not found</p>
      </div>
    );
  }

  const getTotalDuration = (section: MaterialSection) => {
    const totalSeconds = section.videos.reduce(
      (sum, video) => sum + (video.duration || 0),
      0,
    );
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;
    }
    return `${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;
  };

  if (session.status === "loading") {
    return <LoadingPage />;
  }

  if (mode === "tka" && !session.data?.user?.enrolledTka) {
    return <NoPackagePage />;
  }

  if (mode === "utbk" && !session.data?.user?.enrolledUtbk) {
    return <NoPackagePage />;
  }

  if (isMaterialLoading) {
    return <LoadingPage />;
  }

  if (isMaterialError) {
    return <ErrorPage />;
  }

  const allVideos = sections.flatMap((sec) => sec.videos);
  const seenCount = allVideos.filter((v) => v.isCompleted).length;

  return (
    <div className="nero-in flex flex-col gap-6">
      <Link
        href={"/video"}
        className="-mb-2 -ml-2 inline-flex h-9 items-center gap-1.5 self-start rounded-[10px] pl-2 pr-3 text-sm font-semibold text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-ink"
      >
        <ArrowLeft className="size-[18px]" />
        Kembali
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-extrabold leading-tight sm:text-[28px]">
            {subject.title}
          </h1>
          <p className="text-nero-soft">
            Marathon LENGKAP materi {subject.title}!
          </p>
        </div>
        {allVideos.length > 0 && (
          <div className="flex w-full flex-col gap-2 text-sm text-nero-soft sm:w-auto sm:items-end">
            <span>
              <b className="text-nero-ink">
                {seenCount}/{allVideos.length}
              </b>{" "}
              video ditonton
            </span>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-nero-line sm:w-[220px]">
              <div
                className="h-full rounded-full bg-nero-green transition-[width] duration-[400ms]"
                style={{ width: `${(seenCount / allVideos.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Material Sections */}
      <div className="flex flex-1 flex-col gap-3">
        {sections.length === 0 && (
          <p className="rounded-2xl border border-nero-line bg-white p-10 text-center text-nero-soft">
            Konten sedang dikerjakan. Video materi ini segera hadir.
          </p>
        )}
        {sections.map((section) => (
          <div
            key={section.id}
            className="overflow-hidden rounded-2xl border border-nero-line bg-white"
          >
            <button
              type="button"
              aria-expanded={!!section.isExpanded}
              className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-[18px] text-left transition-colors hover:bg-nero-bg md:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
              onClick={() => toggleSection(section.id)}
            >
              <span className="w-fit whitespace-nowrap rounded-full bg-nero-tint2 px-2.5 py-1 text-xs font-bold text-nero-green">
                Materi {section.index}
              </span>
              <span className="col-span-2 row-start-2 text-base font-bold md:col-span-1 md:row-start-1">
                {section.title.replace(`Materi ${section.index} - `, "")}
              </span>
              <span className="tabular col-span-2 row-start-3 flex flex-wrap gap-x-[18px] gap-y-1 whitespace-nowrap text-[13px] text-nero-soft md:col-span-1 md:row-start-1">
                <span>
                  <b className="font-semibold text-nero-ink">{section.videoCount}</b> video
                </span>
                <span>
                  Total durasi{" "}
                  <b className="font-semibold text-nero-ink">
                    {getTotalDuration(section)}
                  </b>
                </span>
              </span>
              <ChevronDown
                className={`size-5 text-nero-soft transition-transform duration-[250ms] max-md:col-start-2 max-md:row-start-1 ${
                  section.isExpanded ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Videos List */}
            {section.isExpanded && (
              <div className="border-t border-nero-line">
                {section.videos.map((video) => (
                  <div
                    key={video.id}
                    className={`grid grid-cols-[44px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-t border-nero-line px-4 py-3.5 transition-colors first:border-t-0 md:grid-cols-[44px_minmax(0,1fr)_auto_auto] md:gap-x-[18px] md:px-5 ${
                      video.isCompleted ? "bg-[#f2f8f4]" : "bg-white"
                    } ${video.isLocked ? "cursor-not-allowed" : "cursor-pointer"}`}
                    onClick={() => handleVideoClick(video)}
                  >
                    <span
                      className={`grid size-11 place-items-center rounded-full text-white transition-[background-color,transform] ${
                        video.isLocked
                          ? "bg-[#c5cfc9]"
                          : "bg-nero-deep hover:scale-105 hover:bg-nero-green"
                      }`}
                    >
                      {video.isLocked ? (
                        <Lock className="size-[18px]" />
                      ) : (
                        <Play className="ml-0.5 size-[18px] fill-white" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <h4 className="whitespace-pre-line break-words text-[15px] font-semibold">
                        {video.title}
                      </h4>
                      <small className="tabular mt-0.5 flex items-center gap-1.5 text-[13px] text-nero-soft">
                        <Clock className="size-3.5" />
                        {formatDuration(video.duration)}
                      </small>
                    </div>

                    {/* Completion Status */}
                    <div
                      className="col-start-2 flex items-center gap-2.5 text-sm font-medium text-nero-soft md:col-start-auto"
                    >
                      {updatingTopicIds.has(video.topicId) ? (
                        <Loader2 className="size-[22px] animate-spin text-nero-green" />
                      ) : video.isCompleted ? (
                        <span className="grid size-[22px] place-items-center rounded-[7px] bg-nero-green text-white">
                          <Check className="size-3.5" />
                        </span>
                      ) : (
                        <input
                          type="checkbox"
                          aria-label="Tandai sudah ditonton"
                          checked={video.isCompleted}
                          onChange={() =>
                            updateUserProgressMutation.mutate({
                              topicId: video.topicId,
                            })
                          }
                          disabled={
                            video.isLocked ||
                            updatingTopicIds.has(video.topicId)
                          }
                          className="size-[22px] cursor-pointer rounded-[7px] border-[1.5px] border-[#b9cbc0] text-nero-green focus:ring-nero-lit disabled:cursor-not-allowed disabled:opacity-50"
                          onClick={(e) => e.stopPropagation()}
                        />
                      )}
                      <span className={video.isCompleted ? "text-nero-deep" : ""}>
                        Sudah ditonton
                      </span>
                    </div>

                    {/* Drill Buttons */}
                    <div className="col-span-2 flex items-center md:col-span-1 md:min-w-[190px] md:justify-end">
                      {video.hasQuiz && (
                        <>
                          {video.drillId && !video.isDrillCompleted ? (
                            <Button
                              size="sm"
                              className={`h-10 w-full gap-2 border-0 md:w-auto ${
                                !video.isCompleted || video.isLocked
                                  ? "cursor-not-allowed bg-[#eef1ef] text-nero-faint"
                                  : "bg-nero-amber text-nero-ink hover:bg-[#e6a01c]"
                              }`}
                              disabled={!video.isCompleted || video.isLocked}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDrillClick(video);
                              }}
                            >
                              Kerjakan Drill Soal
                              <RiPencilFill className="size-4" />
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className="h-10 w-full gap-2 border-0 bg-nero-tint2 text-nero-deep hover:bg-[#d3e9dc] md:w-auto"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewScoreClick(video);
                              }}
                            >
                              Lihat Hasil
                              <HiOutlineDocumentReport className="size-4" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
