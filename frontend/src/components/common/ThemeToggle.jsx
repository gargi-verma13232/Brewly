import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "../../hooks/useTheme";
import { BREWLY_EASE } from "../../utils/motionVariants";

export default function ThemeToggle({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      transition={{ duration: 0.16, ease: BREWLY_EASE }}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={[
        "inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors shadow-xs",
        "bg-[#fffdfb] hover:bg-[#f5e9e4] border-[#e7dad4] text-[#492515]",
        "dark:bg-[#2a1c17] dark:hover:bg-[#38251e] dark:border-[#493229] dark:text-[#f2dfd6]",
        className,
      ].join(" ")}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
          transition={{ duration: 0.18, ease: BREWLY_EASE }}
          className="inline-flex items-center justify-center"
        >
          {isDark ? (
            <Sun size={18} className="text-[#e5b368]" />
          ) : (
            <Moon size={17} className="text-[#743d23]" />
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
