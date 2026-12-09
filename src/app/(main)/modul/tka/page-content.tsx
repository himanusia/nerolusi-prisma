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
import { PDFReader } from "../pdf-reader";
import { useState, useEffect } from "react";
import { auth } from "~/server/auth";
import { useSession } from "next-auth/react";
import LoadingPage from "~/app/loading";
import { useRouter } from "next/router";
import NoPackagePage from "~/app/no-package";
// interface PageContentProps {
//   subtest: string;
// }

export default function PageContent() {
  const [activeSession, setActiveSession] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMobileDialogOpen, setIsMobileDialogOpen] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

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
  const subtestData = {
    title: `Daftar Modul`,
    sessions: [
      {
        id: 1,
        title: "Matematika Wajib",
        pdfUrl: "https://test2.nerolusi.com/modul_matwa.pdf",
      },
      {
        id: 2,
        title: "Bahasa Indonesia",
        pdfUrl: "https://test2.nerolusi.com/modul_bindo.pdf",
      },
      {
        id: 3,
        title: "Bahasa Inggris",
        pdfUrl: "https://test2.nerolusi.com/modul_bing.pdf",
      },
    ],
  };

  const activeSessionData = subtestData.sessions.find(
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

  if (status === "loading") {
    return <LoadingPage />;
  }

  if (!session?.user.enrolledTka) {
    return <NoPackagePage />;
  }

  return (
    <div className="flex h-[calc(100vh-150px)] min-h-[520px] flex-col overflow-hidden">
      <div
        className={`grid grid-cols-1 gap-6 ${activeSession && "lg:grid-cols-3"} min-h-0 flex-1`}
      >
        {/* Left Sidebar - Session List */}
        <div className="flex min-h-0 flex-col lg:col-span-1">
          {/* Back Button */}
          {/* <Link href="/modul" className="mb-6 flex-shrink-0">
            <Button variant="outline">
              <ChevronLeft className="h-4 w-4" />
              <span>Kembali</span>
            </Button>
          </Link> */}
          <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-nero-line bg-white">
            {/* Header */}
            <div className="flex-shrink-0 border-b border-nero-line p-4">
              <h2 className="text-[15px] font-bold">
                {subtestData.title}
              </h2>
            </div>

            {/* Session List */}
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4 scrollbar-thin">
              {subtestData.sessions.map((session) => (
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
                title={activeSessionData.title}
                pdfUrl={activeSessionData.pdfUrl}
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
          <DialogHeader className="px-0 py-2">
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
                title={activeSessionData.title}
                pdfUrl={activeSessionData.pdfUrl}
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
