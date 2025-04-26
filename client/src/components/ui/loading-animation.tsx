import { FC, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GeoptLogo } from './geopt-logo';

interface LoadingAnimationProps {
  onComplete?: () => void;
}

export const LoadingAnimation: FC<LoadingAnimationProps> = ({ onComplete }) => {
  // Auto-hide animation after it's complete
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 2400); // Animation lasts 2.4 seconds total
    
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 z-50"
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, delay: 1.9 }}
      >
        <div className="flex flex-col items-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              duration: 0.5,
              ease: "easeOut"
            }}
          >
            <GeoptLogo className="w-64 mb-6" />
          </motion.div>
          
          <motion.div
            className="flex space-x-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.3 }}
          >
            <motion.div
              className="w-3 h-3 rounded-full bg-purple-400"
              animate={{
                y: [-10, 0, -10],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: 0
              }}
            />
            <motion.div
              className="w-3 h-3 rounded-full bg-blue-400"
              animate={{
                y: [-10, 0, -10],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: 0.2
              }}
            />
            <motion.div
              className="w-3 h-3 rounded-full bg-indigo-400"
              animate={{
                y: [-10, 0, -10],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: 0.4
              }}
            />
          </motion.div>
          
          <motion.div
            className="mt-6 text-lg font-medium text-white"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          >
            Optimizing your AI visibility
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};