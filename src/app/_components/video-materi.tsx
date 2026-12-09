import { getSlugBySubjectName, SUBJECT_CATEGORIES } from "./constants";
import SubjectCard from "./subject-card";

interface VideoMateriProps {
  isTka: boolean;
}

export default function VideoMateri({ isTka }: VideoMateriProps) {
  return (
    <div className="flex flex-col items-start justify-start gap-10">
      {SUBJECT_CATEGORIES.filter(
        (category) =>
          (isTka ? category.mode === "tka" : category.mode === "utbk") &&
          category.type !== "modul_nerolusi",
      ).map((category) => (
        <section key={category.type} className="w-full">
          <div className="mb-[18px]">
            <h2 className="text-xl font-extrabold leading-snug">
              <span className="mb-0.5 block text-[13px] font-bold italic text-nero-amber-ink">
                from ZERO to Nero
              </span>
              Video Materi {category.type_name}
            </h2>
            <p className="mt-1 text-nero-soft">
              Video Pembelajaran Materi dan Quiz
            </p>
          </div>

          {/* Subject Cards */}
          <div className="grid grid-cols-1 gap-3 min-[475px]:grid-cols-2 lg:grid-cols-4">
            {category.subjects.map((subject) => {
              const subjectTitle = isTka
                ? subject.title
                : getSlugBySubjectName(subject.title).toUpperCase();
              return (
                <SubjectCard
                  key={subject.id}
                  href={`/video/materi/${subject.slug}`}
                  slug={subject.slug}
                  subtitle={isTka ? undefined : subject.title}
                  title={subjectTitle}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
