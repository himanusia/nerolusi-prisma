import { auth } from "~/server/auth";
import { redirect } from "next/navigation";
import ModulHeader from "./modul-header";

export default async function layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session) {
    redirect("/signin");
  }

  return (
    <div className="nero-in flex size-full flex-col gap-8">
      <ModulHeader />
      <div>{children}</div>
    </div>
  );
}