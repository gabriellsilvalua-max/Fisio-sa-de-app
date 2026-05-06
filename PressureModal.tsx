import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Activity, Save } from 'lucide-react';

interface PressureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}

export const PressureModal: React.FC<PressureModalProps> = ({ isOpen, onClose, onSave }) => {
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [obs, setObs] = useState('');

  const handleSave = () => {
    if (!systolic || !diastolic) return;
    onSave({
      type: 'pressure',
      systolic: parseInt(systolic),
      diastolic: parseInt(diastolic),
      heartRate: parseInt(heartRate) || undefined,
      observations: obs,
      date: new Date().toISOString()
    });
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
                <div className="flex items-center space-x-2 text-emerald-600">
                  <Activity size={24} />
                  <h2 className="text-xl font-sans font-bold">Registrar Pressão</h2>
                </div>
                <button onClick={onClose} className="p-2 bg-slate-100 rounded-full text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Máxima (Pressão Alta)</label>
                  <input
                    type="number"
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    placeholder="120"
                    className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xl font-sans font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Mínima (Pressão Baixa)</label>
                  <input
                    type="number"
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    placeholder="80"
                    className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xl font-sans font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Batimentos do Coração (BPM)</label>
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  placeholder="70"
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Observações</label>
                <textarea
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                  placeholder="Ex: Senti um pouco de dor de cabeça"
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 min-h-[100px] focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>

              <button
                onClick={handleSave}
                className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-2"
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
