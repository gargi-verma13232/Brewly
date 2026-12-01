import { Star } from "lucide-react";
import { motion } from "motion/react";

export default function StarRating({
  value = 0,
  onChange,
  size = 18,
  readOnly = false,
  animated = false,
}) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div
      className="inline-flex items-center gap-1"
      role={readOnly ? "img" : "radiogroup"}
      aria-label={`Rating: ${value} out of 5 stars`}
    >
      {stars.map((star, index) => {
        const filled = star <= Math.round(value);

        if (readOnly) {
          return (
            <motion.span
              key={star}
              initial={animated ? { opacity: 0, scale: 0.4, rotate: -20 } : false}
              animate={animated ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
              transition={
                animated
                  ? {
                      type: "spring",
                      stiffness: 420,
                      damping: 20,
                      delay: index * 0.055,
                    }
                  : undefined
              }
              className="inline-flex"
            >
              <Star
                size={size}
                className={
                  filled
                    ? "text-[#e09124] fill-[#e09124]"
                    : "text-[#dfd2cc] dark:text-[#574036] fill-transparent"
                }
              />
            </motion.span>
          );
        }

        return (
          <motion.button
            key={star}
            type="button"
            whileHover={{ scale: 1.2, rotate: -6 }}
            whileTap={{ scale: 0.84 }}
            transition={{ type: "spring", stiffness: 450, damping: 20 }}
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            aria-checked={value === star}
            role="radio"
            className="p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a66bc0] rounded"
          >
            <Star
              size={size}
              className={
                filled
                  ? "text-[#e09124] fill-[#e09124] transition-colors"
                  : "text-[#cbbab2] dark:text-[#6b5247] hover:text-[#e09124] transition-colors"
              }
            />
          </motion.button>
        );
      })}
    </div>
  );
}
