import { Star } from "lucide-react";

export default function StarRating({
  value = 0,
  onChange,
  size = 18,
  readOnly = false,
}) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div
      className="inline-flex items-center gap-1"
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`Rating: ${value} out of 5 stars`}
    >
      {stars.map((star) => {
        const filled = star <= value;

        if (readOnly) {
          return (
            <Star
              key={star}
              size={size}
              className={
                filled
                  ? "text-[#e09124] fill-[#e09124]"
                  : "text-[#dfd2cc] fill-transparent"
              }
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            aria-checked={value === star}
            role="radio"
            className="p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a66bc0] rounded"
          >
            <Star
              size={size}
              className={
                filled
                  ? "text-[#e09124] fill-[#e09124]"
                  : "text-[#cbbab2] hover:text-[#e09124]"
              }
            />
          </button>
        );
      })}
    </div>
  );
}
