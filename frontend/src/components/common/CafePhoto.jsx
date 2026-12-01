import { useState } from "react";
import brewlyLogo from "../../assets/images/brewly-logo.png";

export default function CafePhoto({
  src,
  alt,
  className = "w-full h-full object-cover",
  placeholderClassName = "",
  iconSize = 28,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  if (!showImage) {
    const isCompact = iconSize <= 24;
    const isLarge = iconSize >= 40;
    const logoSizeClass = isCompact
      ? "w-11 h-11"
      : isLarge
        ? "w-28 h-28 sm:w-36 sm:h-36"
        : "w-16 h-16 sm:w-20 sm:h-20";

    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center ${
          isCompact ? "gap-0.5 p-1" : "gap-1.5 p-2"
        } bg-gradient-to-br from-[#f5ebe5] via-[#efe2db] to-[#ead8f0]/65 dark:from-[#2b1c17] dark:via-[#241813] dark:to-[#37243d]/75 text-[#743d23] dark:text-[#dfb59d] select-none ${placeholderClassName}`}
        role="img"
        aria-label={alt || "Cafe photo unavailable"}
      >
        <img
          src={brewlyLogo}
          alt=""
          className={`${logoSizeClass} object-contain drop-shadow-xs`}
        />
        <span
          className={`${
            isCompact ? "text-[9.5px] leading-tight" : isLarge ? "text-xs" : "text-[11px]"
          } font-medium tracking-wide text-[#7d5a4b] dark:text-[#c4a89b]`}
        >
          Photo unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
