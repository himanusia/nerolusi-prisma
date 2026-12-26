import {
  getSubtestCode,
  getUTBKModulSubjects,
  getUTBKSubjects,
} from "~/app/_components/constants";
import HeadJenisSubtest from "~/app/_components/head-jenis-subtest";
import SubjectCard from "~/app/_components/subject-card";
import LoadingPage from "~/app/loading";

export default function ModulPage() {
  const moduleSubjects = getUTBKModulSubjects();
  const catatanSubjects = getUTBKSubjects();
  return (
    // redirect("/modul/materi"),
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-[18px]">
        <div>
        <h2 className="text-xl font-extrabold leading-snug">
          <span className="text-nero-green">Belajar UTBK sekarang </span> dengan
          modul Nerolusi!
        </h2>
        <p className="mt-1 text-nero-soft">
          Yuk di baca-baca dan dipahamin modulnya sebagai fundamental belajar
          kamu!
        </p>
        </div>
        <div className="grid grid-cols-1 gap-3 min-[475px]:grid-cols-2 lg:grid-cols-4">
          {moduleSubjects.map((modul, idx) => (
            <SubjectCard
              key={idx}
              href={`/modul/materi/${modul.id}`}
              slug={modul.slug}
              title={`${getSubtestCode(modul.slug).replaceAll("-", " ")}`}
              subtitle={
                modul.slug === "nerolusi-2026" ? "Modul Nerolusi" : modul.title
              }
            />
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-[18px]">
        <div>
        <h2 className="text-xl font-extrabold leading-snug">
          <span className="text-nero-green">Recall ingatan kamu </span> dengan
          catatan tutor!
        </h2>
        <p className="mt-1 text-nero-soft">
          Kalo kamu mau belajar lagi tapi secara instan bisa langsung liat di
          catetan dari tutor!
        </p>
        </div>
        <div className="grid grid-cols-2 gap-3 min-[475px]:grid-cols-4 lg:grid-cols-7">
          {catatanSubjects.map((modul, idx) => (
            <SubjectCard
              key={idx}
              href={`/modul/catatan/${modul.id}`}
              slug={modul.slug}
              variant="stack"
              title={getSubtestCode(modul.slug)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
