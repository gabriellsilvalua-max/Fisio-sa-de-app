import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Scale, Moon, Save, Star } from 'lucide-react';

interface WeightSleepModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  type: 'weight' | 'sleep';
  height?: number;
}

export const WeightSleepModal: React.FC<WeightSleepModalProps> = ({ isOpen, onClose, onSave, type, height = 170 }) => {
  const [weight, setWeight] = useState('');
  const [sleepTime, setSleepTime] = useState('22:00');
  const [wakeTime, setWakeTime] = useState('06:00');
  const [quality, setQuality] = useState<'Ruim' | 'Regular' | 'Boa' | 'Excelente'>('Boa');

  const handleSave = () => {
    if (type === 'weight') {
      if (!weight) return;
      const w = parseFloat(weight);
      const h = height / 100;
      const bmi = w / (h * h);
      onSave({
        type: 'weight',
        weight: w,
        height,
        bmi: parseFloat(bmi.toFixed(1)),
        date: new Date().toISOString()
      });
    } else {
      onSave({
        type: 'sleep',
        sleepTime,
        wakeTime,
        sleepQuality: quality,
        date: new Date().toISOString()
      });
    }
    onClose();
  };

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
                <div className="flex items-center space-x-2 text-primary">
                  {type === 'weight' ? <Scale size={24} /> : <Moon size={24} />}
                  <h2 className="text-xl font-sans font-bold">
                    {type === 'weight' ? 'Peso e IMC' : 'Monitoramento do Sono'}
                  </h2>
                </div>
                <button onClick={onClose} className="p-2 bg-slate-100 rounded-full text-slate-400">
                  <X size={20} />
                </button>
              </div>

              {type === 'weight' ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Seu Peso (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="70.5"
                      className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-2xl font-sans font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                  <div className="p-4 bg-primary-light/30 rounded-2xl border border-primary-light">
                    <p className="text-xs text-slate-500">Sua altura cadastrada: <span className="font-bold">{height}cm</span></p>
                    {weight && (
                      <p className="text-sm font-bold text-primary-dark mt-1">
                        IMC Estimado: {(parseFloat(weight) / ((height/100)*(height/100))).toFixed(1)}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Dormiu às</label>
                      <input
                        type="time"
                        value={sleepTime}
                        onChange={(e) => setSleepTime(e.target.value)}
                        className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Acordou às</label>
                      <input
                        type="time"
                        value={wakeTime}
                        onChange={(e) => setWakeTime(e.target.value)}
                        className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Qualidade do Sono</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Ruim', 'Regular', 'Boa', 'Excelente'].map((q) => (
                        <button
                          key={q}
                          onClick={() => setQuality(q as any)}
                          className={`p-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-2 ${quality === q ? 'bg-primary text-white border-primary' : 'bg-white text-slate-400 border-slate-100'}`}
                        >
                          <Star size={14} fill={quality === q ? 'white' : 'transparent'} />
                          <span>{q}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={handleSave}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 flex items-center justify-center space-x-2"
              >
                <Save size={20} />
                <span>Salvar Registro</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
