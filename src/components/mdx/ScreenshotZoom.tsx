import { ImageOff, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { STRINGS, type Locale } from "~/lib/i18n";
import { cn } from "~/lib/utils";

/** Click the image to open a larger view; click the larger image to switch
 *  between fit-to-window and full size. Shows a "pending" tile if the file is
 *  missing, so a page can ship before every capture exists. */
export function ScreenshotZoom({
  src,
  alt,
  caption,
  locale,
}: {
  src: string;
  alt: string;
  caption?: string;
  locale: Locale;
}) {
  const t = STRINGS[locale];
  const [failed, setFailed] = useState(false);
  const [actualSize, setActualSize] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  // The built <img> can fail before React hydrates, so its onError never
  // fires. Check once on mount.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    return (
      <div className="bg-muted text-muted-foreground flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm">
        <ImageOff className="size-6" />
        {t.screenshotSoon}
      </div>
    );
  }

  return (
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
  );
}
