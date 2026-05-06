import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Clock, BarChart, CheckCircle2, Heart, Bookmark, Play, AlertCircle, Info } from 'lucide-react';
import { Exercise } from '../types';

interface ExerciseDetailsProps {
  exercise: Exercise;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

export const ExerciseDetails: React.FC<ExerciseDetailsProps> = ({
  exercise,
  onClose,
  onToggleFavorite,
  onToggleSave,
  onToggleComplete
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[90vh] flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Image/Video */}
        <div className="relative h-44 sm:h-56 bg-slate-100 shrink-0">
          <img 
            src={exercise.thumbnail} 
            alt={exercise.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <button 
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/40 transition-colors active:scale-90 z-10"
          >
            <X size={18} />
          </button>

          <div className="absolute bottom-3 left-4 right-4 sm:left-6 sm:right-6 flex justify-between items-end">
            <div className="text-white flex-1 pr-4">
              <span className="text-[7px] font-black uppercase tracking-widest bg-primary/90 px-2 py-0.5 rounded-md mb-1 inline-block">
                {exercise.category}
              </span>
              <h2 className="text-base sm:text-2xl font-black leading-tight tracking-tight line-clamp-2">{exercise.title}</h2>
            </div>
            
            <div className="flex space-x-2 shrink-0">
              <button 
                onClick={() => onToggleFavorite(exercise.id)}
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${exercise.isFavorite ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'bg-white/20 backdrop-blur-md text-white'}`}
              >
                <Heart size={16} fill={exercise.isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button 
                onClick={() => onToggleSave(exercise.id)}
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${exercise.isSaved ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'bg-white/20 backdrop-blur-md text-white'}`}
              >
                <Bookmark size={16} fill={exercise.isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scrollbar">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3 py-3 px-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-center">
              <div className="flex items-center justify-center text-primary mb-0.5">
                <Clock size={14} />
              </div>
              <p className="text-[8px] text-slate-400 uppercase font-black tracking-widest">Duração</p>
              <p className="text-xs sm:text-sm font-black text-slate-700">{exercise.duration}</p>
            </div>
            <div className="text-center border-l border-slate-200">
              <div className="flex items-center justify-center text-primary mb-0.5">
                <BarChart size={14} />
              </div>
              <p className="text-[8px] text-slate-400 uppercase font-black tracking-widest">Nível</p>
              <p className="text-xs sm:text-sm font-black text-slate-700">{exercise.level}</p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <h3 className="font-black text-slate-800 flex items-center space-x-2 text-[10px] uppercase tracking-widest">
              <Info size={14} className="text-primary" />
              <span>Sobre o exercício</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
              {exercise.description}
            </p>
          </div>

          {/* Benefits */}
          <div className="space-y-2">
            <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-widest">Benefícios</h3>
            <div className="grid grid-cols-1 gap-1.5">
              {exercise.benefits.map((benefit, i) => (
                <div key={i} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-500 font-medium">
                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div className="space-y-3">
            <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-widest">Instruções</h3>
            <div className="space-y-3">
              {exercise.instructions.map((step, i) => (
                <div key={i} className="flex space-x-3">
                  <div className="w-5 h-5 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-[9px] font-black shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Precautions */}
          <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 space-y-2">
            <h3 className="font-black text-rose-700 flex items-center space-x-2 text-[9px] uppercase tracking-widest">
              <AlertCircle size={12} />
              <span>Cuidados e Precauções</span>
            </h3>
            <ul className="space-y-1">
              {exercise.precautions.map((precaution, i) => (
                <li key={i} className="text-[9px] sm:text-xs text-rose-600 flex items-start space-x-2 font-bold">
                  <span className="shrink-0">•</span>
                  <span>{precaution}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-4 sm:p-6 border-t border-slate-100 bg-white shrink-0">
          <button 
            onClick={() => onToggleComplete(exercise.id)}
            className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all active:scale-95 ${exercise.isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-primary text-white shadow-lg shadow-primary/30'}`}
          >
            <CheckCircle2 size={18} />
            <span>{exercise.isCompleted ? 'Concluído' : 'Marcar como Concluído'}</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
