import { redirect } from "next/navigation";
import Landing from "~/app/_components/landing/landing";
import { auth } from "~/server/auth";
import AdminDashboard from "./(management)/admin-dashboard";

/**
 * "/": landing page. Admin melihat dashboard, siswa yang sudah enroll UTBK
 * langsung ke E-Learning.
 */
export default async function RootPage({
  searchParams,
}: {
  searchParams: Promise<{ dari?: string }>;
}) {
  const session = await auth();
  const user = session?.user;
  const isAdmin = user?.role === "admin";
  // Selesai login, siswa dibawa ke E-Learning seperti sebelumnya.
  const fromLogin = (await searchParams).dari === "login";

  if (user && !isAdmin && (user.enrolledUtbk || fromLogin)) redirect("/utbk");

  return isAdmin ? (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <AdminDashboard />
    </div>
  ) : (
    <Landing />
  );
}
