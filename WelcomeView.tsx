import React from 'react';
import { motion } from 'motion/react';
import { Activity, ChevronRight, HeartPulse } from 'lucide-react';
import { Logo } from './Logo';

interface WelcomeViewProps {
  onStart: () => void;
  onLogin: () => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({ onStart, onLogin }) => {
  return (
    <div className="h-full w-full bg-white flex flex-col relative overflow-hidden font-sans">
      <div className="flex-1 flex flex-col items-center justify-center p-8 z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm flex flex-col items-center"
        >
          {/* Logo Section */}
          <div className="mb-8">
            <Logo className="w-24 h-24" />
          </div>

          {/* Typography */}
          <div className="text-center space-y-2 mb-10">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              Fisio<span className="text-primary-dark">Saúde</span>
            </h1>
            <p className="text-slate-500 text-xs font-medium">
              Seu cuidado diário simplificado.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="w-full space-y-3">
            <button
              onClick={onLogin}
              className="w-full bg-primary hover:bg-primary-dark text-primary-deep font-bold h-12 rounded-xl transition-all flex items-center justify-center gap-3 active:scale-[0.98] shadow-sm"
            >
              <div className="w-5 h-5 flex items-center justify-center bg-white/20 rounded-full">
                <svg viewBox="0 0 24 24" className="w-3 h-3 fill-primary-deep">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              </div>
              <span className="text-[10px] uppercase tracking-widest">Entrar com Google</span>
            </button>

            <button
              onClick={onStart}
              className="w-full bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold h-12 rounded-xl border border-slate-200 transition-all flex items-center justify-center active:scale-[0.98]"
            >
              <span className="text-[10px] uppercase tracking-widest">Visitante</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
