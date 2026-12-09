import VideoHeader from "./video-header";

export default async function layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="nero-in flex size-full flex-col gap-10">
      <VideoHeader />
      <div>{children}</div>
    </div>
  );
}
