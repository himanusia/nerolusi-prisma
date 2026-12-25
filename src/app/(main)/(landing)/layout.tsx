import ProfileDetail from "./profile-detail";

export default function layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="size-full">
      <ProfileDetail />
      <div className="container mx-auto max-w-7xl ">{children}</div>
    </div>
  );
}