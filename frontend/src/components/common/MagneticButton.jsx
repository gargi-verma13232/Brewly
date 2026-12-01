import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { BREWLY_EASE } from "../../utils/motionVariants";

export default function MagneticButton({
  children,
  className = "",
  strength = 0.24,
  href,
  disabled = false,
  ...props
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 320, damping: 22, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 22, mass: 0.4 });

  function handlePointerMove(event) {
    if (prefersReducedMotion || disabled) return;
    if (event.pointerType && event.pointerType !== "mouse") return;
    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const offsetX = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (event.clientY - (rect.top + rect.height / 2)) * strength;
    x.set(Math.max(-10, Math.min(10, offsetX)));
    y.set(Math.max(-8, Math.min(8, offsetY)));
  }

  function handlePointerLeave() {
    x.set(0);
    y.set(0);
  }

  const MotionTag = href ? motion.a : motion.button;

  return (
    <MotionTag
      ref={ref}
      href={href}
      disabled={href ? undefined : disabled}
      style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
      whileHover={disabled ? undefined : { scale: 1.025 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.18, ease: BREWLY_EASE }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
      {...props}
    >
      {children}
    </MotionTag>
  );
}
