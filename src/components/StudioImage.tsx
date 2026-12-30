"use client";

import React, { useState } from "react";
import Image, { type ImageProps } from "next/image";

interface StudioImageProps extends Omit<ImageProps, "src" | "onError"> {
  src: string;
  fallbackSrc?: string;
  containerClassName?: string;
}

const DEFAULT_FALLBACK = "/images/hero-desktop.jpg";

export default function StudioImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK,
  alt,
  className = "",
  containerClassName = "",
  unoptimized,
  onLoad,
  ...rest
}: StudioImageProps) {
  const normalizedSrc = src && src.trim().length > 0 ? src : fallbackSrc;
  const [imgSrc, setImgSrc] = useState(normalizedSrc);

  React.useEffect(() => {
    setImgSrc(normalizedSrc);
  }, [normalizedSrc]);

  const shouldBypassOptimizer =
    unoptimized ??
    (imgSrc.startsWith("data:") || imgSrc.startsWith("blob:"));

  void containerClassName;

  return (
    <Image
      quality={86}
      {...rest}
      src={imgSrc}
      alt={alt}
      unoptimized={shouldBypassOptimizer}
      onLoad={onLoad}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      className={className}
    />
  );
}
