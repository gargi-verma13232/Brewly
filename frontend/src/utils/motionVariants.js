export const BREWLY_EASE = [0.22, 1, 0.36, 1];

export const BREWLY_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 28,
};

export const BREWLY_TRANSITION = {
  duration: 0.4,
  ease: BREWLY_EASE,
};

export const staggerContainer = (staggerChildren = 0.065, delayChildren = 0.04) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const fadeUpItem = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: BREWLY_EASE,
    },
  },
};

export const fadeScaleCard = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.42,
      ease: BREWLY_EASE,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.93,
    y: -10,
    transition: {
      duration: 0.24,
      ease: BREWLY_EASE,
    },
  },
};

export const panelFade = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: BREWLY_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: BREWLY_EASE },
  },
};

export const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: BREWLY_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: BREWLY_EASE },
  },
};

export const clipRevealRect = {
  hidden: {
    opacity: 0,
    clipPath: "inset(10% 0% 10% 0% round 16px)",
    scale: 1.04,
  },
  visible: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0% round 16px)",
    scale: 1,
    transition: {
      duration: 0.6,
      ease: BREWLY_EASE,
    },
  },
};

export const errorShake = {
  initial: { opacity: 0, y: -6, x: 0 },
  animate: {
    opacity: 1,
    y: 0,
    x: [0, -5, 5, -3, 3, 0],
    transition: { duration: 0.36, ease: BREWLY_EASE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.18, ease: BREWLY_EASE },
  },
};
