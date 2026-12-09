"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { Avatar, AvatarFallback, AvatarImage } from "~/app/_components/ui/avatar";
import { Button } from "~/app/_components/ui/button";
import { Input } from "~/app/_components/ui/input";
import { toast } from "sonner";
import { FiEdit2, FiSearch } from "react-icons/fi";
import { HiUser, HiLogout } from "react-icons/hi";
import { ArrowLeft } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/app/_components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/app/_components/ui/popover";
import { signOut } from "next-auth/react";

export default function ProfilPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingSchool, setIsEditingSchool] = useState(false);
  const [isEditingBirthDate, setIsEditingBirthDate] = useState(false);
  const [isEditingBirthPlace, setIsEditingBirthPlace] = useState(false);

  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthPlace, setBirthPlace] = useState("");

  // Major choices state
  const [majorChoices, setMajorChoices] = useState<
    Array<{
      choiceNumber: number;
      universityId: number | null;
      majorId: number | null;
      universityName: string;
      majorName: string;
    }>
  >([
    { choiceNumber: 1, universityId: null, majorId: null, universityName: "", majorName: "" },
    { choiceNumber: 2, universityId: null, majorId: null, universityName: "", majorName: "" },
    { choiceNumber: 3, universityId: null, majorId: null, universityName: "", majorName: "" },
    { choiceNumber: 4, universityId: null, majorId: null, universityName: "", majorName: "" },
  ]);

  const [searchUniversity, setSearchUniversity] = useState<string[]>(["", "", "", ""]);
  const [searchMajor, setSearchMajor] = useState<string[]>(["", "", "", ""]);
  const [openUniversity, setOpenUniversity] = useState<boolean[]>([false, false, false, false]);
  const [openMajor, setOpenMajor] = useState<boolean[]>([false, false, false, false]);

  // Queries
  const { data: profileData, refetch: refetchProfile } = api.user.getProfile.useQuery();
  const { data: universities } = api.user.getAllUniversities.useQuery({
    search: undefined,
  });

  // Mutations
  const updateProfile = api.user.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profil berhasil diupdate");
      refetchProfile();
      setIsEditingName(false);
      setIsEditingSchool(false);
      setIsEditingBirthDate(false);
      setIsEditingBirthPlace(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMajorChoices = api.user.updateMajorChoices.useMutation({
    onSuccess: () => {
      toast.success("Pilihan jurusan berhasil disimpan");
      refetchProfile();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Get majors by university
  const getMajorsQuery = (universityId: number | null) => {
    return api.user.getMajorsByUniversity.useQuery(
      { universityId: universityId!, search: undefined },
      { enabled: !!universityId }
    );
  };

  const majorsData = [
    getMajorsQuery(majorChoices[0]?.universityId),
    getMajorsQuery(majorChoices[1]?.universityId),
    getMajorsQuery(majorChoices[2]?.universityId),
    getMajorsQuery(majorChoices[3]?.universityId),
  ];

  // Initialize profile data
  useEffect(() => {
    if (profileData) {
      setName(profileData.name || "");
      setSchool(profileData.school || "");
      setBirthDate(
        profileData.birthDate
          ? new Date(profileData.birthDate).toISOString().split("T")[0]!
          : ""
      );
      setBirthPlace(profileData.birthPlace || "");

      // Initialize major choices
      const existingChoices = profileData.majorChoices;
      const newMajorChoices = [1, 2, 3, 4].map((choiceNum) => {
        const existing = existingChoices.find((c) => c.choiceNumber === choiceNum);
        if (existing) {
          return {
            choiceNumber: choiceNum,
            universityId: existing.major.universityId,
            majorId: existing.majorId,
            universityName: existing.major.university.name,
            majorName: existing.major.name,
          };
        }
        return {
          choiceNumber: choiceNum,
          universityId: null,
          majorId: null,
          universityName: "",
          majorName: "",
        };
      });
      setMajorChoices(newMajorChoices);
    }
  }, [profileData]);

  const handleUpdateProfile = (field: "name" | "school" | "birthDate" | "birthPlace") => {
    const data: any = {};
    if (field === "name") data.name = name;
    if (field === "school") data.school = school;
    if (field === "birthDate") data.birthDate = new Date(birthDate);
    if (field === "birthPlace") data.birthPlace = birthPlace;

    updateProfile.mutate(data);
  };

  const handleSaveMajorChoices = () => {
    const choices = majorChoices
      .filter((choice) => choice.majorId !== null)
      .map((choice) => ({
        choiceNumber: choice.choiceNumber,
        majorId: choice.majorId!,
      }));

    updateMajorChoices.mutate({ choices });
  };

  const handleUniversitySelect = (index: number, universityId: number, universityName: string) => {
    const newChoices = [...majorChoices];
    newChoices[index] = {
      ...newChoices[index]!,
      universityId,
      universityName,
      majorId: null,
      majorName: "",
    };
    setMajorChoices(newChoices);
    
    const newOpen = [...openUniversity];
    newOpen[index] = false;
    setOpenUniversity(newOpen);
  };

  const handleMajorSelect = (index: number, majorId: number, majorName: string) => {
    const newChoices = [...majorChoices];
    newChoices[index] = {
      ...newChoices[index]!,
      majorId,
      majorName,
    };
    setMajorChoices(newChoices);
    
    const newOpen = [...openMajor];
    newOpen[index] = false;
    setOpenMajor(newOpen);
  };

  const handleLogout = () => {
    signOut({ callbackUrl: "/" });
  };

  if (!session) {
    return null;
  }

  const birthDateInitial = profileData?.birthDate
    ? new Date(profileData.birthDate).toISOString().split("T")[0]!
    : "";

  // Konfigurasi field profil: state & handler tetap sama seperti sebelumnya.
  const fields = [
    {
      key: "name" as const,
      label: "Nama lengkap",
      value: name,
      setValue: setName,
      editing: isEditingName,
      setEditing: setIsEditingName,
      shown: profileData?.name || "",
      reset: () => setName(profileData?.name || ""),
      type: "text",
      placeholder: "",
      required: true,
    },
    {
      key: "school" as const,
      label: "Asal Sekolah",
      value: school,
      setValue: setSchool,
      editing: isEditingSchool,
      setEditing: setIsEditingSchool,
      shown: profileData?.school || "",
      reset: () => setSchool(profileData?.school || ""),
      type: "text",
      placeholder: "Nama sekolah",
      required: false,
    },
    {
      key: "birthDate" as const,
      label: "Tanggal Lahir",
      value: birthDate,
      setValue: setBirthDate,
      editing: isEditingBirthDate,
      setEditing: setIsEditingBirthDate,
      shown: birthDate
        ? new Date(birthDate).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : "",
      reset: () => setBirthDate(birthDateInitial),
      type: "date",
      placeholder: "",
      required: false,
    },
    {
      key: "birthPlace" as const,
      label: "Tempat Lahir",
      value: birthPlace,
      setValue: setBirthPlace,
      editing: isEditingBirthPlace,
      setEditing: setIsEditingBirthPlace,
      shown: profileData?.birthPlace || "",
      reset: () => setBirthPlace(profileData?.birthPlace || ""),
      type: "text",
      placeholder: "Contoh: Jakarta",
      required: false,
    },
  ];

  const comboBtn =
    "flex h-11 w-full items-center justify-between gap-2 rounded-[10px] border-[1.5px] border-nero-line bg-white pl-3.5 pr-3 text-left font-medium transition-colors hover:border-nero-green disabled:cursor-not-allowed disabled:bg-[#f0f3f1] disabled:hover:border-nero-line";

  return (
    <div className="nero-in flex flex-col gap-10">
      <button
        type="button"
        onClick={() => router.push("/")}
        className="-mb-6 -ml-2 inline-flex h-9 items-center gap-1.5 self-start rounded-[10px] pl-2 pr-3 text-sm font-semibold text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-ink"
      >
        <ArrowLeft className="size-[18px]" />
        Kembali
      </button>

      {/* Header */}
      <section className="flex items-center gap-4">
        <span className="grid size-[52px] shrink-0 place-items-center rounded-[14px] bg-nero-deep text-white">
          <HiUser className="size-[26px]" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold leading-tight sm:text-[28px]">
            Profil
          </h1>
          <p className="text-nero-soft">Kelola data diri dan jurusan impianmu.</p>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        {/* Left Card - Profile Info */}
        <div className="rounded-2xl border border-nero-line bg-white px-6 pb-6 pt-8 text-center">
          <Avatar className="mx-auto mb-4 size-28 border-4 border-nero-tint2">
            <AvatarImage src={profileData?.image || ""} />
            <AvatarFallback className="bg-nero-tint2 text-4xl">
              {profileData?.name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <h2 className="text-[22px] font-extrabold">{profileData?.name}</h2>
          {/* Email (read-only) */}
          <p className="mt-0.5 break-words text-sm text-nero-soft">
            {profileData?.email}
          </p>

          <div className="mt-6 border-t border-nero-line text-left">
            {fields.map((f) => (
              <div key={f.key} className="border-b border-nero-line py-3.5">
                {f.editing ? (
                  <form
                    className="flex flex-col gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleUpdateProfile(f.key);
                    }}
                  >
                    <label
                      htmlFor={`f-${f.key}`}
                      className="block text-[13px] font-semibold text-nero-soft"
                    >
                      {f.label}
                    </label>
                    <Input
                      id={`f-${f.key}`}
                      type={f.type}
                      value={f.value}
                      onChange={(e) => f.setValue(e.target.value)}
                      placeholder={f.placeholder}
                      required={f.required}
                      autoFocus
                      className="h-11 rounded-[10px] border-[1.5px] border-nero-line focus-visible:border-nero-green focus-visible:ring-[3px] focus-visible:ring-nero-lit/20 focus-visible:ring-offset-0"
                    />
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        disabled={updateProfile.isPending}
                        className="flex-1"
                      >
                        Simpan
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          f.setEditing(false);
                          f.reset();
                        }}
                      >
                        Batal
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="block text-[13px] font-semibold text-nero-soft">
                        {f.label}
                      </span>
                      <span
                        className={`mt-0.5 block break-words ${
                          f.shown ? "font-semibold" : "font-medium text-nero-faint"
                        }`}
                      >
                        {f.shown || "Belum diisi"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => f.setEditing(true)}
                      aria-label={`Ubah ${f.label}`}
                      className="grid size-[38px] shrink-0 place-items-center rounded-[10px] text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-green"
                    >
                      <FiEdit2 className="size-[18px]" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Logout Button */}
          <Button
            onClick={handleLogout}
            variant="outline"
            className="mt-6 h-11 w-full border-[#f0d2cd] text-[#b8382a] hover:border-[#e3a89f] hover:bg-[#fdf0ee]"
          >
            <HiLogout className="mr-2 size-[18px]" />
            Logout
          </Button>
        </div>

        {/* Right Card - Dream Majors */}
        <div className="rounded-2xl border border-nero-line bg-white p-6">
          <h2 className="text-[22px] font-extrabold">Jurusan Impian</h2>
          <p className="mt-1 text-nero-soft">
            Pilih hingga 4 pasangan universitas dan jurusan, urut dari yang
            paling kamu inginkan.
          </p>

          <div className="mt-5 flex flex-col gap-3">
            {majorChoices.map((choice, index) => (
              <div
                key={choice.choiceNumber}
                className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-2.5 rounded-[14px] border border-nero-line bg-nero-bg p-2.5 md:grid-cols-[44px_minmax(0,1fr)_minmax(0,1fr)]"
              >
                <span
                  aria-hidden="true"
                  className="grid h-full min-h-11 place-items-center rounded-[10px] bg-nero-green text-lg font-extrabold text-white max-md:row-span-2"
                >
                  {choice.choiceNumber}
                </span>

                {/* University Selector */}
                <Popover
                  open={openUniversity[index]}
                  onOpenChange={(open) => {
                    const newOpen = [...openUniversity];
                    newOpen[index] = open;
                    setOpenUniversity(newOpen);
                  }}
                >
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Pilih universitas, pilihan ${choice.choiceNumber}`}
                      className={comboBtn}
                    >
                      <span
                        className={`truncate ${choice.universityName ? "" : "text-nero-faint"}`}
                      >
                        {choice.universityName || "Pilih universitas"}
                      </span>
                      <FiSearch className="size-4 flex-shrink-0 text-nero-soft" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[min(400px,calc(100vw-48px))] rounded-xl border-nero-line p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Cari universitas..." />
                      <CommandList>
                        <CommandEmpty>Tidak ada universitas ditemukan</CommandEmpty>
                        <CommandGroup>
                          {universities?.map((uni) => (
                            <CommandItem
                              key={uni.id}
                              onSelect={() =>
                                handleUniversitySelect(index, uni.id, uni.name)
                              }
                            >
                              {uni.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                {/* Major Selector */}
                <Popover
                  open={openMajor[index]}
                  onOpenChange={(open) => {
                    const newOpen = [...openMajor];
                    newOpen[index] = open;
                    setOpenMajor(newOpen);
                  }}
                >
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Pilih jurusan, pilihan ${choice.choiceNumber}`}
                      className={comboBtn}
                      disabled={!choice.universityId}
                    >
                      <span
                        className={`truncate ${choice.majorName ? "" : "text-nero-faint"}`}
                      >
                        {choice.majorName || "Pilih jurusan"}
                      </span>
                      <FiSearch className="size-4 flex-shrink-0 text-nero-soft" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[min(400px,calc(100vw-48px))] rounded-xl border-nero-line p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Cari jurusan..." />
                      <CommandList>
                        <CommandEmpty>Tidak ada jurusan ditemukan</CommandEmpty>
                        <CommandGroup>
                          {majorsData[index]?.data?.map((major) => (
                            <CommandItem
                              key={major.id}
                              onSelect={() =>
                                handleMajorSelect(index, major.id, major.name)
                              }
                            >
                              {major.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            ))}
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSaveMajorChoices}
            disabled={updateMajorChoices.isPending}
            className="mt-5 h-12 w-full text-[15px]"
          >
            Simpan
          </Button>
        </div>
      </div>
    </div>
  );
}
