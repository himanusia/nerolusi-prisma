import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "~/styles/globals.css";
import { TRPCReactProvider } from "~/trpc/react";
import { SessionProvider } from "next-auth/react";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";

import { ourFileRouter } from "~/app/api/uploadthing/core";
import { Toaster } from "./_components/ui/sonner";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "~/lib/site";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s | Nerolusi" },
  description: SITE_DESCRIPTION,
  applicationName: "Nerolusi",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Nerolusi",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html data-scroll-behavior="smooth" lang="id" className={jakarta.variable}>
      <body>
        <SessionProvider>
          <TRPCReactProvider>
            <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
            {children}
            <Toaster />
          </TRPCReactProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
