import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Clock, TrendingUp, Medal, ChevronRight, ChevronLeft } from 'lucide-react';

interface OnboardingViewProps {
  onComplete: () => void;
  onSkip: () => void;
}

const steps = [
  {
    title: "Acompanhe sua Saúde",
    description: "Anote sua pressão e o açúcar no sangue todo dia para ver como você está indo.",
    icon: LineChart,
    color: "bg-primary-dark/10 text-primary-dark"
  },
  {
    title: "Seus Remédios e Água",
    description: "Nós te lembramos de tomar seus remédios e beber água na hora certa.",
    icon: Clock,
    color: "bg-primary/10 text-primary-dark"
  },
  {
    title: "Veja sua Evolução",
    description: "Acompanhe seu progresso com desenhos simples que mostram sua melhora.",
    icon: TrendingUp,
    color: "bg-primary-deep/10 text-primary-deep"
  },
  {
    title: "Exercícios que Fazem Bem",
    description: "Acesse uma lista de movimentos simples e seguros para fazer em casa.",
    icon: Medal,
    color: "bg-primary-light text-primary-deep"
  }
];

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const step = steps[currentStep];

  return (
    <div className="h-full w-full bg-natural-bg flex flex-col relative overflow-hidden">
      {/* Background accents */}
      <div className={`absolute top-[-20%] left-[-20%] w-96 h-96 ${step.color.split(' ')[0]} rounded-full blur-[120px] opacity-20 transition-all duration-700`} />

      <div className="p-8 shrink-0 z-10">
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1 rounded-full transition-all duration-500 ${i === currentStep ? 'w-10 bg-primary' : 'w-2 bg-slate-200'}`} 
              />
            ))}
          </div>
          <button onClick={onSkip} className="text-[10px] font-black text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-[0.2em] px-2 py-1">
            Pular
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center text-center px-8 z-10">
        <AnimatePresence>
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex-1 flex flex-col justify-center max-h-[70vh]"
          >
            <div className={`w-32 h-32 sm:w-44 sm:h-44 ${step.color} rounded-[3rem] flex items-center justify-center mx-auto shadow-[0_20px_50px_rgba(0,0,0,0.05)] mb-12 shrink-0 relative order-1 sm:order-none`}>
               <div className="absolute inset-0 bg-current opacity-5 rounded-[3rem] animate-pulse" />
               <step.icon className="w-12 h-12 sm:w-16 sm:h-16 relative" strokeWidth={1} />
            </div>

            <div className="space-y-4 px-2">
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight tracking-tighter uppercase">
                {step.title}
              </h2>
              <p className="text-slate-500 text-sm sm:text-lg leading-relaxed max-w-[280px] sm:max-w-[320px] mx-auto font-bold uppercase tracking-widest text-[10px] opacity-40">
                {step.description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-8 z-10 mt-auto">
        <div className={`flex items-center transition-all ${currentStep > 0 ? 'gap-4' : 'gap-0'}`}>
          {currentStep > 0 && (
            <button
              onClick={handleBack}
              className="w-16 h-16 rounded-[1.5rem] bg-white border border-slate-100 text-slate-400 hover:border-primary/20 hover:text-primary transition-all active:scale-90 flex items-center justify-center shrink-0 shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          
          <button
            onClick={handleNext}
            className="flex-1 bg-primary-deep hover:bg-primary-dark text-white font-black h-16 rounded-[1.5rem] shadow-[0_15px_30px_rgba(17,124,111,0.2)] transition-all flex items-center justify-center gap-3 group active:scale-95"
          >
            <span className="truncate uppercase text-[11px] tracking-[0.2em]">
              {currentStep === steps.length - 1 ? 'Iniciar Agora' : 'Próxima Etapa'}
            </span>
            <ChevronRight className="group-hover:translate-x-1 transition-transform shrink-0" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
