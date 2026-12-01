import { motion } from "motion/react";
import { pageTransition } from "../../utils/motionVariants";

export default function PageTransition({ children }) {
  return (
    <motion.div
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex flex-col"
    >
      {children}
    </motion.div>
  );
}
