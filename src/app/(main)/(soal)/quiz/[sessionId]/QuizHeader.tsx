import { Clock } from "lucide-react";

interface QuizHeaderProps {
  subtestType: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  timeLeft: number;
  endTime: Date | string;
  answeredCount: number;
}

export function QuizHeader({
  subtestType,
  currentQuestionIndex,
  totalQuestions,
  timeLeft,
  endTime,
  answeredCount,
}: QuizHeaderProps) {
  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const getSubtestTitle = (type: string) => {
    const titles: Record<string, string> = {
      pu: "Kemampuan Penalaran Umum",
      ppu: "Pengetahuan dan Pemahaman Umum",
      pbm: "Kemampuan Memahami Bacaan dan Menulis",
      pk: "Pengetahuan Kuantitatif",
      pm: "Penalaran Matematika",
      lbe: "Literasi Bahasa Inggris",
      lbi: "Literasi Bahasa Indonesia",
      matematika_wajib: "Matematika Wajib",
      bahasa_indonesia: "Bahasa Indonesia",
      bahasa_inggris: "Bahasa Inggris",
      matematika_lanjut: "Matematika Lanjut",
      fisika: "Fisika",
      kimia: "Kimia",
      biologi: "Biologi",
      ekonomi: "Ekonomi",
      geografi: "Geografi",
      sejarah: "Sejarah",
      ppkn: "PPKn",
      projek_kreatif_kewirausahaan: "Projek Kreatif Kewirausahaan",
    };
    return titles[type] || "";
  };

  const low = timeLeft > 0 && timeLeft <= 60_000;
  const answeredPct = (answeredCount / (totalQuestions || 1)) * 100;

  return (
    <section className="sticky top-[76px] z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 rounded-2xl border border-nero-line bg-white px-4 py-3.5 shadow-[0_10px_24px_-22px_#12402c] sm:px-5 sm:py-4">
      <div className="min-w-0">
        <small className="block truncate text-[13px] text-nero-soft">
          {getSubtestTitle(subtestType)}
        </small>
        <b className="text-[17px] font-bold">
          Soal {currentQuestionIndex + 1} dari {totalQuestions}
        </b>
      </div>

      {/* Timer */}
      {timeLeft > 0 && new Date(endTime) > new Date() && (
        <span
          role="timer"
          aria-label="Sisa waktu"
          className={`tabular inline-flex h-10 items-center gap-2 rounded-[10px] px-3.5 text-base font-bold transition-colors ${
            low ? "bg-[#fdf1dc] text-nero-amber-ink" : "bg-nero-tint text-nero-deep"
          }`}
        >
          <Clock className="size-[18px]" />
          {formatTime(timeLeft)}
        </span>
      )}

      {/* Progress */}
      <div className="col-span-full flex items-center gap-3.5 whitespace-nowrap text-[13px] text-nero-soft">
        <span>Progress</span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-nero-line">
          <div
            className="h-full rounded-full bg-nero-green transition-[width] duration-[400ms]"
            style={{ width: `${answeredPct}%` }}
          />
        </div>
        <span className="tabular">
          {answeredCount}/{totalQuestions} dijawab
        </span>
      </div>
    </section>
  );
}
