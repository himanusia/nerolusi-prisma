"use client";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "~/app/_components/ui/avatar";
import { Button } from "~/app/_components/ui/button";
import ErrorPage from "~/app/error";
import LoadingPage from "~/app/loading";
import NoPackagePage from "~/app/no-package";
import { api } from "~/trpc/react";
import { getYouTubeVideoId } from "~/utils/get-youtube-id";

export default function NontonPage() {
  const params = useParams();
  const { id } = params;
  const {
    data: video,
    isLoading,
    isError,
  } = api.video.getVideoById.useQuery({
    id: id as string,
  });

  const session = useSession();
  
  if (session.status === "loading") {
    return <LoadingPage />;
  }

  if (isLoading) {
    return <LoadingPage />;
  }
  
  if (isError || !video) {
    return <ErrorPage />;
  }
  
  if (video.mode === "tka" && !session.data?.user?.enrolledTka) {
    return <NoPackagePage />;
  }

  if (video.mode === "utbk" && !session.data?.user?.enrolledUtbk) {
    return <NoPackagePage />;
  }

  const youtubeId = getYouTubeVideoId(video.url);

  if (!youtubeId) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-6xl">⚠️</div>
          <h2 className="mb-2 text-2xl font-extrabold">
            Invalid Video URL
          </h2>
          <p className="text-nero-soft">
            This doesn't appear to be a valid YouTube video.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="nero-in mx-auto flex max-w-4xl flex-col gap-4">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => window.history.back()}
        className="-ml-2 inline-flex h-9 items-center gap-1.5 self-start rounded-[10px] pl-2 pr-3 text-sm font-semibold text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-ink"
      >
        <ArrowLeft className="size-[18px]" />
        Kembali
      </button>

      <div>
        {/* Video Player */}
        <div className="aspect-video overflow-hidden rounded-2xl bg-nero-deep">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        </div>

        {/* Video Info */}
        <div className="mt-4 rounded-2xl border border-nero-line bg-white p-6">
          <h1 className="text-xl font-extrabold sm:text-2xl">{video.title}</h1>
          <p className="mt-1 text-sm text-nero-soft">
            {new Date(video.createdAt).toLocaleDateString("id-ID", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>

          {video.description && (
            <p className="mt-4 whitespace-pre-wrap border-t border-nero-line pt-4 text-sm leading-relaxed text-nero-soft md:text-[15px]">
              {video.description}
            </p>
          )}
        </div>
      </div>

      {/* Tutor Information */}
      {/* <div className="mt-6 overflow-auto rounded-lg border border-gray-400 bg-white p-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex flex-1 items-center space-x-4">
            <Avatar className="flex size-12 items-center justify-center md:size-16">
              <AvatarImage src="" alt="Tutor Avatar" />
              <AvatarFallback>KA</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-bold text-gray-900 md:text-xl">Ka Ananda</h3>
              <p className="md:text-md text-sm text-gray-600">
                Tutor PPU, KPU, dan PBM
              </p>
            </div>
          </div>
          <Button className="w-full space-x-2 sm:w-fit sm:shrink-0">
            <FaWhatsapp className="h-5 w-5" />
            <span>Kontak</span>
          </Button>
        </div>
      </div> */}
    </div>
  );
}
