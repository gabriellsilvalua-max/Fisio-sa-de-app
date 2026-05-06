import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Droplets, Save } from 'lucide-react';
import { GlucoseType } from '../types';

interface GlucoseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}

const glucoseTypes: GlucoseType[] = ['Jejum', 'Antes da refeição', 'Após refeição', 'Antes de dormir'];
const commonSymptoms = ['Dor de cabeça', 'Tontura', 'Fraqueza', 'Suor frio', 'Visão turva'];

export const GlucoseModal: React.FC<GlucoseModalProps> = ({ isOpen, onClose, onSave }) => {
  const [value, setValue] = useState('');
  const [type, setType] = useState<GlucoseType>('Jejum');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [obs, setObs] = useState('');

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(s) ? prev.filter(item => item !== s) : [...prev, s]
    );
  };

  const handleSave = () => {
    if (!value) return;
    onSave({
      type: 'glucose',
      glucoseValue: parseInt(value),
      glucoseType: type,
      symptoms: selectedSymptoms,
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
            <div className="p-6 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2 text-blue-600">
                  <Droplets size={24} />
                  <h2 className="text-xl font-sans font-bold">Açúcar no Sangue</h2>
                </div>
                <button onClick={onClose} className="p-2 bg-slate-100 rounded-full text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Seu nível agora (mg/dL)</label>
                <input
                  type="number"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="95"
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 text-2xl font-sans font-bold focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Tipo de Medição</label>
                <div className="grid grid-cols-2 gap-2">
                  {glucoseTypes.map((t) => (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      className={`p-3 rounded-xl text-xs font-medium border transition-all ${
                        type === t 
                          ? 'bg-blue-500 text-white border-blue-500 shadow-md' 
                          : 'bg-white text-slate-600 border-slate-100'
                      }`}
                    >
                      {t === 'Jejum' ? 'Ao acordar (jejum)' : t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Sintomas Associados</label>
                <div className="flex flex-wrap gap-2">
                  {commonSymptoms.map((s) => (
                    <button
                      key={s}
                      onClick={() => toggleSymptom(s)}
                      className={`px-3 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${
                        selectedSymptoms.includes(s)
                          ? 'bg-blue-100 text-blue-700 border-blue-200'
                          : 'bg-white text-slate-400 border-slate-100'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Observações</label>
                <textarea
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                  placeholder="Alguma observação adicional?"
                  className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 min-h-[80px] focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>

              <button
                onClick={handleSave}
                className="w-full py-4 bg-blue-500 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2"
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
