import { api } from "~/trpc/react";
import RekamanKelasCard from "~/app/_components/rekaman-kelas-card";
import { Skeleton } from "~/app/_components/ui/skeleton";
import { Button } from "~/app/_components/ui/button";
import { ChevronRight, PlayCircle } from "lucide-react";
import Link from "next/link";
import ErrorPage from "~/app/error";

export default function RekamanTerbaru() {
  const {
    data: videos,
    isLoading: videosLoading,
    isError: videosError,
  } = api.video.getRecentRekamanUTBKVideos.useQuery();

  if (videosLoading) {
    return (
      <div className="flex w-full flex-col gap-3 rounded-2xl border border-nero-line bg-white p-6">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (videosError || !videos) {
    return (
      <div className="flex min-h-[120px] w-full flex-col items-center justify-center rounded-2xl border border-nero-line bg-white p-6 text-nero-soft">
        Gagal memuat rekaman terbaru.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-nero-line bg-white p-6">
      <div className="mb-[18px] flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold leading-snug">
            Rekaman Kelas Terbaru
          </h2>
          <p className="mt-1 text-nero-soft">
            Tonton ulang kelas yang sudah berlangsung.
          </p>
        </div>
        <Link href={"/video/utbk/umum"}>
          <Button variant="outline">
            Lihat semua <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </div>

      {videos.length === 0 ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center gap-1.5 text-center text-nero-soft">
          <PlayCircle className="mb-1.5 size-10 text-[#a9bfb2]" />
          <b className="font-semibold text-nero-ink">Belum ada rekaman kelas</b>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[475px]:grid-cols-2">
          {videos.slice(0, 4).map((item) => (
            <div key={item.id} className="min-w-0">
              <RekamanKelasCard
                id={item.id}
                title={item.title}
                description={item.description}
                url={item.url}
                createdAt={new Date(item.createdAt)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
