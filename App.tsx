import { useState, useEffect } from 'react';
import { subDays } from 'date-fns';
import { TabType, HealthRecord, DailyCheckIn, Medication, Hydration, EmergencyInfo, HealthGoal, AppSettings, PatientData } from './types';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { CheckInView } from './components/CheckInView';
import { RecordsView } from './components/RecordsView';
import { ExercisesView } from './components/ExercisesView';
import { EvolutionView } from './components/EvolutionView';
import { ProfileView } from './components/ProfileView';
import { EmergencyView } from './components/EmergencyView';
import { FoodSearchView } from './components/FoodSearchView';
import { WelcomeView } from './components/WelcomeView';
import { OnboardingView } from './components/OnboardingView';
import { RegistrationView } from './components/RegistrationView';
import { SplashScreen } from './components/SplashScreen';
import { AnimatePresence, motion } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { auth, loginWithGoogle, logout } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { firebaseService } from './services/firebaseService';
import { getLocalDateString } from './lib/utils';
import { notificationService } from './services/notificationService';

const initialRecords: HealthRecord[] = [
  { id: '1', type: 'pressure', systolic: 120, diastolic: 80, heartRate: 72, date: new Date().toISOString() },
  { id: '2', type: 'glucose', glucoseValue: 95, glucoseType: 'Jejum', date: new Date().toISOString() },
];

const initialMedications: Medication[] = [
  { id: 'm1', name: 'Losartana', dose: '50mg', frequency: '1x ao dia', times: ['08:00'], duration: 'Uso contínuo', takenToday: [] },
  { id: 'm2', name: 'Metformina', dose: '850mg', frequency: '2x ao dia', times: ['08:00', '20:00'], duration: 'Uso contínuo', takenToday: [] },
];

const initialGoals: HealthGoal[] = [
  { id: 'g1', title: 'Medir Pressão', target: 5, current: 3, unit: 'vezes', type: 'pressure' },
  { id: 'g2', title: 'Glicemia Diária', target: 7, current: 4, unit: 'dias', type: 'glucose' },
  { id: 'g3', title: 'Beber Água', target: 2000, current: 1200, unit: 'ml', type: 'water' },
  { id: 'g4', title: 'Exercícios', target: 3, current: 1, unit: 'vezes', type: 'exercise' },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isVisitor, setIsVisitor] = useState(() => {
    return localStorage.getItem('fisio_visitor') === 'true';
  });
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [records, setRecords] = useState<HealthRecord[]>(() => {
    const saved = localStorage.getItem('fisio_records');
    return saved ? JSON.parse(saved) : initialRecords;
  });
  const [dailyCheckIn, setDailyCheckIn] = useState<DailyCheckIn | null>(() => {
    const saved = localStorage.getItem('fisio_checkin');
    const today = getLocalDateString();
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.date === today) return parsed;
    }
    return null;
  });
  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem('fisio_meds');
    return saved ? JSON.parse(saved) : initialMedications;
  });
  const [hydration, setHydration] = useState<Hydration>(() => {
    const saved = localStorage.getItem('fisio_hydration');
    const today = getLocalDateString();
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.date === today) return parsed;
    }
    return { goal: 2000, consumed: 0, date: today };
  });
  const [emergencyInfo, setEmergencyInfo] = useState<EmergencyInfo | null>(null);
  const [goals, setGoals] = useState<HealthGoal[]>(initialGoals);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('fisio_settings');
    return saved ? JSON.parse(saved) : { isSimpleMode: false, registrationComplete: false, onboardingComplete: false };
  });
  const [patientData, setPatientData] = useState<PatientData | null>(() => {
    const saved = localStorage.getItem('fisio_patient_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.profilePicture && parsed.profilePicture.length > 500000) {
          console.warn("Profile picture too large from local storage, removing it.");
          parsed.profilePicture = undefined;
        }
        return parsed;
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [flow, setFlow] = useState<'welcome' | 'onboarding' | 'registration' | 'app'>(() => {
    const savedSettings = localStorage.getItem('fisio_settings');
    if (!savedSettings) return 'welcome';
    const parsed = JSON.parse(savedSettings);
    if (!parsed.onboardingComplete) return 'onboarding';
    if (!parsed.registrationComplete) return 'registration';
    return 'app';
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Service Worker Registration
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        console.log('SW Registered', reg);
      }).catch((err) => {
        console.error('SW Registration failed', err);
      });
    }
  }, []);

  // Reminder Logic
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentTime = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      
      medications.forEach(med => {
        if (med.times.includes(currentTime) && !med.takenToday.includes(currentTime)) {
          notificationService.show(`Hora do Medicamento: ${med.name}`, {
            body: `Está na hora de tomar sua dose de ${med.dose}.`,
            tag: `med-${med.id}-${currentTime}`
          });
        }
      });
    };

    // Check every minute
    const interval = setInterval(checkReminders, 60000);
    checkReminders(); // Initial check

    return () => clearInterval(interval);
  }, [medications]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthLoading(false);
      
      if (u) {
        // Load data from Firebase
        const profile = await firebaseService.getUserProfile(u.uid);
        if (profile) {
          const { isSimpleMode, registrationComplete, onboardingComplete, ...data } = profile;
          setPatientData(data as PatientData);
          setSettings({ isSimpleMode, registrationComplete, onboardingComplete });
          if (onboardingComplete && registrationComplete) {
            setFlow('app');
          } else if (onboardingComplete) {
            setFlow('registration');
          } else {
            setFlow('onboarding');
          }
        } else {
          // New user found, send to onboarding
          setFlow('onboarding');
        }
      } else {
        // User logged out
        const wasVisitor = localStorage.getItem('fisio_visitor') === 'true';
        if (!wasVisitor) {
          setFlow('welcome');
          setPatientData(null);
          setRecords(initialRecords);
          setMedications(initialMedications);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Sync state with Firebase when data changes
  useEffect(() => {
    if (user && patientData && !isVisitor) {
      firebaseService.saveUserProfile(user.uid, { ...patientData, ...settings });
    }
  }, [user, patientData, settings, isVisitor]);

  // Firebase Real-time listeners
  useEffect(() => {
    if (user) {
      const unsubRecords = firebaseService.listenRecords(user.uid, setRecords);
      const unsubMeds = firebaseService.listenMedications(user.uid, setMedications);
      const unsubGoals = firebaseService.listenGoals(user.uid, setGoals);
      
      const today = getLocalDateString();
      const unsubHydration = firebaseService.listenHydration(user.uid, today, (h) => {
        if (h) setHydration(h);
      });
      const unsubCheckIn = firebaseService.listenCheckIn(user.uid, today, setDailyCheckIn);

      return () => {
        unsubRecords();
        unsubMeds();
        unsubGoals();
        unsubHydration();
        unsubCheckIn();
      };
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('fisio_visitor', isVisitor ? 'true' : 'false');
    localStorage.setItem('fisio_settings', JSON.stringify(settings));
    if (isVisitor) {
      if (dailyCheckIn) localStorage.setItem('fisio_checkin', JSON.stringify(dailyCheckIn));
      localStorage.setItem('fisio_hydration', JSON.stringify(hydration));
      localStorage.setItem('fisio_records', JSON.stringify(records));
      localStorage.setItem('fisio_meds', JSON.stringify(medications));
    }
  }, [settings, isVisitor, dailyCheckIn, hydration, records, medications]);

  useEffect(() => {
    if (patientData) {
      localStorage.setItem('fisio_patient_data', JSON.stringify(patientData));
      // Update emergency info from patient data
      setEmergencyInfo({
        contactName: patientData.emergencyContactName,
        contactPhone: patientData.emergencyContactPhone,
        allergies: patientData.allergies,
        medications: patientData.medications,
        diseases: [
          patientData.hasHypertension ? 'Hipertensão' : '',
          patientData.hasDiabetes ? `Diabetes ${patientData.diabetesType}` : '',
          ...patientData.otherConditions
        ].filter(Boolean),
        bloodType: patientData.bloodType,
      });
      setHydration(prev => ({ ...prev, goal: patientData.waterGoal }));
    }
  }, [patientData]);

  const handleLogin = async () => {
    try {
      setIsVisitor(false);
      await loginWithGoogle();
      // Flow update will happen in Auth Observer
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      localStorage.removeItem('fisio_settings');
      localStorage.removeItem('fisio_patient_data');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleStartOnboarding = () => {
    setIsVisitor(true);
    setFlow('onboarding');
  };
  const handleCompleteOnboarding = () => {
    setSettings(prev => ({ ...prev, onboardingComplete: true }));
    setFlow('registration');
  };
  const handleCompleteRegistration = (data: PatientData) => {
    setPatientData(data);
    setSettings(prev => ({ ...prev, registrationComplete: true }));
    setFlow('app');
  };

  const handleAddRecord = (record: Omit<HealthRecord, 'id'>) => {
    const newRecord = {
      ...record,
      id: Math.random().toString(36).substr(2, 9)
    } as HealthRecord;
    
    if (user && !isVisitor) {
      firebaseService.addHealthRecord(user.uid, newRecord);
    } else {
      setRecords(prev => [newRecord, ...prev]);
    }
  };

  const handleSaveCheckIn = (checkIn: DailyCheckIn) => {
    if (user && !isVisitor) {
      firebaseService.saveCheckIn(user.uid, checkIn);
    }
    setDailyCheckIn(checkIn);
    setActiveTab('home');
  };

  const handleAddWater = (amount: number) => {
    const today = getLocalDateString();
    const newHydration = { ...hydration, consumed: hydration.consumed + amount, date: today };
    if (user && !isVisitor) {
      firebaseService.saveHydration(user.uid, newHydration);
    }
    setHydration(newHydration);
  };

  const handleTakeMedication = (id: string, time: string) => {
    const med = medications.find(m => m.id === id);
    if (!med) return;

    const isTaken = med.takenToday.includes(time);
    const updatedMed = {
      ...med,
      takenToday: isTaken 
        ? med.takenToday.filter(t => t !== time) 
        : [...med.takenToday, time]
    };

    if (user && !isVisitor) {
      firebaseService.upsertMedication(user.uid, updatedMed);
    } else {
      setMedications(prev => prev.map(m => m.id === id ? updatedMed : m));
    }
  };

  const handleAddMedication = (med: Omit<Medication, 'id' | 'takenToday'>) => {
    const newMed = {
      ...med,
      id: Math.random().toString(36).substr(2, 9),
      takenToday: []
    };
    
    if (user && !isVisitor) {
      firebaseService.upsertMedication(user.uid, newMed);
    } else {
      setMedications(prev => [...prev, newMed]);
    }
  };

  const handleDeleteMedication = (id: string) => {
    if (user && !isVisitor) {
      firebaseService.deleteMedication(user.uid, id);
    } else {
      setMedications(prev => prev.filter(m => m.id !== id));
    }
  };

  const renderView = () => {
    if (authLoading && !isVisitor && flow === 'welcome') return <div className="h-full flex items-center justify-center"><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
    if (flow === 'welcome') return <WelcomeView onStart={handleStartOnboarding} onLogin={handleLogin} />;
    if (flow === 'onboarding') return <OnboardingView onComplete={handleCompleteOnboarding} onSkip={handleCompleteOnboarding} />;
    if (flow === 'registration') return <RegistrationView onComplete={handleCompleteRegistration} />;

    switch (activeTab) {
      case 'home':
        return (
          <HomeView 
            records={records} 
            checkIn={dailyCheckIn} 
            medications={medications}
            hydration={hydration}
            goals={goals}
            settings={settings}
            patientData={patientData}
            onAddRecord={handleAddRecord} 
            onAddWater={handleAddWater}
            onTakeMedication={handleTakeMedication}
            onAddMedication={handleAddMedication}
            onDeleteMedication={handleDeleteMedication}
            onNavigate={setActiveTab}
          />
        );
      case 'checkin':
        return <CheckInView onSave={handleSaveCheckIn} />;
      case 'records':
        return <RecordsView records={records} patientData={patientData} />;
      case 'evolution':
        return <EvolutionView records={records} medications={medications} hydration={hydration} />;
      case 'exercises':
        return <ExercisesView />;
      case 'profile':
        return (
          <ProfileView 
            settings={settings} 
            onUpdateSettings={setSettings}
            emergencyInfo={emergencyInfo || { contactName: '', contactPhone: '', allergies: [], medications: [], diseases: [], bloodType: '' }}
            onUpdateEmergency={setEmergencyInfo}
            onNavigate={setActiveTab}
            patientData={patientData}
            onUpdatePatientData={setPatientData}
            onLogout={handleLogout}
          />
        );
      case 'emergency':
        return <EmergencyView info={emergencyInfo || { contactName: '', contactPhone: '', allergies: [], medications: [], diseases: [], bloodType: '' }} onNavigate={setActiveTab} />;
      case 'food':
        return <FoodSearchView onNavigate={setActiveTab} />;
      default:
        return (
          <HomeView 
            records={records} 
            checkIn={dailyCheckIn} 
            medications={medications}
            hydration={hydration}
            goals={goals}
            settings={settings}
            patientData={patientData}
            onAddRecord={handleAddRecord} 
            onAddWater={handleAddWater}
            onTakeMedication={handleTakeMedication}
            onAddMedication={handleAddMedication}
            onDeleteMedication={handleDeleteMedication}
            onNavigate={setActiveTab}
          />
        );
    }
  };

  return (
    <div className="w-full h-screen bg-white relative overflow-hidden flex flex-col">
      {!isOnline && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-0 left-0 right-0 z-[100] bg-rose-500 text-white py-1 px-4 flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-widest shadow-lg"
        >
          <WifiOff size={12} />
          <span>Modo Offline Ativado — Dados sendo salvos localmente</span>
        </motion.div>
      )}
      <AnimatePresence>
        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      </AnimatePresence>
      <main className="flex-1 relative min-h-0">
        <AnimatePresence>
          <motion.div
            key={flow === 'app' ? activeTab : flow}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute inset-0 overflow-y-auto custom-scrollbar bg-background"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>
      
      {flow === 'app' && <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />}
    </div>
  );
}
