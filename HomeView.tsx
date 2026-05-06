import React, { useState } from 'react';
import { motion } from 'motion/react';
import { subDays } from 'date-fns';
import { 
  Activity, 
  Droplets, 
  CheckCircle2, 
  Clock, 
  Phone, 
  AlertCircle, 
  Zap, 
  BarChart, 
  Pill, 
  Plus, 
  Check, 
  Scale, 
  Moon, 
  Dumbbell,
  ChevronRight,
  X,
  FileDown
} from 'lucide-react';
import { HealthRecord, DailyCheckIn, Medication, Hydration, TabType, HealthGoal, AppSettings, PatientData } from '../types';
import { PressureModal } from './PressureModal';
import { GlucoseModal } from './GlucoseModal';
import { WaterModal } from './WaterModal';
import { MedicationModal } from './MedicationModal';
import { WeightSleepModal } from './WeightSleepModal';

import { Logo } from './Logo';

interface HomeViewProps {
  records: HealthRecord[];
  checkIn: DailyCheckIn | null;
  medications: Medication[];
  hydration: Hydration;
  goals: HealthGoal[];
  settings: AppSettings;
  patientData: PatientData | null;
  onAddRecord: (record: any) => void;
  onAddWater: (amount: number) => void;
  onTakeMedication: (id: string, time: string) => void;
  onAddMedication: (med: Omit<Medication, 'id' | 'takenToday'>) => void;
  onDeleteMedication: (id: string) => void;
  onNavigate: (tab: TabType) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: "easeOut"
    }
  }
};

export const HomeView: React.FC<HomeViewProps> = ({ 
  records, 
  checkIn, 
  medications, 
  hydration, 
  goals,
  settings,
  patientData,
  onAddRecord, 
  onAddWater,
  onTakeMedication,
  onAddMedication,
  onDeleteMedication,
  onNavigate
}) => {
  const [isPressureOpen, setIsPressureOpen] = useState(false);
  const [isGlucoseOpen, setIsGlucoseOpen] = useState(false);
  const [isWaterOpen, setIsWaterOpen] = useState(false);
  const [isMedModalOpen, setIsMedModalOpen] = useState(false);
  const [isWeightOpen, setIsWeightOpen] = useState(false);
  const [isSleepOpen, setIsSleepOpen] = useState(false);

  const getAlerts = () => {
    const alerts = [];
    const thresholds = patientData?.thresholds || {
      systolicMax: 140,
      diastolicMax: 90,
      glucoseMax: 140,
      glucoseMin: 70
    };
    
    // Alerta de Pressão
    const pressureRecords = records.filter(r => r.type === 'pressure').slice(0, 3);
    if (pressureRecords.length > 0) {
      const latest = pressureRecords[0];
      
      // Alerta de Limite Excedido
      if (latest.systolic >= thresholds.systolicMax || latest.diastolic >= thresholds.diastolicMax) {
        alerts.push({
          id: 'p_crit',
          type: 'warning',
          title: 'Atenção com sua Pressão',
          message: `Sua pressão (${latest.systolic}/${latest.diastolic}) está um pouco alta hoje.`
        });
      }

      // Tendência
      if (pressureRecords.length >= 2) {
        const previous = pressureRecords[1];
        if (latest.systolic > previous.systolic + 15) {
          alerts.push({
            id: 'p_trend',
            type: 'warning',
            title: 'Sua pressão subiu',
            message: 'A pressão aumentou desde a última vez. Tente descansar um pouco.'
          });
        }
      }
    }

    // Alerta de Glicemia
    const glucoseRecords = records.filter(r => r.type === 'glucose').slice(0, 3);
    if (glucoseRecords.length > 0) {
      const latestVal = glucoseRecords[0].glucoseValue || 0;
      
      // Limites de Glicemia
      if (latestVal >= thresholds.glucoseMax) {
        alerts.push({
          id: 'g_high',
          type: 'warning',
          title: 'Açúcar um pouco alto',
          message: `O nível de açúcar (${latestVal}) está acima do recomendado para você.`
        });
      } else if (latestVal <= thresholds.glucoseMin) {
        alerts.push({
          id: 'g_low',
          type: 'warning',
          title: 'Açúcar muito baixo',
          message: `O nível de açúcar (${latestVal}) está baixo. É bom comer algo leve.`
        });
      }
    }

    // Alerta de Medicamentos
    const untakenMeds = medications.filter(m => m.takenToday.length === 0);
    if (untakenMeds.length > 0 && new Date().getHours() > 10) {
      alerts.push({
        id: 'a3',
        type: 'info',
        title: 'Lembrete de Remédio',
        message: `Vimos que você ainda não anotou que tomou o ${untakenMeds[0].name}.`
      });
    }

    // Alerta de Hidratação
    if (hydration.consumed < hydration.goal * 0.3 && new Date().getHours() > 14) {
      alerts.push({
        id: 'a4',
        type: 'info',
        title: 'Hora de beber água',
        message: 'Você bebeu pouca água hoje. Que tal um copo agora?'
      });
    }

    // Alerta de Check-in - Mais urgente
    if (!checkIn || checkIn.status !== 'completed') {
      alerts.push({
        id: 'a5',
        type: 'warning',
        title: 'Check-in Obrigatório Pendente',
        message: 'Sua saúde é nossa prioridade. Por favor, realize seu check-in diário para acompanharmos seu bem-estar.'
      });
    }

    // Alerta de Registros Irregulares
    if (patientData?.hasHypertension) {
      const lastPressureDate = records.find(r => r.type === 'pressure')?.date;
      if (!lastPressureDate || new Date(lastPressureDate) < subDays(new Date(), 2)) {
        alerts.push({
          id: 'a6',
          type: 'warning',
          title: 'Meça sua Pressão',
          message: 'Faz mais de 2 dias que você não mede sua pressão. É bom dar uma olhadinha.'
        });
      }
    }

    if (patientData?.hasDiabetes) {
      const lastGlucoseDate = records.find(r => r.type === 'glucose')?.date;
      if (!lastGlucoseDate || new Date(lastGlucoseDate) < subDays(new Date(), 2)) {
        alerts.push({
          id: 'a7',
          type: 'warning',
          title: 'Anote o Açúcar no Sangue',
          message: 'Não esqueça de ver como está o nível de açúcar para ficar tudo bem.'
        });
      }
    }

    return alerts;
  };

  const lastPressure = records.find(r => r.type === 'pressure');
  const lastGlucose = records.find(r => r.type === 'glucose');
  const lastWeight = records.find(r => r.type === 'weight');
  const lastSleep = records.find(r => r.type === 'sleep');

  const waterProgress = Math.min((hydration.consumed / hydration.goal) * 100, 100);

  const smartAlerts = getAlerts();

  const firstName = patientData?.name.split(' ')[0] || 'Usuário';

  if (settings.isSimpleMode) {
    return (
      <motion.div 
        className="p-5 pb-32 space-y-8 max-w-lg mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
      <header className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200">
        <div className="min-w-0">
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Olá, {firstName}</h1>
          <p className="data-accent mt-0.5">Tudo certo com sua saúde hoje</p>
        </div>
        <button 
          onClick={() => onNavigate('emergency')}
          className="w-12 h-12 shrink-0 rounded-xl bg-red-500 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(239,68,68,0.3)] active:scale-95 transition-transform"
        >
          <Phone size={20} />
        </button>
      </header>

      <div className="grid grid-cols-1 gap-3">
        <button 
          onClick={() => onNavigate('checkin')}
          className={`p-6 rounded-2xl flex items-center gap-5 text-left transition-all h-28 relative overflow-hidden group shadow-xl ${
            checkIn?.status === 'completed' 
              ? 'bg-slate-800 text-white' 
              : 'bg-primary border-4 border-primary-light shadow-primary/30'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
          <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 relative z-10 border backdrop-blur-sm ${
            checkIn?.status === 'completed' 
              ? 'bg-white/10 text-primary-light border-white/10' 
              : 'bg-white text-primary border-primary shadow-inner'
          }`}>
            <CheckCircle2 size={32} className={checkIn?.status !== 'completed' ? 'animate-pulse' : ''} />
          </div>
          <div className="min-w-0 flex-1 relative z-10">
            <span className={`text-base font-black block uppercase tracking-widest ${checkIn?.status === 'completed' ? 'text-white' : 'text-primary-deep'}`}>
              Check-in de Saúde
            </span>
            <p className={`text-xs mt-1 font-bold ${checkIn?.status === 'completed' ? 'text-white/50' : 'text-primary-deep/60'}`}>
              {checkIn?.status === 'completed' ? 'CONCLUÍDO HOJE' : 'CLIQUE PARA COMEÇAR'}
            </p>
          </div>
          <ChevronRight size={20} className={checkIn?.status === 'completed' ? 'text-white/20' : 'text-primary-deep/40'} />
        </button>

        {(patientData?.hasHypertension || !patientData) && (
          <button 
            onClick={() => setIsPressureOpen(true)}
            className="clinical-card flex items-center gap-5 text-left hover:border-primary/50 group h-28"
          >
            <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0 group-hover:text-primary transition-colors">
              <Activity size={24} />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-sm font-black text-slate-800 uppercase tracking-wider block">Medir Pressão</span>
              <span className="font-mono text-xs text-slate-400 mt-1 block">Última: {lastPressure ? `${lastPressure.systolic}/${lastPressure.diastolic}` : '--/--'}</span>
            </div>
            <ChevronRight className="text-slate-200" size={16} />
          </button>
        )}

        {(patientData?.hasDiabetes || !patientData) && (
          <button 
            onClick={() => setIsGlucoseOpen(true)}
            className="clinical-card flex items-center gap-5 text-left hover:border-accent/50 group h-28"
          >
            <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0 group-hover:text-accent transition-colors">
              <Droplets size={24} />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-sm font-black text-slate-800 uppercase tracking-wider block">Açúcar no Sangue</span>
              <span className="font-mono text-xs text-slate-400 mt-1 block">Última: {lastGlucose ? `${lastGlucose.glucoseValue}` : '--'}</span>
            </div>
            <ChevronRight className="text-slate-200" size={16} />
          </button>
        )}

        <button 
          onClick={() => setIsWaterOpen(true)}
          className="clinical-card flex items-center gap-5 text-left hover:border-sky-400/50 group h-28"
        >
          <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0 group-hover:text-sky-500 transition-colors">
            <Droplets size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-sm font-black text-slate-800 uppercase tracking-wider block">Hidratação</span>
            <span className="font-mono text-xs text-slate-400 mt-1 block">{hydration.consumed}ml / {hydration.goal}ml</span>
          </div>
          <ChevronRight className="text-slate-200" size={16} />
        </button>
      </div>


      <div className="clinical-card bg-slate-50 border-none px-0 py-0 overflow-hidden">
        <div className="flex items-center justify-between gap-2 p-5 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <Clock size={14} className="text-slate-500" />
            </div>
            <h2 className="data-accent text-slate-800">Seus Remédios</h2>
          </div>
          <button 
            onClick={() => setIsMedModalOpen(true)}
            className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary-dark rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all"
          >
            <Plus size={12} />
            <span>Adicionar</span>
          </button>
        </div>
        <div className="p-2 space-y-1">
          {medications.length > 0 ? (
            medications.map(med => (
              <div key={med.id} className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-100">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wide">{med.name}</span>
                  <span className="font-mono text-[9px] text-slate-400 mt-0.5">{med.times[0]} — {med.dose}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => onTakeMedication(med.id, med.times[0])}
                    className={`px-4 h-8 rounded-[4px] font-mono text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 ${med.takenToday.includes(med.times[0]) ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400 border border-slate-200'}`}
                  >
                    {med.takenToday.includes(med.times[0]) ? 'CONCLUÍDO' : 'PENDENTE'}
                  </button>
                  <button 
                    onClick={() => {
                      if(confirm(`Remover ${med.name}?`)) onDeleteMedication(med.id);
                    }}
                    className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-slate-400 p-4">
              <Pill size={24} className="mx-auto mb-2 opacity-20" />
              <p className="text-[10px] font-medium">Nenhum medicamento cadastrado ainda.</p>
            </div>
          )}
        </div>
      </div>

        <PressureModal isOpen={isPressureOpen} onClose={() => setIsPressureOpen(false)} onSave={onAddRecord} />
        <GlucoseModal isOpen={isGlucoseOpen} onClose={() => setIsGlucoseOpen(false)} onSave={onAddRecord} />
        <WaterModal isOpen={isWaterOpen} onClose={() => setIsWaterOpen(false)} onSave={onAddWater} currentConsumed={hydration.consumed} goal={hydration.goal} />
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="p-5 pb-32 space-y-8 max-w-lg mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <header className="flex justify-between items-center bg-primary-deep p-6 rounded-3xl shadow-xl shadow-primary-deep/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary-dark/20 rounded-full blur-3xl -ml-16 -mb-16" />
        <div className="flex items-center gap-4 relative z-10">
          <Logo className="w-24 h-24" />
          <div className="min-w-0">
            <h1 className="text-2xl font-black text-white tracking-tighter uppercase leading-tight">Fisio Saúde</h1>
            <p className="text-[9px] font-black text-primary-light/60 uppercase tracking-[0.2em] mt-0.5 italic">ACOMPANHAMENTO DIÁRIO • {firstName.toUpperCase()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 relative z-10">
          <button 
            onClick={() => onNavigate('emergency')}
            className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center border border-white/20 hover:bg-red-500 hover:border-red-500 transition-all active:scale-95 shadow-lg backdrop-blur-sm"
          >
            <Phone size={18} />
          </button>
          <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center text-primary-deep font-black text-xs border border-white/30 shadow-lg">
            {firstName.slice(0, 2).toUpperCase()}
          </div>
        </div>
      </header>

      {/* Banner Informativo */}
      <motion.div 
        variants={itemVariants} 
        onClick={() => onNavigate('evolution')}
        className="w-full bg-slate-100 rounded-3xl overflow-hidden relative group shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-all flex items-center justify-center"
      >
        <img 
          src="/assets/Banner - App Fisio.png" 
          alt="Seu Banner Personalizado"
          className="w-full h-auto object-contain block group-hover:scale-105 transition-transform duration-700"
          onError={(e) => {
            // Fallback case the image doesn't exist yet
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000";
          }}
        />
      </motion.div>

      {/* Daily Check-in - Moved to TOP and made more prominent */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-primary-dark" />
            <h2 className="data-accent text-primary-dark">Compromisso Diário</h2>
          </div>
          {checkIn?.status !== 'completed' && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
          )}
        </div>
        <div className={`clinical-card border-none p-6 shadow-xl relative group transition-all duration-500 ${
          checkIn?.status === 'completed' 
            ? 'bg-gradient-to-br from-primary-deep to-primary-dark text-white' 
            : 'bg-white border-2 border-primary ring-4 ring-primary/5 shadow-primary/20'
        }`}>
          <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
          
          <div className="flex items-center justify-between relative z-10">
            <div className="flex gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                checkIn?.status === 'completed' 
                  ? 'bg-white/20 text-white' 
                  : 'bg-primary text-white shadow-lg shadow-primary/30'
              }`}>
                {checkIn?.status === 'completed' ? <CheckCircle2 size={28} /> : checkIn?.status === 'skipped' ? <Clock size={28} /> : <Activity size={28} className="animate-pulse" />}
              </div>
              <div>
                <span className={`text-[10px] font-black uppercase tracking-widest block ${checkIn?.status === 'completed' ? 'text-primary-light/60' : 'text-primary-dark/60'}`}>
                  {checkIn?.status === 'skipped' ? 'Registro Adiado' : 'Check-in Obrigatório'}
                </span>
                <h3 className={`font-black text-xl leading-tight mt-0.5 ${checkIn?.status === 'completed' ? 'text-white' : 'text-slate-900'}`}>
                  {checkIn?.status === 'completed' ? 'Tudo em Ordem!' : checkIn?.status === 'skipped' ? 'Ainda Pendente' : 'Como você está agora?'}
                </h3>
                <p className={`text-[10px] font-medium mt-1 ${checkIn?.status === 'completed' ? 'text-white/60' : 'text-slate-500'}`}>
                  {checkIn?.status === 'completed' 
                    ? 'Seus dados foram sincronizados com sucesso.' 
                    : checkIn?.status === 'skipped'
                    ? 'Você optou por fazer depois, mas sua saúde não pode esperar.'
                    : 'Aguardando seu relato obrigatório de hoje.'}
                </p>
              </div>
            </div>
            
            <button 
              onClick={() => onNavigate('checkin')}
              className={`h-12 px-6 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 group/btn ${
                checkIn?.status === 'completed' 
                  ? 'bg-white/10 text-white border border-white/20 hover:bg-white/20' 
                  : 'bg-primary text-primary-deep hover:bg-primary-dark hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{checkIn?.status === 'completed' ? 'Revisar' : 'Fazer Agora'}</span>
                <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>

          <div className={`grid grid-cols-2 gap-8 pt-6 mt-6 border-t relative z-10 ${checkIn?.status === 'completed' ? 'border-white/10' : 'border-slate-100'}`}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-black uppercase tracking-widest ${checkIn?.status === 'completed' ? 'text-white/50' : 'text-slate-400'}`}>Hidratação</span>
                <span className={`text-[10px] font-black ${checkIn?.status === 'completed' ? 'text-primary-light' : 'text-primary-dark'}`}>{Math.round(waterProgress)}%</span>
              </div>
              <div className={`h-1.5 rounded-full overflow-hidden ${checkIn?.status === 'completed' ? 'bg-white/10' : 'bg-slate-100'}`}>
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${waterProgress}%` }}
                  className={`h-full shadow-[0_0_8px_rgba(255,255,255,0.5)] ${checkIn?.status === 'completed' ? 'bg-white' : 'bg-primary'}`} 
                />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-black uppercase tracking-widest ${checkIn?.status === 'completed' ? 'text-white/50' : 'text-slate-400'}`}>Medicação</span>
                <span className={`text-[10px] font-black ${checkIn?.status === 'completed' ? 'text-primary-light' : 'text-primary-dark'}`}>
                  {medications.reduce((acc, med) => acc + med.takenToday.length, 0)}/{medications.length * (medications[0]?.times.length || 1) || 3}
                </span>
              </div>
              <div className={`h-1.5 rounded-full overflow-hidden ${checkIn?.status === 'completed' ? 'bg-white/10' : 'bg-slate-100'}`}>
                <div className={`h-full w-2/3 ${checkIn?.status === 'completed' ? 'bg-primary-light' : 'bg-primary-dark'}`} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 4 Principais Ações */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => setIsPressureOpen(true)}
          className="clinical-card group flex flex-col items-center justify-center p-4 h-32 bg-white border-slate-100 hover:border-rose-200 transition-all text-center"
        >
          <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-110 transition-transform">
            <Activity size={20} />
          </div>
          <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Medir Pressão</span>
          <span className="font-mono text-[8px] text-slate-400 mt-1 uppercase">COMO ESTÁ SEU CORAÇÃO</span>
        </button>

        <button 
          onClick={() => setIsGlucoseOpen(true)}
          className="clinical-card group flex flex-col items-center justify-center p-4 h-32 bg-white border-slate-100 hover:border-sky-200 transition-all text-center"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-110 transition-transform">
            <Droplets size={20} />
          </div>
          <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Açúcar Diário</span>
          <span className="font-mono text-[8px] text-slate-400 mt-1 uppercase">VER NÍVEL DE GLICOSE</span>
        </button>

        <button 
          onClick={() => setIsWaterOpen(true)}
          className="clinical-card group flex flex-col items-center justify-center p-4 h-32 bg-white border-slate-100 hover:border-blue-200 transition-all text-center"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-110 transition-transform">
            <Droplets size={20} />
          </div>
          <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Beber Água</span>
          <span className="font-mono text-[8px] text-slate-400 mt-1 uppercase">COPOS HOJE: {hydration.consumed}ml</span>
        </button>

        <button 
          onClick={() => onNavigate('exercises')}
          className="clinical-card group flex flex-col items-center justify-center p-4 h-32 bg-white border-slate-100 hover:border-primary-200 transition-all text-center"
        >
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center mb-2 shadow-sm group-hover:scale-110 transition-transform">
            <Dumbbell size={20} />
          </div>
          <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Exercícios</span>
          <span className="font-mono text-[8px] text-slate-400 mt-1 uppercase">MOVIMENTE-SE HOJE</span>
        </button>
      </motion.div>


      {/* Dicas e Alertas */}
      {smartAlerts.length > 0 && (
        <motion.div variants={itemVariants} className="space-y-3">
          <div className="flex items-center gap-2 px-2">
            <Zap size={14} className="text-primary-dark" />
            <h2 className="data-accent text-primary-dark">Dicas Importantes</h2>
          </div>
          <div className="space-y-2">
            {smartAlerts.map(alert => (
              <div key={alert.id} className={`p-4 rounded-3xl border transition-all duration-300 shadow-sm ${alert.type === 'warning' ? 'bg-white border-rose-100 text-slate-900 border-l-4 border-l-rose-500' : 'bg-white border-primary-light text-slate-900 border-l-4 border-l-primary'}`}>
                <div className="flex gap-3 items-center">
                  <div className={`p-2 rounded-xl ${alert.type === 'warning' ? 'bg-rose-50' : 'bg-primary-light/30'}`}>
                    <AlertCircle size={18} className={alert.type === 'warning' ? 'text-rose-500' : 'text-primary-dark'} />
                  </div>
                  <div>
                    <h3 className="font-black text-[11px] uppercase tracking-wider">{alert.title}</h3>
                    <p className="text-[10px] opacity-70 mt-0.5 font-medium">{alert.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Medicamentos - Standard View */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-primary-dark" />
            <h2 className="data-accent text-primary-dark uppercase">Meus Remédios</h2>
          </div>
          <button 
            onClick={() => setIsMedModalOpen(true)}
            className="flex items-center gap-1.5 px-4 h-8 bg-primary text-primary-deep rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-primary-dark hover:text-white transition-all shadow-lg active:scale-95"
          >
            <Plus size={14} />
            <span>Novo</span>
          </button>
        </div>
        
        <div className="clinical-card border-none bg-slate-50 p-2 space-y-1">
          {medications.length > 0 ? (
            medications.map(med => (
              <div key={med.id} className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-100 group">
                <div className="flex gap-4 items-center">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${med.takenToday.includes(med.times[0]) ? 'bg-emerald-50 text-emerald-500' : 'bg-slate-50 text-slate-300'}`}>
                    <Pill size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-widest">{med.name}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-[9px] text-slate-400 font-bold uppercase">{med.times[0]}</span>
                      <div className="w-1 h-1 bg-slate-200 rounded-full" />
                      <span className="font-mono text-[9px] text-primary-dark font-black tracking-tight">{med.dose}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => onTakeMedication(med.id, med.times[0])}
                  className={`px-4 h-10 rounded-xl font-mono text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 ${
                    med.takenToday.includes(med.times[0]) 
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                      : 'bg-white text-slate-400 border border-slate-200 hover:border-primary/50'
                  }`}
                >
                  {med.takenToday.includes(med.times[0]) ? (
                    <div className="flex items-center gap-2">
                      <Check size={12} strokeWidth={4} />
                      <span>OK</span>
                    </div>
                  ) : 'TOMAR'}
                </button>
                <button 
                  onClick={() => {
                    if(confirm(`Remover ${med.name}?`)) onDeleteMedication(med.id);
                  }}
                  className="p-2 text-slate-200 hover:text-red-500 transition-colors ml-1"
                >
                  <X size={16} />
                </button>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
               <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-3">
                 <Pill size={20} className="opacity-20" />
               </div>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Nenhum remédio agendado</p>
               <button 
                onClick={() => setIsMedModalOpen(true)}
                className="mt-4 text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
               >
                 Adicionar o primeiro
               </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Como você está indo */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-2 px-2">
          <BarChart size={14} className="text-primary-dark" />
          <h2 className="data-accent text-primary-dark">Seu Resumo de Hoje</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {goals.map(goal => (
            <div key={goal.id} className="clinical-card flex flex-col justify-between p-5 min-h-[140px] group border-none bg-gradient-to-br from-white to-slate-50/50">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-xl transition-colors ${
                  goal.type === 'water' ? 'bg-sky-50 text-sky-500' : 
                  goal.type === 'exercise' ? 'bg-indigo-50 text-indigo-500' :
                  'bg-primary-light/30 text-primary-dark'
                }`}>
                   {goal.type === 'water' && <Droplets size={16} />}
                   {goal.type === 'pressure' && <Activity size={16} />}
                   {goal.type === 'glucose' && <Droplets size={16} />}
                   {goal.type === 'exercise' && <Dumbbell size={16} />}
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-black text-xl text-slate-900 tracking-tighter leading-none">{Math.round((goal.current / goal.target) * 100)}%</span>
                  <span className="text-[8px] font-black text-slate-300 uppercase mt-1">Status</span>
                </div>
              </div>
              <div className="mt-4">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{goal.title}</span>
                <div className="text-xl font-black text-slate-900 mt-1 flex items-baseline gap-1">
                  {goal.current} 
                  <span className="text-[10px] font-bold text-slate-300 uppercase">{goal.unit === 'vezes' ? 'vezes' : goal.unit}</span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-4">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(goal.current / goal.target) * 100}%` }}
                  className={`h-full rounded-full ${
                    goal.type === 'water' ? 'bg-sky-400' : 
                    goal.type === 'exercise' ? 'bg-indigo-400' :
                    'bg-primary'
                  }`}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Atalhos Rápidos Remanescentes */}
      <motion.div variants={itemVariants} className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h2 className="data-accent">Ações Extras</h2>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Seu Peso', icon: Scale, color: 'text-emerald-600', action: () => setIsWeightOpen(true) },
            { label: 'Sono', icon: Moon, color: 'text-purple-600', action: () => setIsSleepOpen(true) },
            { label: 'Comida', icon: Scale, color: 'text-orange-600', action: () => onNavigate('food') },
            { label: 'Vitals', icon: Activity, color: 'text-primary', action: () => onNavigate('records') },
          ].map((item, i) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.92 }}
              onClick={item.action}
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border border-slate-100 shadow-sm text-center active:bg-slate-50 transition-all font-mono"
            >
              <item.icon size={16} className={item.color} />
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{item.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      <PressureModal isOpen={isPressureOpen} onClose={() => setIsPressureOpen(false)} onSave={onAddRecord} />
      <GlucoseModal isOpen={isGlucoseOpen} onClose={() => setIsGlucoseOpen(false)} onSave={onAddRecord} />
      <WaterModal isOpen={isWaterOpen} onClose={() => setIsWaterOpen(false)} onSave={onAddWater} currentConsumed={hydration.consumed} goal={hydration.goal} />
      <MedicationModal isOpen={isMedModalOpen} onClose={() => setIsMedModalOpen(false)} onSave={onAddMedication} />
      <WeightSleepModal 
        isOpen={isWeightOpen || isSleepOpen} 
        onClose={() => { setIsWeightOpen(false); setIsSleepOpen(false); }} 
        onSave={onAddRecord}
        type={isWeightOpen ? 'weight' : 'sleep'}
      />
    </motion.div>
  );
};
