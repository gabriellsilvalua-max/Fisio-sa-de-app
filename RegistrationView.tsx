import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Fingerprint, 
  Scale, 
  Stethoscope, 
  Siren, 
  ChevronRight, 
  ChevronLeft, 
  Save, 
  Salad,
  Clock,
  Heart
} from 'lucide-react';
import { PatientData } from '../types';

interface RegistrationViewProps {
  onComplete: (data: PatientData) => void;
}

const initialData: PatientData = {
  name: '',
  age: 0,
  gender: '',
  birthDate: '',
  weight: 0,
  height: 0,
  hasHypertension: false,
  hasDiabetes: false,
  diabetesType: '',
  otherConditions: [],
  allergies: [],
  medications: [],
  measuresPressure: true,
  measuresGlucose: true,
  practicesExercise: false,
  sleepQuality: 'Regular',
  waterGoal: 2000,
  emergencyContactName: '',
  emergencyContactPhone: '',
  bloodType: '',
  notes: '',
  thresholds: {
    systolicMax: 140,
    diastolicMax: 90,
    glucoseMax: 140,
    glucoseMin: 70
  }
};

export const RegistrationView: React.FC<RegistrationViewProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<PatientData>(initialData);

  const totalSteps = 5;

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.name.trim().length > 2 && formData.age > 0 && formData.gender !== '';
      case 2:
        return formData.weight > 0 && formData.height > 0;
      case 3:
        if (formData.hasDiabetes && formData.diabetesType === '') return false;
        return true;
      case 4:
        return formData.waterGoal >= 500;
      case 5:
        return formData.emergencyContactName.trim().length > 2 && 
               formData.emergencyContactPhone.trim().length > 8 && 
               formData.bloodType !== '';
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!isStepValid()) return;
    if (step < totalSteps) setStep(prev => prev + 1);
    else onComplete(formData);
  };

  const handleBack = () => {
    if (step > 1) setStep(prev => prev - 1);
  };

  const updateField = (field: keyof PatientData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 rounded-full shadow-sm mb-2">
                <Fingerprint size={14} className="text-primary" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identificação</span>
              </div>
              <h3 className="text-3xl font-sans italic text-slate-800">Seja bem-vindo.</h3>
              <p className="text-sm text-slate-500 font-medium opacity-70">Para começar, como devemos te chamar?</p>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Nome Completo</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Digite seu nome"
                  className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none shadow-sm placeholder:text-slate-300 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Idade</label>
                  <input 
                    type="number" 
                    value={formData.age || ''}
                    onChange={(e) => updateField('age', parseInt(e.target.value))}
                    placeholder="Ex: 65"
                    className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none shadow-sm placeholder:text-slate-300 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Gênero</label>
                  <select 
                    value={formData.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none shadow-sm appearance-none font-medium text-slate-700"
                  >
                    <option value="">Selecionar</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 rounded-full shadow-sm mb-2">
                <Scale size={14} className="text-primary" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Peso e Medidas</span>
              </div>
              <h3 className="text-3xl font-sans italic text-slate-800">Seu corpo</h3>
              <p className="text-sm text-slate-500 font-medium opacity-70">Dados fundamentais para seu acompanhamento.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Peso (kg)</label>
                <input 
                  type="number" 
                  value={formData.weight || ''}
                  onChange={(e) => updateField('weight', parseFloat(e.target.value))}
                  placeholder="Ex: 75.5"
                  className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none shadow-sm font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Altura (cm)</label>
                <input 
                  type="number" 
                  value={formData.height || ''}
                  onChange={(e) => updateField('height', parseInt(e.target.value))}
                  placeholder="Ex: 170"
                  className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none shadow-sm font-medium"
                />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 rounded-full shadow-sm mb-2">
                <Stethoscope size={14} className="text-primary" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sua Saúde</span>
              </div>
              <h3 className="text-3xl font-sans italic text-slate-800">Como você está?</h3>
              <p className="text-sm text-slate-500 font-medium opacity-70">Alguma condição pré-existente?</p>
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => updateField('hasHypertension', !formData.hasHypertension)}
                className={`w-full p-6 rounded-[2rem] border-2 transition-all flex items-center justify-between group h-20 ${formData.hasHypertension ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white'}`}
              >
                <div className="flex flex-col items-start">
                  <span className={`text-sm font-bold transition-colors ${formData.hasHypertension ? 'text-primary-dark' : 'text-slate-600'}`}>Hipertensão</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Pressão Arterial</span>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${formData.hasHypertension ? 'border-primary bg-primary scale-110' : 'border-slate-200'}`}>
                  {formData.hasHypertension && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
              </button>

              <button 
                onClick={() => updateField('hasDiabetes', !formData.hasDiabetes)}
                className={`w-full p-6 rounded-[2rem] border-2 transition-all flex items-center justify-between group h-20 ${formData.hasDiabetes ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white'}`}
              >
                <div className="flex flex-col items-start">
                  <span className={`text-sm font-bold transition-colors ${formData.hasDiabetes ? 'text-primary-dark' : 'text-slate-600'}`}>Diabetes</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Glicemia</span>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${formData.hasDiabetes ? 'border-primary bg-primary scale-110' : 'border-slate-200'}`}>
                  {formData.hasDiabetes && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
              </button>

              {formData.hasDiabetes && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2 p-1"
                >
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Tipo de Diabetes</label>
                  <select 
                    value={formData.diabetesType}
                    onChange={(e) => updateField('diabetesType', e.target.value)}
                    className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 transition-all outline-none shadow-sm appearance-none font-medium"
                  >
                    <option value="">Selecionar...</option>
                    <option value="Tipo 1">Diabetes Tipo 1</option>
                    <option value="Tipo 2">Diabetes Tipo 2</option>
                    <option value="Gestacional">Gestacional</option>
                    <option value="Pré-diabetes">Pré-diabetes</option>
                  </select>
                </motion.div>
              )}
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 rounded-full shadow-sm mb-2">
                <Salad size={14} className="text-primary" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Estilo de Vida</span>
              </div>
              <h3 className="text-3xl font-sans italic text-slate-800">Sua Rotina</h3>
              <p className="text-sm text-slate-500 font-medium opacity-70">Pequenos passos para grandes mudanças.</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Atividade Física Regular?</label>
                <div className="grid grid-cols-2 gap-3">
                  {['Sim', 'Não'].map(opt => (
                    <button
                      key={opt}
                      onClick={() => updateField('practicesExercise', opt === 'Sim')}
                      className={`h-16 rounded-[1.5rem] border-2 font-bold transition-all ${formData.practicesExercise === (opt === 'Sim') ? 'border-primary bg-primary/5 text-primary-dark shadow-sm' : 'border-slate-50 text-slate-400 hover:border-slate-100'}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Qualidade do Sono</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Ruim', 'Regular', 'Boa'].map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => updateField('sleepQuality', lvl)}
                      className={`py-3 px-1 rounded-xl border-2 font-bold text-xs transition-all ${formData.sleepQuality === lvl ? 'border-primary bg-primary/5 text-primary-dark' : 'border-slate-50 text-slate-400'}`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Meta Diária de Água</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={formData.waterGoal}
                    onChange={(e) => updateField('waterGoal', parseInt(e.target.value))}
                    className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 outline-none font-medium pr-16"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-xs font-black text-slate-300 uppercase tracking-widest">ml</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-100 rounded-full shadow-sm mb-2">
                <Siren size={14} className="text-primary" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Proteção</span>
              </div>
              <h3 className="text-3xl font-sans italic text-slate-800">Emergência</h3>
              <p className="text-sm text-slate-500 font-medium opacity-70">Para sua segurança e paz de espírito.</p>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Contato de Confiança</label>
                <input 
                  type="text" 
                  value={formData.emergencyContactName}
                  onChange={(e) => updateField('emergencyContactName', e.target.value)}
                  placeholder="Nome do contato"
                  className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 outline-none font-medium shadow-sm transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Telefone Principal</label>
                <input 
                  type="text" 
                  value={formData.emergencyContactPhone}
                  onChange={(e) => updateField('emergencyContactPhone', e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 outline-none font-medium shadow-sm transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Tipo Sanguíneo</label>
                <select 
                  value={formData.bloodType}
                  onChange={(e) => updateField('bloodType', e.target.value)}
                  className="w-full p-5 bg-white border border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-primary/5 outline-none appearance-none font-medium shadow-sm transition-all text-slate-700"
                >
                  <option value="">Selecionar...</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full w-full bg-natural-bg flex flex-col relative overflow-hidden">
      <div className="p-8 shrink-0 relative z-20">
        <div className="flex justify-between items-center mb-3">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Registro</span>
            <span className="text-xs font-sans italic text-slate-700">Etapa {step} de {totalSteps}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white rounded-full shadow-sm border border-slate-50">
               <span className="text-[10px] font-black text-primary uppercase tabular-nums">{Math.round((step / totalSteps) * 100)}%</span>
            </div>
          </div>
        </div>
        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${(step / totalSteps) * 100}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-start px-8 overflow-y-auto custom-scrollbar pb-32 min-h-0 z-10">
        <AnimatePresence>
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full py-4"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className={`absolute bottom-0 left-0 right-0 p-8 pt-4 pb-12 bg-gradient-to-t from-natural-bg via-natural-bg/95 to-transparent flex z-50 transition-all ${step > 1 ? 'gap-4' : 'gap-0'}`}>
        {step > 1 && (
          <button
            onClick={handleBack}
            className="w-16 h-16 rounded-[1.5rem] bg-white border border-slate-100 text-slate-400 hover:text-primary hover:border-primary/20 transition-all active:scale-90 flex items-center justify-center shrink-0 shadow-sm"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <button
          onClick={handleNext}
          disabled={!isStepValid()}
          className={`flex-1 h-16 rounded-[1.5rem] shadow-xl transition-all flex items-center justify-center gap-3 group active:scale-95 ${
            isStepValid() 
              ? 'bg-primary hover:bg-primary-dark text-white shadow-primary/20' 
              : 'bg-slate-50 text-slate-300 shadow-none border border-slate-100 cursor-not-allowed'
          }`}
        >
          {step === totalSteps ? (
            <>
              <span className="uppercase text-[11px] font-black tracking-[0.2em]">Concluir</span>
              <Save size={18} className="shrink-0" />
            </>
          ) : (
            <>
              <span className="uppercase text-[11px] font-black tracking-[0.2em]">Avançar</span>
              <ChevronRight className="group-hover:translate-x-1 transition-transform shrink-0" size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
