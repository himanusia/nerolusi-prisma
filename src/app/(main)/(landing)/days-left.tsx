export default function DaysLeft() {
  const days = Math.max(
    0,
    Math.floor(
      (new Date("2026-04-21").getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  );
  return (
    <p className="text-nero-soft">
      <b className="font-bold text-nero-deep">{days} hari</b> lagi menuju UTBK
    </p>
  );
}
