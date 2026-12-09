import HeadJenisSubtest from "~/app/_components/head-jenis-subtest";

export default function ModulHeader() {
  return (
    <div className="flex flex-col gap-4">
      <HeadJenisSubtest title="Materi dan Catatan" type="modul" />
    </div>
  );
}
