"use client";

import Image from "next/image";
import { useState } from "react";

interface AboutPhotoCardProps {
  src?: string;
  name: string;
  location?: string;
  role?: string;
}

export function AboutPhotoCard({
  src = "/images/profile.jpg",
  name,
  location = "Jakarta, Indonesia",
  role = "Backend and Identity Engineer",
}: AboutPhotoCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <figure className="w-full max-w-[300px] mx-auto md:ml-auto md:mr-0">
      <div className="relative w-full aspect-[3/4] rounded-md border border-rule bg-paper-2 overflow-hidden flex items-center justify-center">
        {!imageError && src ? (
          <Image
            src={src}
            alt={name}
            fill
            sizes="(max-width: 768px) 300px, 300px"
            className="object-cover object-[center_20%]"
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

      {/* {location && (
        <figcaption className="mt-3 text-sm text-muted-foreground">
          {location}
        </figcaption>
      )} */}
    </figure>
  );
}
