import { motion } from "motion/react";
import { BREWLY_EASE } from "../../utils/motionVariants";

export default function MaskedText({
  children,
  className = "",
  delay = 0,
  duration = 0.55,
  inView = false,
}) {
  const initial = { y: "110%", opacity: 0.2, rotateZ: 1.2 };
  const target = { y: "0%", opacity: 1, rotateZ: 0 };

  return (
    <span className={`inline-block overflow-hidden align-bottom ${className}`}>
      <motion.span
        className="inline-block"
        initial={initial}
        animate={inView ? undefined : target}
        whileInView={inView ? target : undefined}
        viewport={inView ? { once: true, amount: 0.1 } : undefined}
        transition={{ duration, delay, ease: BREWLY_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}
