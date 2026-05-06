import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, Bell, Shield, LogOut, ChevronRight, Phone, User, Heart, Activity, Droplets, Info, AlertTriangle, Camera } from 'lucide-react';
import { AppSettings, EmergencyInfo, TabType, PatientData, HealthThresholds } from '../types';
import { notificationService } from '../services/notificationService';

interface ProfileViewProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  emergencyInfo: EmergencyInfo;
  onUpdateEmergency: (info: EmergencyInfo) => void;
  onNavigate: (tab: TabType) => void;
  patientData: PatientData | null;
  onUpdatePatientData: (data: PatientData) => void;
  onLogout: () => void;
}

type ProfileTab = 'health' | 'emergency' | 'settings';

export const ProfileView: React.FC<ProfileViewProps> = ({ 
  settings, 
  onUpdateSettings, 
  emergencyInfo, 
  onUpdateEmergency,
  onNavigate,
  patientData,
  onUpdatePatientData,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('health');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSimpleMode = () => {
    onUpdateSettings({ ...settings, isSimpleMode: !settings.isSimpleMode });
  };

  const handleEnableNotifications = async () => {
    const granted = await notificationService.requestPermission();
    if (granted) {
      alert('Notificações ativadas com sucesso!');
      notificationService.show('Fisio Saúde', { body: 'As notificações estão funcionando!' });
    } else {
      alert('Permissão de notificação negada. Por favor, ative nas configurações do seu navegador.');
    }
  };

  const updatePatientField = (field: keyof PatientData, value: any) => {
    if (patientData) {
      onUpdatePatientData({ ...patientData, [field]: value });
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 400;

          if (width > height) {
            if (width > maxDim) {
              height = Math.round(height * (maxDim / width));
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round(width * (maxDim / height));
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Compress using JPEG and 0.8 quality to keep size small
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
            updatePatientField('profilePicture', compressedBase64);
          }
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const updateThresholdField = (field: keyof HealthThresholds, value: number) => {
    if (patientData) {
      const thresholds = patientData.thresholds || {
        systolicMax: 140,
        diastolicMax: 90,
        glucoseMax: 140,
        glucoseMin: 70
      };
      onUpdatePatientData({
        ...patientData,
        thresholds: { ...thresholds, [field]: value }
      });
    }
  };

  if (!patientData) return null;

  const thresholds = patientData.thresholds || {
    systolicMax: 140,
    diastolicMax: 90,
    glucoseMax: 140,
    glucoseMin: 70
  };

  const initials = patientData.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const tabs = [
    { id: 'health', label: 'Saúde', icon: Activity },
    { id: 'emergency', label: 'SOS', icon: Shield },
    { id: 'settings', label: 'Ajustes', icon: Settings },
  ];

  return (
    <motion.div 
      className="p-5 pb-32 space-y-6 max-w-lg mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Banner Informativo (Perfil) */}
      <div className="w-full bg-slate-100 rounded-3xl overflow-hidden relative shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-all flex items-center justify-center">
        <img 
          src="/assets/Banner 4 - App Fisio.png" 
          alt="Banner Perfil"
          className="w-full h-auto object-contain block"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000";
          }}
        />
      </div>

      <header className="flex flex-col items-center bg-primary-deep p-6 rounded-3xl relative overflow-hidden shadow-xl shadow-primary-deep/20 text-white">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-2xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary-dark/20 rounded-full blur-2xl -ml-16 -mb-16" />
        
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImageUpload} 
          accept="image/*" 
          className="hidden" 
        />

        <div className="relative group mb-3 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
          <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full scale-125" />
          <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center text-2xl font-black text-primary-deep relative z-10 shadow-xl border-4 border-white/20 overflow-hidden">
             {patientData.profilePicture ? (
               <img src={patientData.profilePicture} alt="Profile" className="w-full h-full object-cover" />
             ) : (
               <span className="relative">{initials}</span>
             )}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-primary-light text-primary-dark p-1.5 rounded-full z-20 shadow-lg border-2 border-white">
            <Camera size={14} />
          </div>
        </div>
        
        <div className="min-w-0 w-full px-4 text-center relative z-10">
          <h1 className="text-xl font-black text-white tracking-tighter uppercase leading-tight">{patientData.name}</h1>
          <p className="text-[9px] font-black text-primary-light/60 uppercase tracking-[0.2em] mt-1 opacity-80">USUÁRIO ATIVO</p>
          
          <div className="flex items-center justify-center gap-2 mt-3">
             <span className="px-3 py-1 bg-white/10 rounded-full border border-white/10 text-[8px] font-black uppercase tracking-[0.1em] backdrop-blur-md">Fisio Saúde</span>
          </div>
        </div>
      </header>

      {/* Navegação por Abas */}
      <div className="flex p-1 bg-white border border-slate-100 rounded-2xl shadow-sm">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ProfileTab)}
              className={`flex-1 flex flex-col items-center justify-center py-3 rounded-xl transition-all relative ${isActive ? 'text-primary-deep' : 'text-slate-300 hover:text-slate-400'}`}
            >
              {isActive && (
                <motion.div 
                  layoutId="activeTabProfile"
                  className="absolute inset-0 bg-primary-light/20 rounded-xl"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon size={18} className={`relative z-10 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              <span className="text-[8px] font-black uppercase tracking-widest mt-1 relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {activeTab === 'health' && (
            <>
              {/* Dados Vitais */}
              <div className="space-y-3">
                <h2 className="data-accent px-1">Seu Corpo</h2>
                <div className="clinical-card space-y-6 text-slate-800">
                  <div className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary-light/30 flex items-center justify-center text-primary-dark border border-primary-light">
                        <Activity size={16} />
                      </div>
                      <span className="text-xs font-black text-slate-900 uppercase">Sua Altura</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={patientData.height} 
                        onChange={(e) => updatePatientField('height', parseInt(e.target.value))}
                        className="w-20 h-10 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs font-black text-slate-900 focus:border-primary outline-none transition-all" 
                      />
                      <span className="data-accent opacity-50">CM</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center gap-4 pt-5 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary-light/20 flex items-center justify-center text-primary-dark border border-primary-light/50">
                        <Droplets size={16} />
                      </div>
                      <span className="text-xs font-black text-slate-900 uppercase">Meta Hídrica</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={patientData.waterGoal} 
                        onChange={(e) => updatePatientField('waterGoal', parseInt(e.target.value))}
                        className="w-20 h-10 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs font-black text-slate-900 focus:border-primary outline-none transition-all" 
                      />
                      <span className="data-accent opacity-50">ML</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center gap-4 pt-5 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary-deep border border-primary/20">
                        <Heart size={16} />
                      </div>
                      <span className="text-xs font-black text-slate-900 uppercase">Peso Base</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={patientData.weight} 
                        onChange={(e) => updatePatientField('weight', parseFloat(e.target.value))}
                        className="w-20 h-10 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs font-black text-slate-900 focus:border-primary outline-none transition-all" 
                      />
                      <span className="data-accent opacity-50">KG</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cálculo de IMC */}
              {(() => {
                const heightMeters = patientData.height / 100;
                const bmi = patientData.weight / (heightMeters * heightMeters);
                let classification = '';
                let colorClass = '';

                if (bmi < 18.5) {
                  classification = 'Baixo Peso';
                  colorClass = 'text-primary-dark bg-primary-light border-primary-light';
                } else if (bmi < 25) {
                  classification = 'Peso Normal';
                  colorClass = 'text-white bg-primary-dark border-primary-dark shadow-sm';
                } else if (bmi < 30) {
                  classification = 'Sobrepeso';
                  colorClass = 'text-primary-deep bg-primary/20 border-primary/30';
                } else {
                  classification = 'Obesidade';
                  colorClass = 'text-white bg-primary-deep border-primary-deep shadow-sm';
                }

                return (
                  <div className="space-y-3">
                    <h2 className="data-accent px-1">Seu Peso e Saúde</h2>
                    <div className="clinical-card flex items-center justify-between gap-4 p-6 overflow-hidden relative">
                      <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12 text-primary-dark">
                        <Activity size={80} />
                      </div>
                      <div className="space-y-1 relative z-10">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Índice IMC (Peso)</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-black text-slate-900 tracking-tighter">{bmi.toFixed(1)}</span>
                          <span className="text-[10px] font-black text-slate-300 uppercase">kg/m²</span>
                        </div>
                      </div>
                      <div className={`px-4 py-2 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest relative z-10 ${colorClass}`}>
                        {classification}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Limites Personalizados */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="data-accent">Configurar meus alertas</h2>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-rose-50 rounded-full border border-rose-100">
                    <AlertTriangle size={10} className="text-rose-500" />
                    <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">Atenção</span>
                  </div>
                </div>
                <div className="clinical-card space-y-5">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Pressão Alta Máxima</label>
                         <input 
                            type="number" 
                            value={thresholds.systolicMax}
                            onChange={(e) => updateThresholdField('systolicMax', parseInt(e.target.value))}
                            className="w-full h-10 bg-slate-50 border border-slate-100 rounded-lg text-center text-xs font-black text-slate-900 focus:border-rose-400 outline-none transition-all"
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Pressão Baixa Máxima</label>
                         <input 
                            type="number" 
                            value={thresholds.diastolicMax}
                            onChange={(e) => updateThresholdField('diastolicMax', parseInt(e.target.value))}
                            className="w-full h-10 bg-slate-50 border border-slate-100 rounded-lg text-center text-xs font-black text-slate-900 focus:border-rose-400 outline-none transition-all"
                         />
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                      <div className="space-y-2">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Açúcar Máximo (mg/dL)</label>
                         <input 
                            type="number" 
                            value={thresholds.glucoseMax}
                            onChange={(e) => updateThresholdField('glucoseMax', parseInt(e.target.value))}
                            className="w-full h-10 bg-slate-50 border border-slate-100 rounded-lg text-center text-xs font-black text-slate-900 focus:border-rose-400 outline-none transition-all"
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Açúcar Mínimo (mg/dL)</label>
                         <input 
                            type="number" 
                            value={thresholds.glucoseMin}
                            onChange={(e) => updateThresholdField('glucoseMin', parseInt(e.target.value))}
                            className="w-full h-10 bg-slate-50 border border-slate-100 rounded-lg text-center text-xs font-black text-slate-900 focus:border-rose-400 outline-none transition-all"
                         />
                      </div>
                   </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'emergency' && (
            <>
              <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <h2 className="data-accent">Contatos de SOS</h2>
                  <button 
                    onClick={() => onNavigate('emergency')}
                    className="text-[9px] font-black text-primary-dark bg-primary-light/30 px-3 py-1 rounded-full uppercase tracking-widest border border-primary-light"
                  >
                    Ativar Digital
                  </button>
                </div>
                <div className="clinical-card space-y-6">
                  <div className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center shrink-0 border border-rose-100">
                        <Phone size={18} />
                      </div>
                      <span className="text-xs font-black text-slate-900 uppercase">Telefone Responsável</span>
                    </div>
                    <input 
                      type="text" 
                      value={patientData.emergencyContactPhone} 
                      onChange={(e) => updatePatientField('emergencyContactPhone', e.target.value)}
                      className="w-36 h-10 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs font-black text-slate-900 focus:border-rose-400 outline-none transition-all" 
                    />
                  </div>
                  <div className="flex justify-between items-center gap-4 pt-5 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center shrink-0 border border-rose-100">
                        <Droplets size={18} />
                      </div>
                      <span className="text-xs font-black text-slate-900 uppercase">Tipo Sanguíneo</span>
                    </div>
                    <select 
                      value={patientData.bloodType}
                      onChange={(e) => updatePatientField('bloodType', e.target.value)}
                      className="w-20 h-10 bg-slate-50 border border-slate-200 rounded-lg text-center text-xs font-black text-slate-900 focus:border-rose-400 outline-none transition-all cursor-pointer px-2"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="clinical-card bg-primary-deep text-white p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/10 rounded-xl">
                    <Info size={24} className="text-primary-light" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-black uppercase tracking-tighter text-sm">Ajuda em Emergência</h3>
                    <p className="text-[10px] text-white/50 leading-relaxed font-bold uppercase tracking-widest">Suas informações podem salvar vidas em caso de emergência.</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'settings' && (
            <>
              {/* Modo Acessibilidade */}
              <div className="space-y-3">
                <h2 className="data-accent px-1">Interface</h2>
                <div className="clinical-card flex items-center justify-between gap-6 px-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/5 text-primary rounded-xl flex items-center justify-center shrink-0 border border-primary/10">
                      <User size={20} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-xs uppercase tracking-tight">Modo Simples</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Foco em Legibilidade</p>
                    </div>
                  </div>
                  <button 
                    onClick={toggleSimpleMode}
                    className={`w-14 h-7 rounded-full transition-all relative shrink-0 overflow-hidden ${settings.isSimpleMode ? 'bg-primary-dark' : 'bg-slate-100 border border-slate-200'}`}
                  >
                    <motion.div 
                      animate={{ x: settings.isSimpleMode ? 28 : 4 }}
                      className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md z-10"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="data-accent px-1">Segurança e App</h2>
                <div className="clinical-card overflow-hidden divide-y divide-slate-50 p-0">
                  <button 
                    onClick={handleEnableNotifications}
                    className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 text-slate-300 rounded-xl flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-all border border-transparent group-hover:border-primary/20">
                        <Bell size={18} />
                      </div>
                      <span className="text-xs font-black text-slate-900 uppercase tracking-tight">Ativar Notificações</span>
                    </div>
                    <ChevronRight size={18} className="text-slate-200 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </button>
                  {[
                    { label: 'Privacidade e Segurança', icon: Shield },
                    { label: 'Sobre o Vitatech', icon: Settings },
                  ].map((item, i) => (
                    <button key={i} className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-50 text-slate-300 rounded-xl flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-all border border-transparent group-hover:border-primary/20">
                          <item.icon size={18} />
                        </div>
                        <span className="text-xs font-black text-slate-900 uppercase tracking-tight">{item.label}</span>
                      </div>
                      <ChevronRight size={18} className="text-slate-200 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="pt-4 space-y-4">
        <button 
          onClick={onLogout}
          className="w-full h-14 clinical-card flex items-center justify-center gap-3 text-red-600 font-black uppercase tracking-widest text-[10px] hover:bg-red-50 transition-colors border-red-100"
        >
          <LogOut size={18} />
          <span>Sair do Aplicativo</span>
        </button>

        <div className="text-center pb-8 border-t border-slate-50 pt-6">
          <p className="text-[10px] text-slate-200 font-black uppercase tracking-[0.3em]">Fisio Saúde • v2.4.2</p>
        </div>
      </div>
    </motion.div>
  );
};
