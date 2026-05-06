import React from 'react';
import { Phone, AlertTriangle, Pill, Activity, Heart, ChevronLeft, Droplets, Stethoscope, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { EmergencyInfo, TabType } from '../types';

interface EmergencyViewProps {
  info: EmergencyInfo;
  onNavigate: (tab: TabType) => void;
}

export function EmergencyView({ info, onNavigate }: EmergencyViewProps) {
  return (
    <motion.div 
      className="p-5 pb-32 space-y-8 max-w-lg mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <button 
          onClick={() => onNavigate('home')} 
          className="w-10 h-10 bg-slate-50 rounded-xl text-slate-400 hover:text-red-600 active:scale-95 transition-all flex items-center justify-center border border-slate-200"
        >
          <ChevronLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-black text-red-600 tracking-tighter uppercase">Protocolo de <span className="text-slate-900 tracking-normal">Emergência</span></h1>
          <p className="data-accent mt-0.5">DADOS CRÍTICOS PARA SOCORRO IMEDIATO</p>
        </div>
      </header>

      <div className="space-y-6">
        {/* Contato de Emergência Principal */}
        <section className="bg-red-600 rounded-2xl p-6 text-white shadow-xl shadow-red-900/10 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700">
            <Phone size={120} />
          </div>
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/20 rounded-md">
                <AlertTriangle size={14} className="text-white" />
              </div>
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] opacity-80">CONTATO DE EMERGÊNCIA</span>
            </div>
            
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight uppercase leading-none">{info.contactName}</h2>
              <div className="w-12 h-1 bg-white/40 rounded-full" />
            </div>

            <button 
              onClick={() => window.open(`tel:${info.contactPhone}`)}
              className="flex items-center justify-center gap-3 bg-white text-red-600 h-14 rounded-xl font-black text-[11px] uppercase tracking-[0.2em] active:scale-95 transition-all w-full shadow-lg"
            >
              <Phone size={18} fill="currentColor" />
              <span>ACIONAR AGORA</span>
            </button>
          </div>
        </section>

        {/* Informações Médicas */}
        <div className="grid grid-cols-1 gap-4">
          <InfoSection 
            icon={<AlertCircle size={16} />} 
            title="ALERGIAS / REAÇÕES" 
            items={info.allergies} 
            color="amber"
          />
          <InfoSection 
            icon={<Stethoscope size={16} />} 
            title="PROTOCOLOS MEDICAMENTOSOS" 
            items={info.medications} 
            color="blue"
          />
          <InfoSection 
            icon={<Activity size={16} />} 
            title="DIAGNÓSTICOS / CONDIÇÕES" 
            items={info.diseases} 
            color="emerald"
          />
        </div>

        {/* Tipo Sanguíneo */}
        <div className="clinical-card flex items-center justify-between group overflow-hidden relative">
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center shrink-0 border border-red-100">
               <Droplets size={20} />
            </div>
            <div>
              <p className="data-accent text-slate-400 mb-1 leading-none uppercase">GRUPO SANGUÍNEO</p>
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tighter">DOADOR UNIVERSAL</h3>
            </div>
          </div>
          
          <div className="w-14 h-14 rounded-xl bg-red-600 text-white flex items-center justify-center text-xl font-black shadow-lg shadow-red-600/20 relative z-10">
            {info.bloodType}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

const InfoSection: React.FC<{ icon: React.ReactNode, title: string, items: string[], color: string }> = ({ icon, title, items, color }) => (
  <div className="clinical-card space-y-4">
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${
        color === 'amber' ? 'bg-amber-50 text-amber-500 border border-amber-100' : 
        color === 'blue' ? 'bg-blue-50 text-blue-500 border border-blue-100' : 
        'bg-emerald-50 text-emerald-500 border border-emerald-100'
      }`}>
        {icon}
      </div>
      <h3 className="data-accent text-slate-400 leading-none">{title}</h3>
    </div>
    <div className="flex flex-wrap gap-1.5">
      {items.map((item, idx) => (
        <span 
          key={idx} 
          className={`px-3 py-1.5 rounded-lg font-mono text-[9px] font-black uppercase tracking-tight border ${
            color === 'amber' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
            color === 'blue' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
            'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {item}
        </span>
      ))}
    </div>
  </div>
);
