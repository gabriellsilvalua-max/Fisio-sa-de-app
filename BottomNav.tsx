import React from 'react';
import { Home, ClipboardCheck, History, Dumbbell, User, TrendingUp } from 'lucide-react';
import { TabType } from '../types';
import { motion } from 'motion/react';

interface BottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

const tabs: { id: TabType; label: string; icon: React.ElementType }[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'evolution', label: 'Gráficos', icon: TrendingUp },
  { id: 'records', label: 'Anotações', icon: History },
  { id: 'exercises', label: 'Atividades', icon: Dumbbell },
  { id: 'profile', label: 'Meu Perfil', icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-primary-deep/90 backdrop-blur-2xl pb-6 pt-3 px-2 z-50 w-full border-t border-white/5 shadow-[0_-8px_30px_rgb(0,0,0,0.3)]">
      <div className="flex items-center w-full max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex flex-col items-center justify-center relative transition-all group py-1"
            >
              <div className="relative flex items-center justify-center">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isActive ? 1.15 : 1,
                    y: isActive ? -4 : 0,
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className={`relative z-10 p-2.5 rounded-2xl transition-colors duration-300 ${
                    isActive 
                      ? 'bg-primary-light text-primary-deep shadow-[0_4px_15px_rgba(255,255,255,0.1)]' 
                      : 'bg-transparent text-white/40 group-hover:text-white/70'
                  }`}
                >
                  <Icon size={18} strokeWidth={isActive ? 3 : 2} />
                </motion.div>
                
                {isActive && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute -top-1 w-8 h-1 bg-primary-light rounded-full"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </div>
              
              <span className={`text-[9px] mt-1.5 font-black uppercase tracking-tighter transition-all duration-300 ${
                isActive ? 'text-primary-light scale-105' : 'text-white/20'
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
