import { useState, useEffect } from 'react';
import { GeoptLogo } from '@/components/ui/geopt-logo';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingAnimationProps {
  onComplete?: () => void;
  duration?: number;
}

export function LoadingAnimation({ onComplete, duration = 2000 }: LoadingAnimationProps) {
  const [showLogo, setShowLogo] = useState(true);
  
  useEffect(() => {
    // Phase 1: Show logo
    const phase1 = setTimeout(() => {
      // Phase 2: Fade out logo
      setShowLogo(false);
      
      // Callback after animation completes
      if (onComplete) {
        setTimeout(onComplete, 500);
      }
    }, duration);
    
    return () => {
      clearTimeout(phase1);
    };
  }, [onComplete, duration]);
  
  return (
    <AnimatePresence>
      {showLogo && (
        <motion.div 
          className="fixed inset-0 flex items-center justify-center bg-white dark:bg-gray-900 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ 
              scale: [0.8, 1.1, 1],
              opacity: 1
            }}
            exit={{ scale: 1.2, opacity: 0 }}
            transition={{ 
              duration: 1.2,
              times: [0, 0.7, 1]
            }}
            className="flex flex-col items-center"
          >
            <GeoptLogo className="w-64 mb-8" />
            
            <motion.div 
              className="h-1 bg-primary-500 rounded-full w-64 mt-4"
              initial={{ width: 0 }}
              animate={{ width: 256 }}
              transition={{ duration: duration / 1000 * 0.8, ease: "easeInOut" }}
            />
            
            <motion.div 
              className="text-gray-500 mt-6 text-lg font-medium"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Optimize for AI-first...
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}