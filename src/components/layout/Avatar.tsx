"use client";

import { useState } from "react";

type AvatarProps = {
  name: string;
  image?: string | null;
  className?: string;
};

export default function Avatar({ name, image, className = "h-9 w-9" }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (image && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} rounded-full object-cover ring-2 ring-green-100`}
      />
    );
  }

  return (
    <span
      className={`${className} flex items-center justify-center rounded-full bg-green-700 text-sm font-semibold text-white`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}