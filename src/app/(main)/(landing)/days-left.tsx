/** Hari pertama UTBK 2027, sumber: snpmb.id/jadwal-penting. Ganti tiap tahun. */
const UTBK_START = new Date("2027-04-20T00:00:00+07:00");

export default function DaysLeft() {
  const days = Math.ceil((UTBK_START.getTime() - Date.now()) / 86_400_000);
  // Lebih baik kosong daripada "0 hari" kalau tanggalnya belum diganti.
  if (days <= 0) return null;
  return (
    <p className="text-nero-soft">
      <b className="font-bold text-nero-deep">{days} hari</b> lagi menuju UTBK
    </p>
  );
}
