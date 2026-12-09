"use client";

import { Button } from "~/app/_components/ui/button";
import { Badge } from "~/app/_components/ui/badge";
import { CalendarIcon, ChevronRight } from "lucide-react";
import { api } from "~/trpc/react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export default function JadwalKegiatan() {
  const { data: events, isLoading } = api.event.getAllEvents.useQuery({
    limit: 4,
  });
  const getStatusBadge = (event: any) => {
    const now = new Date();
    const startTime = event.startTime ? new Date(event.startTime) : null;
    const endTime = event.endTime ? new Date(event.endTime) : null;

    // If event has ended
    if (endTime && endTime < now) {
      return {
        label: "Selesai",
        variant: "outline" as const,
        className:
          "bg-[#eef1ef] text-nero-soft border-transparent hover:bg-[#eef1ef]",
      };
    }

    // If event is ongoing (started but not ended, or no end time)
    if (startTime && startTime <= now && (!endTime || endTime >= now)) {
      return {
        label: "Sedang Berlangsung",
        variant: "default" as const,
        className:
          "bg-nero-tint2 text-nero-green border-transparent hover:bg-nero-tint2",
      };
    }

    // If event hasn't started yet
    if (startTime && startTime > now) {
      return {
        label: "Akan Berlangsung",
        variant: "secondary" as const,
        className:
          "bg-[#e6eefc] text-[#1d4fa8] border-transparent hover:bg-[#e6eefc]",
      };
    }

    // Default case
    return {
      label: "Tidak Diketahui",
      variant: "outline" as const,
      className: "bg-[#eef1ef] text-nero-soft border-transparent hover:bg-[#eef1ef]",
    };
  };

  const getActionButton = (event: any) => {
    const now = new Date();
    const startTime = event.startTime ? new Date(event.startTime) : null;
    const endTime = event.endTime ? new Date(event.endTime) : null;

    // Event has ended
    if (endTime && endTime < now) {
      return { label: "Lihat Detail", disabled: false };
    }

    // Event is ongoing
    if (startTime && startTime <= now && (!endTime || endTime >= now)) {
      return { label: "Join", disabled: false };
    }

    // Event hasn't started
    return { label: "Pelajari", disabled: false };
  };

  const formatDateTime = (event: any) => {
    const startTime = event.startTime ? new Date(event.startTime) : null;
    const endTime = event.endTime ? new Date(event.endTime) : null;

    // If both start and end times exist and they're different days
    if (startTime && endTime) {
      const startDate = format(startTime, "dd MMMM yyyy", { locale: localeId });
      const endDate = format(endTime, "dd MMMM yyyy", { locale: localeId });
      const startDateShort = format(startTime, "dd MMM yyyy", {
        locale: localeId,
      });
      const endDateShort = format(endTime, "dd MMM yyyy", { locale: localeId });

      if (startDate === endDate) {
        // Same day, show date and time range
        return {
          full: `${startDate}\n${format(startTime, "HH:mm", { locale: localeId })} - ${format(endTime, "HH:mm", { locale: localeId })} WIB`,
          short: `${startDateShort}\n${format(startTime, "HH:mm", { locale: localeId })} - ${format(endTime, "HH:mm", { locale: localeId })} WIB`,
        };
      } else {
        // Different days, show date range
        return {
          full: `${startDate} - ${endDate}`,
          short: `${startDateShort} - ${endDateShort}`,
        };
      }
    }

    // If only start time exists
    if (startTime) {
      const fullDate = format(startTime, "dd MMMM yyyy", { locale: localeId });
      const shortDate = format(startTime, "dd MMM yyyy", { locale: localeId });
      return {
        full: `${fullDate}\n${format(startTime, "HH:mm", { locale: localeId })} WIB`,
        short: `${shortDate}\n${format(startTime, "HH:mm", { locale: localeId })} WIB`,
      };
    }

    return {
      full: "Tanggal belum ditentukan",
      short: "Tanggal belum ditentukan",
    };
  };

  return (
    <div className="rounded-2xl border border-nero-line bg-white p-6">
      <div className="mb-[18px]">
        <h2 className="text-xl font-extrabold leading-snug">Jadwal Kegiatan</h2>
        <p className="mt-1 text-nero-soft">
          Jangan lupa, berikut adalah kegiatan kamu!
        </p>
      </div>

      {isLoading ? (
        <div className="flex min-h-[160px] items-center justify-center text-nero-soft">
          Memuat kegiatan...
        </div>
      ) : !events || events.length === 0 ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center gap-1.5 text-center text-nero-soft">
          <CalendarIcon className="mb-1.5 size-10 text-[#a9bfb2]" />
          <b className="font-semibold text-nero-ink">
            Tidak ada kegiatan yang dijadwalkan
          </b>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {events.map((event) => {
            const status = getStatusBadge(event);
            const actionButton = getActionButton(event);
            const dateTime = formatDateTime(event);

            return (
              <div
                key={event.id}
                className="rounded-[14px] border border-nero-line bg-nero-bg p-4"
              >
                <div className="flex gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-nero-green">
                    <CalendarIcon className="size-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="font-bold text-nero-deep">{event.title}</h4>
                        {event.description && (
                          <p className="text-sm text-nero-soft">
                            {event.description}
                          </p>
                        )}
                      </div>
                      <Badge
                        variant={status.variant}
                        className={`shrink-0 ${status.className}`}
                      >
                        {status.label}
                      </Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm text-nero-soft">
                        <CalendarIcon className="size-4 shrink-0" />
                        <span className="hidden whitespace-pre-line md:inline">
                          {dateTime.full}
                        </span>
                        <span className="whitespace-pre-line md:hidden">
                          {dateTime.short}
                        </span>
                      </div>

                      <Button
                        size="sm"
                        disabled={actionButton.disabled}
                        onClick={() => {
                          if (event.url) {
                            window.open(event.url, "_blank");
                          }
                        }}
                      >
                        {actionButton.label}{" "}
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
