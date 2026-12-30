"use client";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "~/app/_components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/app/_components/ui/dialog";
import { PDFReader } from "../../pdf-reader";
import { useState, useEffect } from "react";
import { api } from "~/trpc/react";
import LoadingPage from "~/app/loading";
import ErrorPage from "~/app/error";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import NoPackagePage from "~/app/no-package";
import NoClassPage from "~/app/no-class";

export default function PageContent() {
  const [activeSession, setActiveSession] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMobileDialogOpen, setIsMobileDialogOpen] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const param = useParams();
  const subject = param?.subtest as string;
  const { data: session, status } = useSession();

  // Handle screen size changes
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);

      // Close dialog when switching to desktop
      if (!mobile && isMobileDialogOpen) {
        setIsMobileDialogOpen(false);
      }
    };

    // Check initial screen size
    checkScreenSize();

    // Add event listener for resize
    window.addEventListener("resize", checkScreenSize);

    // Cleanup
    return () => window.removeEventListener("resize", checkScreenSize);
  }, [isMobileDialogOpen]);
  // Mock data - replace with actual data fetching
  const {
    data: subjectData,
    isLoading: subjectLoading,
    isError: subjectError,
  } = api.modul.getSubjectById.useQuery({
    id: parseInt(subject) ?? 0,
  });

  const {
    data: modulesData,
    isLoading: modulesLoading,
    isError: modulesError,
  } = api.modul.getAllModules.useQuery({
    subjectId: parseInt(subject) ?? 0,
    type: "catatan",
  });

  const activeSessionData = modulesData?.find(
    (session) => session.id === activeSession,
  );

  const handleSessionClick = (sessionId: number) => {
    if (sessionId !== activeSession) {
      setIsLoading(true);
      setActiveSession(sessionId);
    }
  };

  const handleMobileSessionClick = (sessionId: number) => {
    setActiveSession(sessionId);
    setIsLoading(true);
    setIsMobileDialogOpen(true);
  };

  if (subjectLoading || modulesLoading) {
    return <LoadingPage />;
  }
  if (subjectError || modulesError) {
    return <ErrorPage />;
  }

  if (status === "loading") {
    return <LoadingPage />;
  }

  if (subjectData.mode === "utbk") {
    if (!session?.user.enrolledUtbk) {
      return <NoPackagePage />;
    }
    if (!session.user.classid) {
      return <NoClassPage />;
    }
  }

  if (subjectData.mode === "tka" && !session?.user.enrolledTka) {
    return <NoPackagePage />;
  }

  if (!subjectData || modulesData?.length === 0) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center rounded-2xl border border-nero-line bg-white p-6 text-nero-soft">
        Konten sedang dikerjakan. Catatan untuk subjek ini segera hadir.
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-150px)] min-h-[520px] flex-col overflow-hidden">
      <div
        className={`grid grid-cols-1 gap-6 ${activeSession && "lg:grid-cols-3"} min-h-0 flex-1`}
      >
        {/* Left Sidebar - Session List */}
        <div className="flex min-h-0 flex-col lg:col-span-1">
          {/* Back Button */}
          <Link
            href="/"
            className="-ml-2 mb-4 inline-flex h-9 flex-shrink-0 items-center gap-1.5 self-start rounded-[10px] pl-2 pr-3 text-sm font-semibold text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-ink"
          >
            <ChevronLeft className="size-[18px]" />
            <span>Kembali</span>
          </Link>
          <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-nero-line bg-white">
            {/* Header */}
            <div className="flex-shrink-0 border-b border-nero-line p-4">
              <h2 className="text-[15px] font-bold">
                {subjectData?.name ?? ""}
              </h2>
            </div>

            {/* Session List */}
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4 scrollbar-thin">
              {modulesData.map((session) => (
                <Button
                  key={session.id}
                  variant={
                    session.id === activeSession ? "default" : "outline"
                  }
                  className="h-auto min-h-11 w-full justify-start whitespace-normal py-2.5 text-left"
                  onClick={() => {
                    // Desktop behavior
                    if (!isMobile) {
                      handleSessionClick(session.id);
                    } else {
                      // Mobile behavior - open dialog
                      handleMobileSessionClick(session.id);
                    }
                  }}
                >
                  {session.title}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Content Area */}
        <div
          className={`hidden ${activeSession && "lg:col-span-2 lg:flex"} min-h-0`}
        >
          {activeSessionData && (
            <div className="relative w-full flex-1 overflow-hidden rounded-2xl border border-nero-line bg-[#eef1ef]">
              {isLoading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90">
                  <div className="text-center">
                    <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-nero-line border-t-nero-green"></div>
                    <p className="text-nero-soft">Memuat PDF...</p>
                  </div>
                </div>
              )}
              <PDFReader
                key={activeSession} // Force re-render when session changes
                title={activeSessionData.title ?? ""}
                pdfUrl={activeSessionData.url ?? ""}
                className="transition-opacity duration-200"
                setIsLoading={setIsLoading}
                height="100%"
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Dialog */}
      <Dialog
        open={isMobileDialogOpen && isMobile}
        onOpenChange={setIsMobileDialogOpen}
      >
        <DialogContent className="max-h-[95vh] max-w-[95vw] overflow-hidden bg-white p-0">
          <DialogHeader className="px-6 py-4">
            <DialogTitle></DialogTitle>
          </DialogHeader>
          <div className="relative w-full">
            {isLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90">
                <div className="text-center">
                  <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-nero-line border-t-nero-green"></div>
                  <p className="text-nero-soft">Memuat PDF...</p>
                </div>
              </div>
            )}
            {activeSessionData && (
              <PDFReader
                key={`mobile-${activeSession}`}
                title={activeSessionData.title ?? ""}
                pdfUrl={activeSessionData.url ?? ""}
                className="transition-opacity duration-200"
                setIsLoading={setIsLoading}
                height="70vh"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
