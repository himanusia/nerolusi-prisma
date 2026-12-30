import { auth } from "~/server/auth";
import Navbar from "~/app/_components/navbar";
import MainShell from "~/app/_components/main-shell";
import { ModeProvider } from "~/contexts/mode-context";

export default async function layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <ModeProvider>
      <div className="min-h-screen w-full bg-nero-bg">
        <Navbar />
        <MainShell isGuest={!session}>{children}</MainShell>
      </div>
    </ModeProvider>
  );
}
