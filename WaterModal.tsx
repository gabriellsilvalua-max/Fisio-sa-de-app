import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Droplets, Plus, Minus, Save } from 'lucide-react';

interface WaterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (amount: number) => void;
  currentConsumed: number;
  goal: number;
}

export const WaterModal: React.FC<WaterModalProps> = ({ isOpen, onClose, onSave, currentConsumed, goal }) => {
  const [amount, setAmount] = useState(250);

  const handleAdd = () => {
    onSave(amount);
    onClose();
  };

  const progress = Math.min((currentConsumed / goal) * 100, 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2 text-blue-500">
                  <Droplets size={24} />
                  <h2 className="text-xl font-sans font-bold">Hidratação</h2>
                </div>
                <button onClick={onClose} className="p-2 bg-slate-100 rounded-full text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4 text-center">
                <div className="relative w-32 h-32 mx-auto">
                  <svg className="w-full h-full" viewBox="0 0 36 36">
                    <path
                      className="text-slate-100 stroke-current"
                      strokeWidth="3"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <motion.path
                      initial={{ strokeDasharray: "0, 100" }}
                      animate={{ strokeDasharray: `${progress}, 100` }}
                      className="text-blue-500 stroke-current"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-slate-800">{currentConsumed}ml</span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">de {goal}ml</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center space-x-6">
                <button 
                  onClick={() => setAmount(prev => Math.max(50, prev - 50))}
                  className="p-3 rounded-2xl bg-slate-100 text-slate-600"
                >
                  <Minus size={20} />
                </button>
                <div className="text-center">
                  <span className="text-3xl font-sans font-bold text-slate-800">{amount}</span>
                  <span className="text-sm font-bold text-slate-400 ml-1">ml</span>
                </div>
                <button 
                  onClick={() => setAmount(prev => prev + 50)}
                  className="p-3 rounded-2xl bg-slate-100 text-slate-600"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[150, 250, 500].map(v => (
                  <button
                    key={v}
                    onClick={() => setAmount(v)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${amount === v ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-slate-400 border-slate-100'}`}
                  >
                    {v}ml
                  </button>
                ))}
              </div>

              <button
                onClick={handleAdd}
                className="w-full py-4 bg-blue-500 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2"
              >
                <Save size={20} />
                <span>Registrar Água</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
