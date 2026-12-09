"use client"
import { useSession } from "next-auth/react";
import DaftarRekaman from "~/app/_components/daftar-rekaman";
import LoadingPage from "~/app/loading";
import NoPackagePage from "~/app/no-package";

export default function RekamanPage() {
  const session = useSession();

  if (session.status === "loading") {
    return <LoadingPage />;
  }

  if (!session.data?.user?.enrolledTka) {
    return <NoPackagePage />;
  }

  return (
    <div className="flex flex-col gap-4">
      {/* <HeadJenisSubtest title="Rekaman Live Class" type="rekaman" /> */}
      <div className="flex flex-col">
        <h2 className="text-xl font-extrabold leading-snug">Daftar Rekaman</h2>
        <p className="mt-1 text-nero-soft">
          Tonton ulang videonya agar kamu lebih paham!
        </p>
      </div>
      <DaftarRekaman mode="tka" />
    </div>
  );
}
