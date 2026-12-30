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
  const [loaded, setLoaded] = useState(false);

  React.useEffect(() => {
    setImgSrc(normalizedSrc);
  }, [normalizedSrc]);

  const shouldBypassOptimizer =
    unoptimized ??
    (imgSrc.startsWith("data:") || imgSrc.startsWith("blob:"));

  return (
    <>
      {!loaded && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br from-neutral-900/20 via-neutral-800/10 to-neutral-900/20 animate-pulse pointer-events-none ${containerClassName}`}
        />
      )}
      <Image
        quality={90}
        {...rest}
        src={imgSrc}
        alt={alt}
        unoptimized={shouldBypassOptimizer}
        onLoad={(e) => {
          setLoaded(true);
          if (onLoad) onLoad(e);
        }}
        onError={() => {
          if (imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
          } else {
            setLoaded(true);
          }
        }}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}
