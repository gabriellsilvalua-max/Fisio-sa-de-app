import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    // Fallback timer just in case video fails to play or load
    const timer = setTimeout(() => {
      onFinish();
    }, 6000); // maximum of 6 seconds just in case
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.8, ease: "easeInOut" } }}
    >
      <video 
        src="/assets/Video logo - App Fisio.mp4" 
        autoPlay 
        muted 
        playsInline 
        onEnded={onFinish}
        onError={() => {
          // Fallback timer if video fails to play
          setTimeout(onFinish, 3000);
        }}
        className="w-full h-full object-cover"
      />
    </motion.div>
  );
};
