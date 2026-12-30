import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Landing from "~/app/_components/landing/landing";
import { auth } from "~/server/auth";
import { SITE_DESCRIPTION, SITE_URL } from "~/lib/site";
import AdminDashboard from "./(management)/admin-dashboard";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Data terstruktur supaya Google mengenali Nerolusi sebagai lembaga bimbel. */
const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "Nerolusi",
  alternateName: "Bimbel Nerolusi",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description: SITE_DESCRIPTION,
  sameAs: ["https://www.instagram.com/bimbelnerolusi"],
};

/**
 * "/": landing page. Admin melihat dashboard. Sehabis login, siswa dibawa ke
 * E-Learning, tapi setelahnya tetap bisa membuka halaman ini.
 */
export default async function RootPage({
  searchParams,
}: {
  searchParams: Promise<{ dari?: string }>;
}) {
  const session = await auth();
  const user = session?.user;
  const isAdmin = user?.role === "admin";
  const fromLogin = (await searchParams).dari === "login";

  if (user && !isAdmin && fromLogin) {
    // Yang hanya ikut TKA masuk ke E-Learning TKA.
    redirect(user.enrolledTka && !user.enrolledUtbk ? "/tka" : "/utbk");
  }

  return isAdmin ? (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <AdminDashboard />
    </div>
  ) : (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION) }}
      />
      <Landing />
    </>
  );
}
