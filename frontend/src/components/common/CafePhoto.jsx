import { useState } from "react";
import { Coffee } from "lucide-react";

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
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#f5ebe5] via-[#efe2db] to-[#ead8f0]/65 dark:from-[#2b1c17] dark:via-[#241813] dark:to-[#37243d]/75 text-[#743d23] dark:text-[#dfb59d] select-none ${placeholderClassName}`}
        role="img"
        aria-label={alt || "Cafe photo unavailable"}
      >
        <div className="w-11 h-11 rounded-full bg-[#fff8f5]/85 dark:bg-[#1b110d]/85 border border-[#e5d2c9] dark:border-[#493229] flex items-center justify-center shadow-xs">
          <Coffee size={iconSize * 0.78} strokeWidth={1.75} />
        </div>
        <span className="text-[11px] font-medium tracking-wide text-[#7d5a4b] dark:text-[#c4a89b]">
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
