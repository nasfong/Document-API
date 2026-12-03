import { ImageOff, PlayCircle, ZoomIn } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { LocaleContext, useStrings } from "~/lib/i18n";
import { cn } from "~/lib/utils";

/**
 * Components for the Cloud+ Guideline Docs (MDX pages under content/guide).
 */

/** A screenshot with a caption. Click it to open a larger view; click the
 *  larger image to switch between fit-to-window and full size. Shows a
 *  "pending" tile if the file is missing, so a page can ship before every
 *  capture exists. */
export function Screenshot({
  src,
  alt,
  caption,
}: {
  /** Path under /public, e.g. "/guide-img/storage/create-bucket.png". */
  src: string;
  alt: string;
  caption?: string;
}) {
  const t = useStrings();
  const [failed, setFailed] = useState(false);
  const [actualSize, setActualSize] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  // The server-rendered <img> can fail before React hydrates, so its onError
  // never fires. Check once on mount.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <figure className="not-prose my-6">
      {failed ? (
        <div className="bg-muted text-muted-foreground flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm">
          <ImageOff className="size-6" />
          {t.screenshotSoon}
        </div>
      ) : (
        <Dialog onOpenChange={() => setActualSize(false)}>
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={`${t.enlarge}: ${alt}`}
              className="group focus-visible:ring-ring relative block w-full cursor-zoom-in rounded-lg focus-visible:ring-2 focus-visible:outline-none"
            >
              <img
                ref={img}
                src={src}
                alt={alt}
                loading="lazy"
                onError={() => setFailed(true)}
                className="w-full rounded-lg border shadow-sm transition-shadow group-hover:shadow-md"
              />
              <span className="bg-background/90 text-foreground pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100">
                <ZoomIn className="size-3.5" />
                {t.enlargeHint}
              </span>
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[94vh] w-auto max-w-[96vw] gap-0 overflow-auto p-2 pt-10 sm:max-w-[96vw]">
            <DialogTitle className="sr-only">{alt}</DialogTitle>
            <DialogDescription className="sr-only">
              Click the image to switch between fit-to-window and full size.
            </DialogDescription>
            <img
              src={src}
              alt={alt}
              onClick={() => setActualSize((value) => !value)}
              className={cn(
                "rounded-md",
                actualSize
                  ? "max-w-none cursor-zoom-out"
                  : "max-h-[88vh] w-auto max-w-full cursor-zoom-in object-contain",
              )}
            />
            {caption ? (
              <p className="text-muted-foreground px-2 pt-2 pb-1 text-center text-sm">
                {caption}
              </p>
            ) : null}
          </DialogContent>
        </Dialog>
      )}
      {caption ? (
        <figcaption className="text-muted-foreground mt-2 text-center text-sm">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

const VIDEO_FILE = /\.(mp4|webm|ogg)(\?.*)?$/i;

/** Returns a privacy-friendly YouTube embed URL, or undefined. */
function youTubeEmbedUrl(src: string): string | undefined {
  try {
    const url = new URL(src);
    const host = url.hostname.replace(/^www\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (url.pathname === "/watch") id = url.searchParams.get("v");
      else if (url.pathname.startsWith("/embed/"))
        id = url.pathname.split("/")[2];
    }
    return id && /^[\w-]{6,}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Reusable video tutorial block. Optional `captions` adds subtitle tracks.
 *
 *   <VideoGuide title="Create a bucket" description="..." />                 // placeholder
 *   <VideoGuide title="..." description="..." src="https://youtu.be/ID" />   // YouTube
 *   <VideoGuide title="..." description="..." src="/guide-img/video/x.mp4" />    // video file
 *
 * With no (or an unsupported) `src` it shows "Video Tutorial Coming Soon".
 */
export type VideoCaption = {
  /** Language code, for example "en" or "km". */
  lang: string;
  /** Name shown in the player's captions menu. */
  label: string;
  /** WebVTT file, for example "/guide-video/storage/create-bucket.en.vtt". */
  src: string;
};

export function VideoGuide({
  title,
  description,
  src,
  poster,
  captions,
}: {
  title: string;
  description?: string;
  /** YouTube link or a .mp4/.webm/.ogg URL. Omit until the video exists. */
  src?: string;
  /** Optional thumbnail for video files. */
  poster?: string;
  /** Optional WebVTT caption files. The one matching the page language is on by default. */
  captions?: VideoCaption[];
}) {
  const locale = useContext(LocaleContext);
  const t = useStrings();
  const embed = src ? youTubeEmbedUrl(src) : undefined;
  const isFile = src ? VIDEO_FILE.test(src) : false;

  return (
    <section className="not-prose bg-card my-8 overflow-hidden rounded-xl border">
      <div className="bg-muted relative aspect-video">
        {embed ? (
          <iframe
            src={embed}
            title={title}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : isFile ? (
          <video
            src={src}
            poster={poster}
            controls
            preload="metadata"
            className="absolute inset-0 size-full"
          >
            {captions?.map((caption) => (
              <track
                key={caption.lang}
                kind="subtitles"
                src={caption.src}
                srcLang={caption.lang}
                label={caption.label}
                default={caption.lang === locale}
              />
            ))}
          </video>
        ) : (
          <div className="from-primary/10 to-primary/5 absolute inset-0 flex flex-col items-center justify-center gap-2 bg-linear-to-br">
            <PlayCircle className="text-primary/60 size-14" />
            <span className="text-muted-foreground text-sm font-medium">
              {t.videoSoon}
            </span>
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="font-semibold">{title}</p>
        {description ? (
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
        ) : null}
      </div>
    </section>
  );
}
