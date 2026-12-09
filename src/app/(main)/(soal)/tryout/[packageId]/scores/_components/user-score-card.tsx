"use client";

import { BookOpen, Download } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "~/app/_components/ui/avatar";
import { Button } from "~/app/_components/ui/button";

interface UserScoreCardProps {
  userName: string;
  userImage: string | null;
  averageScore: number;
  isPackageEndDatePassed: boolean;
  onViewPembahasan: () => void;
  onDownloadCertificate: () => void;
  certificateDisabled: boolean;
}

export function UserScoreCard({
  userName,
  userImage,
  averageScore,
  isPackageEndDatePassed,
  onViewPembahasan,
  onDownloadCertificate,
  certificateDisabled,
}: UserScoreCardProps) {
  return (
    <aside className="rounded-2xl border border-nero-line bg-white px-6 py-7 text-center md:sticky md:top-[88px]">
      <Avatar className="mx-auto mb-3.5 size-[88px] justify-center border-4 border-nero-tint2">
        <AvatarImage src={userImage || ""} />
        <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
      </Avatar>
      <h2 className="text-[19px] font-extrabold">{userName}</h2>

      <div className="my-[18px] border-y border-nero-line py-3.5">
        <small className="block text-[13px] font-semibold text-nero-soft">
          Skor rata-rata
        </small>
        <b className="tabular text-[32px] font-extrabold">
          {isPackageEndDatePassed ? averageScore : "-"}
        </b>
      </div>

      <div className="space-y-2.5">
        <Button
          variant="default"
          className="h-[46px] w-full"
          onClick={onViewPembahasan}
          disabled={!isPackageEndDatePassed}
        >
          <BookOpen className="mr-2 size-4" />
          Pembahasan
        </Button>
        <Button
          variant="outline"
          className="h-[46px] w-full"
          onClick={onDownloadCertificate}
          disabled={certificateDisabled}
        >
          <Download className="mr-2 size-4" />
          Unduh Sertifikat
        </Button>
      </div>
    </aside>
  );
}
