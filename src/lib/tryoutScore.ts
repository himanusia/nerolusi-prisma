/**
 * Satu-satunya tempat menghitung nilai tryout.
 * Dipakai halaman skor, grafik beranda, daftar subtes, dan sertifikat.
 */

export const MAX_SCORE = 1000;

interface QuizResult {
  score?: number | null;
  numQuestion?: number | null;
  numCorrect?: number | null;
  numAnswered?: number | null;
}

/** Nilai akhir satu subtes: tiap jawaban salah mengurangi 1 poin, minimal 0. */
export function getSubtestResult(session?: QuizResult | null) {
  const total = session?.numQuestion ?? 0;
  const correct = session?.numCorrect ?? 0;
  const empty = total - (session?.numAnswered ?? 0);
  const wrong = total - correct - empty;
  const rawScore = Math.min(session?.score ?? 0, MAX_SCORE);
  return { total, correct, wrong, empty, score: Math.max(rawScore - wrong, 0) };
}

/** Rekap satu tryout. Subtes yang belum dikerjakan dihitung 0. */
export function getTryoutSummary(sessions: (QuizResult | null | undefined)[]) {
  const results = sessions.map(getSubtestResult);
  const sum = (key: "total" | "correct" | "wrong" | "empty" | "score") =>
    results.reduce((acc, result) => acc + result[key], 0);
  return {
    total: sum("total"),
    correct: sum("correct"),
    wrong: sum("wrong"),
    empty: sum("empty"),
    averageScore: results.length ? Math.round(sum("score") / results.length) : 0,
  };
}
