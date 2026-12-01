import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

export default function CountUpNumber({ value = 0, duration = 0.65 }) {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [value, duration, prefersReducedMotion]);

  return <span>{prefersReducedMotion ? value : displayValue}</span>;
}
