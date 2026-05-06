import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Pill, Save, Clock, Calendar } from 'lucide-react';
import { Medication } from '../types';

interface MedicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (med: Omit<Medication, 'id' | 'takenToday'>) => void;
}

export const MedicationModal: React.FC<MedicationModalProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [frequency, setFrequency] = useState('1x ao dia');
  const [time, setTime] = useState('08:00');
  const [duration, setDuration] = useState('Uso contínuo');

  const handleSave = () => {
    if (!name || !dose) return;
    onSave({
      name,
      dose,
      frequency,
      times: [time],
      duration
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
                <div className="flex items-center space-x-2 text-purple-600">
                  <Pill size={24} />
                  <h2 className="text-xl font-sans font-bold">Novo Medicamento</h2>
                </div>
                <button onClick={onClose} className="p-2 bg-slate-100 rounded-full text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Nome do Medicamento</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Losartana"
                    className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Dose</label>
                  <input
                    type="text"
                    value={dose}
                    onChange={(e) => setDose(e.target.value)}
                    placeholder="Ex: 50mg"
                    className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Frequência</label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                      className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none appearance-none"
                    >
                      <option>1x ao dia</option>
                      <option>2x ao dia</option>
                      <option>3x ao dia</option>
                      <option>A cada 8h</option>
                      <option>A cada 12h</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Horário</label>
                    <div className="relative">
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none"
                      />
                      <Clock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Duração do Tratamento</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="Ex: 30 dias ou Uso contínuo"
                      className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold outline-none"
                    />
                    <Calendar size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>
              </div>

              <button
                onClick={handleSave}
                className="w-full py-4 bg-purple-600 text-white rounded-2xl font-bold shadow-lg shadow-purple-600/20 flex items-center justify-center space-x-2"
              >
                <Save size={20} />
                <span>Salvar Medicamento</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
