import Editor from "~/app/_components/editor";
import { getYouTubeVideoId } from "~/utils/get-youtube-id";

interface QuestionExplanationProps {
  explanation: string | null;
  videoExplanation: string | null;
  questionId: number;
}

export function QuestionExplanation({
  explanation,
  videoExplanation,
  questionId,
}: QuestionExplanationProps) {
  return (
    <>
      {/* Text Explanation */}
      {explanation && (
        <div className="rounded-xl border border-nero-line bg-nero-bg p-[18px] text-sm">
          <h4 className="mb-2 font-bold text-nero-ink">Penjelasan:</h4>
          <Editor key={questionId} content={explanation} />
        </div>
      )}

      {/* Video Explanation */}
      {videoExplanation &&
        (() => {
          const youtubeId = getYouTubeVideoId(videoExplanation);

          if (!youtubeId) {
            return (
              <div className="rounded-xl border border-nero-line bg-nero-bg p-[18px]">
                <h4 className="mb-2 font-bold text-nero-ink">
                  Video Penjelasan:
                </h4>
                <div className="flex items-center justify-center">
                  <div className="text-center">
                    <div className="mb-4 text-6xl">⚠️</div>
                    <h2 className="mb-2 text-2xl font-bold text-nero-ink">
                      Invalid Video URL
                    </h2>
                    <p className="text-nero-soft">
                      This doesn't appear to be a valid YouTube video.
                    </p>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div className="rounded-xl border border-nero-line bg-nero-bg p-[18px]">
              <h4 className="mb-2 font-bold text-nero-ink">
                Video Penjelasan:
              </h4>
              <div className="relative w-full">
                <div className="aspect-video overflow-hidden rounded-lg">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0&modestbranding=1`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            </div>
          );
        })()}
    </>
  );
}
