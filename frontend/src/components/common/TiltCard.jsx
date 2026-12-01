import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

export default function TiltCard({
  children,
  className = "",
  maxTilt = 4.5,
  variants,
  onClick,
  onKeyDown,
  tabIndex,
  role,
  ...props
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowOpacity = useMotionValue(0);

  const springRotateX = useSpring(rotateX, { stiffness: 260, damping: 24 });
  const springRotateY = useSpring(rotateY, { stiffness: 260, damping: 24 });
  const springGlowOpacity = useSpring(glowOpacity, { stiffness: 240, damping: 26 });

  const sheenBackground = useMotionTemplate`radial-gradient(280px circle at ${glowX}% ${glowY}%, rgba(234, 216, 240, 0.24), transparent 70%)`;

  function handlePointerMove(event) {
    if (prefersReducedMotion) return;
    if (event.pointerType && event.pointerType !== "mouse") return;
    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rotateY.set((px - 0.5) * maxTilt * 2);
    rotateX.set((0.5 - py) * maxTilt * 2);
    glowX.set(px * 100);
    glowY.set(py * 100);
    glowOpacity.set(1);
  }

  function handlePointerLeave() {
    rotateX.set(0);
    rotateY.set(0);
    glowOpacity.set(0);
  }

  return (
    <motion.article
      ref={ref}
      layout
      variants={variants}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transformPerspective: 950,
              rotateX: springRotateX,
              rotateY: springRotateY,
              transformStyle: "preserve-3d",
            }
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      onKeyDown={onKeyDown}
      tabIndex={tabIndex}
      role={role}
      className={`relative ${className}`}
      {...props}
    >
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            background: sheenBackground,
            opacity: springGlowOpacity,
          }}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
        />
      )}
      {children}
    </motion.article>
  );
}
