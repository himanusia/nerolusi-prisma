import ModulHeader from "./modul-header";

export default function layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="nero-in flex size-full flex-col gap-8">
      <ModulHeader />
      <div>{children}</div>
    </div>
  );
}