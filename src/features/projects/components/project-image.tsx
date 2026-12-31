import React from "react";
import { cn } from "@/lib/utils";
import type { Project } from "../types";

interface ProjectImageProps {
  images: NonNullable<Project["images"]>;
  sizes: string;
  className?: string;
}

/**
 * The screenshot in the visitor's theme. Both versions are in the page. They are
 * lazy, so the browser downloads only the one it shows.
 */
export function ProjectImage({ images, sizes, className }: ProjectImageProps) {
  const themes = images.dark
    ? [
        { file: images.light, show: "dark:hidden" },
        { file: images.dark, show: "hidden dark:block" },
      ]
    : [{ file: images.light, show: "" }];

  return (
    <div className={cn("overflow-hidden border border-outline bg-raised", className)}>
      {themes.map(({ file, show }) => (
        // The files are already sized and compressed WebP, so next/image would only add work.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={file.large}
          src={file.large}
          srcSet={`${file.small} 800w, ${file.large} 1600w`}
          sizes={sizes}
          width={1600}
          height={900}
          alt={images.alt}
          loading="lazy"
          decoding="async"
          className={cn("aspect-video h-auto w-full object-cover object-top", show)}
        />
      ))}
    </div>
  );
}
