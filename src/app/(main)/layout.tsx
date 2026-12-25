import { auth } from "~/server/auth";
import Navbar from "~/app/_components/navbar";
import GuestGate from "~/app/_components/guest-gate";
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
        <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
          <GuestGate isGuest={!session}>{children}</GuestGate>
        </div>
      </div>
    </ModeProvider>
  );
}
