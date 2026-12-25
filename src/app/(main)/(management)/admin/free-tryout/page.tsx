"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "~/app/_components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "~/app/_components/ui/tabs";
import { api } from "~/trpc/react";
import Registrations from "./registrations";
import SettingsForm from "./settings-form";

export default function FreeTryoutAdminPage() {
  const { data: events, error } = api.freeTryout.adminList.useQuery();
  /** undefined = yang terbaru, "new" = sedang membuat baru. */
  const [selected, setSelected] = useState<number | "new">();

  const event =
    selected === "new"
      ? undefined
      : (events?.find((e) => e.id === selected) ?? events?.[0]);

  if (error) {
    return (
      <p className="py-10 text-center text-red-600">
        Gagal memuat data: {error.message}. Halaman ini khusus admin.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Free Tryout</h1>
          <p className="text-gray-600">
            Atur form pendaftaran, cek pendaftar, dan beri koin
          </p>
        </div>
        {!!events?.length && (
          <div className="flex gap-2">
            <select
              aria-label="Pilih free tryout"
              className="h-10 rounded-md border bg-white px-3 text-sm"
              value={event?.id ?? "new"}
              onChange={(e) => setSelected(Number(e.target.value))}
            >
              {selected === "new" && <option value="new">Baru</option>}
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} ({e.isOpen ? "dibuka" : "ditutup"})
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={() => setSelected("new")}>
              Buat baru
            </Button>
          </div>
        )}
      </div>

      {!events ? (
        <p className="text-center text-gray-500">Memuat...</p>
      ) : !event ? (
        <SettingsForm
          key="new"
          previous={events[0]}
          onSaved={(id) => setSelected(id)}
        />
      ) : (
        <Tabs key={event.id} defaultValue="registrations">
          <TabsList>
            <TabsTrigger value="registrations">
              Pendaftar ({event._count.registrations})
            </TabsTrigger>
            <TabsTrigger value="settings">Pengaturan form</TabsTrigger>
          </TabsList>
          <TabsContent value="registrations">
            <Registrations id={event.id} title={event.title} />
          </TabsContent>
          {/* forceMount: isian tidak hilang saat pindah tab */}
          <TabsContent
            value="settings"
            forceMount
            className="data-[state=inactive]:hidden"
          >
            <SettingsForm event={event} onSaved={(id) => setSelected(id)} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
