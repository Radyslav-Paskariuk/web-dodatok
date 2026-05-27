import { motion } from 'framer-motion';

const variants = {
  initial: { opacity: 0, y: 12 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -12 },
};

export default function PageTransition({ children }) {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={variants}
      transition={{ type: 'tween', ease: 'easeOut', duration: 0.35 }}
      className="min-h-screen pt-16"
    >
      {children}
    </motion.div>
  );
}
