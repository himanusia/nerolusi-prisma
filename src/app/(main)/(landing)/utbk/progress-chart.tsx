"use client";

import { useSession } from "next-auth/react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/app/_components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { ChevronRight, LineChart as ChartIcon } from "lucide-react";
import { api } from "~/trpc/react";
import { format } from "date-fns";
import Link from "next/link";

const chartConfig = {
  score: {
    label: "Score",
    color: "#8ee0b4", // Garis skor (hijau terang di panel gelap)
  },
};

export default function ProgressChart() {
  const { data: session } = useSession();
  const { data: packages, isLoading } = api.quiz.getPastScores.useQuery(
    { limit: 10 },
    { enabled: !!session },
  );

  const chartData =
    packages?.map((pkg, index) => ({
      id: pkg.id,
      test: pkg.name || `Test ${index + 1}`,
      score: pkg.averageScore || 0,
      date: pkg.endTime ? format(new Date(pkg.endTime), "MMM dd") : "",
    })) || [];

  const shell = "nero-in flex min-w-0 flex-col rounded-2xl border border-nero-deep bg-nero-deep p-6 text-white";

  if (isLoading) {
    return (
      <div className={shell}>
        <h2 className="text-[17px] font-bold">Riwayat skor</h2>
        <div className="flex min-h-[180px] flex-1 items-center justify-center text-[#c4e2d3]">
          Memuat...
        </div>
      </div>
    );
  }

  if (!chartData.length) {
    return (
      <div className={shell}>
        <h2 className="text-[17px] font-bold">Riwayat skor</h2>
        <div className="flex min-h-[180px] flex-1 flex-col items-center justify-center gap-1.5 p-8 text-center text-[#c4e2d3]">
          <ChartIcon className="mb-1.5 size-10 text-[#7fc4a0]" />
          <b className="font-semibold text-white">
            Belum ada tryout yang diselesaikan
          </b>
          <small className="text-[13px] text-[#a9cdb9]">
            Skormu akan muncul di sini setelah tryout pertama.
          </small>
          <Link
            href="/tryout/utbk"
            className="mt-3 inline-flex h-[42px] items-center justify-center rounded-xl border-[1.5px] border-white/30 px-[18px] text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
          >
            Lihat tryout
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={shell}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[17px] font-bold">Riwayat skor</h2>
        <small className="text-xs font-semibold text-[#a9cdb9]">UTBK</small>
      </div>
      <div className="mt-4 grid flex-1 grid-cols-1 items-stretch gap-4 md:grid-cols-[minmax(0,1fr)_190px]">
        <div className="flex items-center rounded-[14px] bg-white p-3.5 pb-2 text-nero-ink">
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 15, left: -15, bottom: -10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e7eeea" />
              <XAxis
                dataKey="test"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#7a8780", fontWeight: 600 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#7a8780", fontWeight: 600 }}
                domain={[300, 600]}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#2b7f57"
                strokeWidth={2.5}
                dot={{ fill: "#fff", stroke: "#2b7f57", strokeWidth: 2.5, r: 5 }}
                activeDot={{ r: 7, fill: "#2b7f57" }}
              />
            </LineChart>
          </ChartContainer>
        </div>

        <div className="flex min-h-0 flex-col rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-3">
          <small className="px-1.5 text-xs font-bold text-[#a9cdb9]">
            Skor TO mu
          </small>
          <ol className="mt-1.5 max-h-[214px] overflow-auto">
            {chartData
              .map((item, index) => ({ item, index }))
              .reverse()
              .map(({ item, index }) => (
                <li key={index} className="border-t border-white/10 first:border-t-0">
                  <Link
                    href={`/tryout/${item.id}/scores`}
                    className="grid grid-cols-[minmax(0,1fr)_auto_14px] items-center gap-2 rounded-lg px-1.5 py-2.5 transition-colors hover:bg-white/10"
                  >
                    <span className="truncate text-[13px] font-semibold">
                      {item.test}
                      {item.date && (
                        <small className="block text-[11px] font-medium text-[#a9cdb9]">
                          {item.date}
                        </small>
                      )}
                    </span>
                    <b className="tabular text-xl font-extrabold">{item.score}</b>
                    <ChevronRight className="size-3.5 text-[#a9cdb9]" />
                  </Link>
                </li>
              ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
