import { auth } from "~/server/auth";
import Navbar from "~/app/_components/navbar";
import { redirect } from "next/navigation";
import { ModeProvider } from "~/contexts/mode-context";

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
    <ModeProvider>
      <div className="min-h-screen w-full bg-nero-bg">
        <Navbar />
        <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 sm:px-8 sm:pt-10">{children}</div>
      </div>
    </ModeProvider>
  );
}
