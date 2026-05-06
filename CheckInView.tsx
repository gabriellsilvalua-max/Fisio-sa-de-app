import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, ChevronRight, ChevronLeft, SkipForward, Clock } from 'lucide-react';
import { DailyCheckIn } from '../types';
import { getLocalDateString } from '../lib/utils';

interface CheckInViewProps {
  onSave: (data: DailyCheckIn) => void;
}

const symptomsList = ['Dor de cabeça', 'Tontura', 'Palpitação', 'Visão turva', 'Fraqueza', 'Suor frio', 'Mal-estar'];
const feelings = [
  { label: 'Muito Bem', emoji: '😊' },
  { label: 'Bem', emoji: '🙂' },
  { label: 'Normal', emoji: '😐' },
  { label: 'Mal', emoji: '😕' },
  { label: 'Muito Mal', emoji: '😫' },
];

export const CheckInView: React.FC<CheckInViewProps> = ({ onSave }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<DailyCheckIn>>({
    pressureMeasured: false,
    glucoseMeasured: false,
    symptoms: [],
    feeling: 'Normal',
    status: 'pending'
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSave = (status: 'completed' | 'skipped' = 'completed') => {
    onSave({
      ...data,
      date: getLocalDateString(),
      status,
      pressureMeasured: !!data.pressureMeasured,
      glucoseMeasured: !!data.glucoseMeasured,
      symptoms: data.symptoms || [],
      feeling: data.feeling || 'Normal'
    } as DailyCheckIn);
  };

  const toggleSymptom = (s: string) => {
    setData(prev => ({
      ...prev,
      symptoms: prev.symptoms?.includes(s) 
        ? prev.symptoms.filter(item => item !== s) 
        : [...(prev.symptoms || []), s]
    }));
  };

  return (
    <motion.div 
      className="p-5 pb-32 space-y-8 max-w-lg mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase font-sans">Como você <span className="text-primary tracking-normal">está?</span></h1>
          <p className="text-[9px] font-black text-primary-dark uppercase tracking-widest mt-0.5">Seu compromisso diário com a vida</p>
          <div className="flex items-center gap-2 mt-2">
             <div className="flex gap-1">
               {[1, 2, 3, 4].map(s => (
                 <div key={s} className={`h-1.5 rounded-full transition-all duration-500 ${step >= s ? 'w-4 bg-primary' : 'w-2 bg-slate-100'}`} />
               ))}
             </div>
             <p className="font-mono text-[8px] font-bold text-slate-300 uppercase tracking-widest ml-1">PASSO {step}/4</p>
          </div>
        </div>
        <button 
          onClick={() => handleSave('skipped')} 
          className="w-10 h-10 bg-slate-50 rounded-xl text-slate-300 hover:text-primary transition-all flex items-center justify-center border border-slate-100"
        >
          <SkipForward size={18} />
        </button>
      </header>

      <div className="relative min-h-[440px]">
        <AnimatePresence>
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              <div className="clinical-card p-6 space-y-6">
                <h3 className="text-lg font-black text-slate-900 leading-tight uppercase tracking-tight">Como você está se sentindo agora?</h3>
                <div className="grid grid-cols-5 gap-2">
                  {feelings.map((f) => (
                    <button
                      key={f.label}
                      onClick={() => setData({ ...data, feeling: f.label })}
                      className={`flex flex-col items-center p-3 rounded-xl transition-all active:scale-95 group border-2 ${
                        data.feeling === f.label 
                          ? 'border-primary bg-primary/5 text-primary' 
                          : 'border-transparent bg-slate-50 text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-2xl mb-2">{f.emoji}</span>
                      <span className={`text-[7px] font-black uppercase whitespace-nowrap overflow-hidden text-ellipsis w-full text-center ${data.feeling === f.label ? 'text-primary' : 'text-slate-400 opacity-60'}`}>
                        {f.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <button 
                onClick={nextStep} 
                className="w-full h-14 bg-primary-dark text-white rounded-xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-sm shadow-primary-dark/20"
              >
                <span>Confirmar e Prosseguir</span>
                <ChevronRight size={16} />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              <div className="clinical-card p-8 space-y-6">
                <h3 className="text-lg font-black text-slate-900 leading-tight uppercase tracking-tight">Mediu sua pressão hoje?</h3>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setData({ ...data, pressureMeasured: true })}
                    className={`flex-1 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${data.pressureMeasured ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 bg-white text-slate-400'}`}
                  >
                    SIM, MEDI
                  </button>
                  <button 
                    onClick={() => setData({ ...data, pressureMeasured: false, pressureValue: undefined })}
                    className={`flex-1 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${!data.pressureMeasured ? 'border-primary-dark bg-primary-dark text-white' : 'border-slate-100 bg-white text-slate-400'}`}
                  >
                    AINDA NÃO
                  </button>
                </div>
                
                <AnimatePresence>
                {data.pressureMeasured && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-3 pt-2"
                  >
                    <label className="data-accent ml-1">VALOR DA PRESSÃO (MÁX/MÍN)</label>
                    <input 
                      type="text" 
                      value={data.pressureValue || ''}
                      onChange={(e) => setData({ ...data, pressureValue: e.target.value })}
                      placeholder="SIS / DIA"
                      className="w-full h-14 bg-slate-50 rounded-xl border border-slate-200 text-xl font-black text-slate-900 px-6 focus:border-primary outline-none transition-all placeholder:text-slate-200 font-mono"
                    />
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
              <div className="flex gap-3">
                <button onClick={prevStep} className="w-14 h-14 bg-white border-2 border-slate-200 text-slate-400 rounded-xl flex items-center justify-center active:scale-95 transition-all">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={nextStep} className="flex-1 h-14 bg-primary-dark text-white rounded-xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-sm shadow-primary-dark/20">
                  <span>PRÓXIMA ETAPA</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              <div className="clinical-card p-8 space-y-6">
                <h3 className="text-lg font-black text-slate-900 leading-tight uppercase tracking-tight">Viu seu açúcar no sangue?</h3>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setData({ ...data, glucoseMeasured: true })}
                    className={`flex-1 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${data.glucoseMeasured ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 bg-white text-slate-400'}`}
                  >
                    SIM, VI
                  </button>
                  <button 
                    onClick={() => setData({ ...data, glucoseMeasured: false, glucoseValue: undefined })}
                    className={`flex-1 h-12 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border-2 ${!data.glucoseMeasured ? 'border-primary-dark bg-primary-dark text-white' : 'border-slate-100 bg-white text-slate-400'}`}
                  >
                    PULAR
                  </button>
                </div>
                
                <AnimatePresence>
                {data.glucoseMeasured && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-3 pt-2"
                  >
                    <label className="data-accent ml-1">NÍVEL DE AÇÚCAR (MG/DL)</label>
                    <input 
                      type="number" 
                      value={data.glucoseValue || ''}
                      onChange={(e) => setData({ ...data, glucoseValue: parseInt(e.target.value) })}
                      placeholder="000"
                      className="w-full h-14 bg-slate-50 rounded-xl border border-slate-200 text-xl font-black text-slate-900 px-6 focus:border-primary outline-none transition-all placeholder:text-slate-200 font-mono"
                    />
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
              <div className="flex gap-3">
                <button onClick={prevStep} className="w-14 h-14 bg-white border-2 border-slate-200 text-slate-400 rounded-xl flex items-center justify-center active:scale-95 transition-all">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={nextStep} className="flex-1 h-14 bg-primary-dark text-white rounded-xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-sm shadow-primary-dark/20">
                  <span>PRÓXIMA ETAPA</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              <div className="clinical-card p-6 space-y-6">
                <h3 className="text-lg font-black text-slate-900 leading-tight uppercase tracking-tight">Está sentindo algo diferente?</h3>
                <div className="flex flex-wrap gap-1.5">
                  {symptomsList.map((s) => (
                    <button
                      key={s}
                      onClick={() => toggleSymptom(s)}
                      className={`px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-tight border-2 transition-all active:scale-95 ${
                        data.symptoms?.includes(s)
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={prevStep} className="w-14 h-14 bg-white border-2 border-slate-200 text-slate-400 rounded-xl flex items-center justify-center active:scale-95 transition-all">
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={() => handleSave()} 
                  className="flex-1 h-14 bg-primary-deep text-white rounded-xl font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-xl shadow-primary-deep/20"
                >
                  <CheckCircle2 size={18} />
                  <span>Terminar e Salvar</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={() => handleSave('skipped')}
          className="group flex items-center gap-2 data-accent hover:text-primary transition-colors active:scale-95"
        >
          <Clock size={12} className="group-hover:rotate-12 transition-transform" />
          <span>Fazer depois</span>
        </button>
      </div>
    </motion.div>
  );
};
