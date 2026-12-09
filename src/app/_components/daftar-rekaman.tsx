"use client";
import RekamanKelasCard from "~/app/_components/rekaman-kelas-card";
import ErrorPage from "~/app/error";
import { api } from "~/trpc/react";

interface DaftarRekamanProps {
  mode: "tka" | "utbk";
}

export default function DaftarRekaman({ mode }: DaftarRekamanProps) {
  const procedureName =
    mode === "tka" ? "getAllRekamanTKAVideos" : "getAllRekamanUTBKVideos";
  const {
    data: videos,
    isLoading: videosLoading,
    isError: videosError,
  } = api.video[procedureName].useQuery();

  if (videosError) {
    return <ErrorPage />;
  }

  if (videosLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-48 w-full animate-pulse rounded-[14px] bg-nero-tint2" />
        <div className="h-48 w-full animate-pulse rounded-[14px] bg-nero-tint2" />
        <div className="h-48 w-full animate-pulse rounded-[14px] bg-nero-tint2" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {videos.map((item) => (
        <RekamanKelasCard
          key={item.id}
          id={item.id}
          title={item.title}
          description={item.description}
          url={item.url}
          createdAt={new Date(item.createdAt)}
          className="bg-white"
        />
      ))}
    </div>
  );
}
