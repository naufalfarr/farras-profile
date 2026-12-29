"use client";

import Image from "next/image";
import { useState } from "react";

interface AboutPhotoCardProps {
  src?: string;
  name: string;
  caption?: string;
  role?: string;
}

export function AboutPhotoCard({
  src = "/images/profile2.jpg",
  name,
  caption,
  role = "Backend and Identity Engineer",
}: AboutPhotoCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <figure className="w-full max-w-[180px] sm:max-w-[200px] md:max-w-[220px] mx-auto md:ml-auto md:mr-0">
      <div className="relative w-full aspect-[3/4] rounded-md border border-rule dark:border-rule-2/50 bg-paper-2 overflow-hidden flex items-center justify-center">
        {!imageError && src ? (
          <Image
            src={src}
            alt={name}
            fill
            sizes="(max-width: 640px) 180px, (max-width: 768px) 200px, 220px"
            className="object-cover object-center dark:brightness-[0.94] dark:contrast-[1.03]"
            onError={() => setImageError(true)}
            priority
          />
        ) : (
          <div className="p-6 text-center">
            <p className="font-display text-xl text-ink">{name}</p>
            <p className="text-sm text-muted-foreground mt-1">{role}</p>
          </div>
        )}
      </div>

      {caption && (
        <figcaption className="mt-2.5 text-center text-xs text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
