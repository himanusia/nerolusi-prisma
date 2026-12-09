import { Button } from "./_components/ui/button";
import Link from "next/link";

export default function NoClassPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-1.5 px-4 text-center">
      <h1 className="text-2xl font-extrabold">Anda tidak terdaftar pada kelas apapun</h1>
      <p className="text-nero-soft">Silakan kontak admin jika ini adalah kesalahan.</p>
      <Link href="https://wa.me/6285591402079" className="mt-4">
        <Button variant="default" className="h-[46px] px-6">
          Kontak Admin
        </Button>
      </Link>
    </div>
  );
}
