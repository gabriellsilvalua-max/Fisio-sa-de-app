import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, BarChart, Bar, Cell
} from 'recharts';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Activity, 
  Droplets, 
  Scale, 
  CheckCircle2, 
  Pill, 
  Dumbbell,
  Info,
  TrendingUp
} from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  subDays,
  isWithinInterval,
  startOfDay
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { HealthRecord, Medication, Hydration } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface EvolutionViewProps {
  records: HealthRecord[];
  medications: Medication[];
  hydration: Hydration;
}

export const EvolutionView: React.FC<EvolutionViewProps> = ({ records, medications, hydration }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(new Date());

  // Mock data for charts (last 7 days)
  const last7DaysData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dayName = format(date, 'EEE', { locale: ptBR });
      
      // Try to find real records for this day
      const dayRecords = records.filter(r => isSameDay(new Date(r.date), date));
      const pressure = dayRecords.find(r => r.type === 'pressure');
      const glucose = dayRecords.find(r => r.type === 'glucose');

      return {
        name: dayName,
        fullDate: date,
        systolic: pressure?.systolic || Math.floor(Math.random() * (135 - 110) + 110),
        diastolic: pressure?.diastolic || Math.floor(Math.random() * (85 - 70) + 70),
        glucose: glucose?.glucoseValue || Math.floor(Math.random() * (110 - 85) + 85),
      };
    });
  }, [records]);

  // Stats calculations
  const stats = useMemo(() => {
    const pressureRecords = records.filter(r => r.type === 'pressure');
    const glucoseRecords = records.filter(r => r.type === 'glucose');

    const getAvg = (recs: HealthRecord[], field: keyof HealthRecord, days: number) => {
      const threshold = subDays(new Date(), days);
      const filtered = recs.filter(r => new Date(r.date) >= threshold);
      if (filtered.length === 0) return 0;
      const sum = filtered.reduce((acc, r) => acc + (Number(r[field]) || 0), 0);
      return Math.round(sum / filtered.length);
    };

    return {
      pressure7: { sys: getAvg(pressureRecords, 'systolic', 7), dia: getAvg(pressureRecords, 'diastolic', 7) },
      pressure15: { sys: getAvg(pressureRecords, 'systolic', 15), dia: getAvg(pressureRecords, 'diastolic', 15) },
      pressure30: { sys: getAvg(pressureRecords, 'systolic', 30), dia: getAvg(pressureRecords, 'diastolic', 30) },
      glucose7: getAvg(glucoseRecords, 'glucoseValue', 7),
      glucose15: getAvg(glucoseRecords, 'glucoseValue', 15),
      glucose30: getAvg(glucoseRecords, 'glucoseValue', 30),
    };
  }, [records]);

  // Calendar Logic
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getDayRecords = (day: Date) => {
    return records.filter(r => isSameDay(new Date(r.date), day));
  };

  const hasRecordType = (day: Date, type: HealthRecord['type']) => {
    return records.some(r => r.type === type && isSameDay(new Date(r.date), day));
  };

  // Mock indicators for meds and exercises on past days
  const hasActivity = (day: Date, type: 'med' | 'exercise' | 'checkin') => {
    // For demo purposes, show activity on most days
    const hash = day.getDate() + day.getMonth();
    if (type === 'med') return hash % 1 === 0; // Every day
    if (type === 'exercise') return hash % 2 === 0; // Every other day
    if (type === 'checkin') return hash % 3 !== 0; // Most days
    return false;
  };

  return (
    <div className="p-5 pb-32 space-y-8 max-w-lg mx-auto">
      <header className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Como você <span className="text-primary font-black">está indo</span></h1>
          <p className="data-accent mt-0.5">RESUMO DO SEU PROGRESSO</p>
        </div>
        <div className="bg-primary-dark w-10 h-10 rounded-xl flex items-center justify-center text-white border border-primary/20">
          <TrendingUp size={20} />
        </div>
      </header>

      {/* Banner Informativo (Gráficos) */}
      <div className="w-full h-40 bg-slate-100 rounded-3xl overflow-hidden relative shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-all">
        <img 
          src="/assets/Banner 3 - App Fisio.png" 
          alt="Banner Gráficos"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000";
          }}
        />
      </div>

      {/* Pressure Chart */}
      <section className="space-y-3">
        <div className="flex justify-between items-baseline px-1">
          <h2 className="data-accent">Sua Pressão (últimos 7 dias)</h2>
          <div className="flex gap-3 font-mono text-[8px] font-bold uppercase tracking-widest leading-none">
            <span className="flex items-center text-primary-dark gap-1"><div className="w-1.5 h-1.5 bg-primary-dark" /> ALTA</span>
            <span className="flex items-center text-primary gap-1"><div className="w-1.5 h-1.5 bg-primary" /> BAIXA</span>
          </div>
        </div>
        <div className="clinical-card p-4 h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={last7DaysData}>
              <defs>
                <linearGradient id="colorSys" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#289C8E" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#289C8E" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDia" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2FC4B2" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#2FC4B2" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600, fontFamily: 'JetBrains Mono' }} 
                dy={10}
              />
              <YAxis hide domain={['dataMin - 10', 'dataMax + 10']} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
              />
              <Area 
                type="stepAfter" 
                dataKey="systolic" 
                stroke="#289C8E" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#colorSys)" 
                animationDuration={1000}
              />
              <Area 
                type="stepAfter" 
                dataKey="diastolic" 
                stroke="#2FC4B2" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#colorDia)" 
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="clinical-card p-3 text-center">
            <p className="data-accent mb-1 opacity-50">Média</p>
            <p className="text-xs font-black text-slate-800 font-mono">{stats.pressure7.sys}/{stats.pressure7.dia}</p>
          </div>
          <div className="clinical-card p-3 text-center">
            <p className="data-accent mb-1 opacity-50">Pico</p>
            <p className="text-xs font-black text-primary-dark font-mono">{Math.max(...last7DaysData.map(d => d.systolic))}</p>
          </div>
          <div className="clinical-card p-3 text-center">
            <p className="data-accent mb-1 opacity-50">Base</p>
            <p className="text-xs font-black text-primary font-mono">{Math.min(...last7DaysData.map(d => d.diastolic))}</p>
          </div>
        </div>
      </section>

      {/* Glucose Chart */}
      <section className="space-y-3">
        <h2 className="data-accent px-1">Açúcar no Sangue (últimos 7 dias)</h2>
        <div className="clinical-card p-4 h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7DaysData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600, fontFamily: 'JetBrains Mono' }} 
                dy={10}
              />
              <YAxis hide domain={[0, 'dataMax + 20']} />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }}
              />
              <Bar dataKey="glucose" radius={[2, 2, 0, 0]} animationDuration={1000}>
                {last7DaysData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.glucose > 100 ? '#289C8E' : '#2FC4B2'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Health Calendar */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h2 className="data-accent">Calendário de Saúde</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="w-6 h-6 rounded bg-white border border-slate-200 flex items-center justify-center text-slate-400">
              <ChevronLeft size={12} />
            </button>
            <span className="font-mono text-[9px] font-bold text-slate-600 uppercase">
              {format(currentDate, 'MMM yyyy', { locale: ptBR })}
            </span>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="w-6 h-6 rounded bg-white border border-slate-200 flex items-center justify-center text-slate-400">
              <ChevronRight size={12} />
            </button>
          </div>
        </div>

        <div className="clinical-card">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, i) => (
              <div key={i} className="text-center font-mono text-[8px] font-bold text-slate-300 py-1">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              const isSelected = selectedDay && isSameDay(day, selectedDay);
              const isToday = isSameDay(day, new Date());
              const isCurrentMonth = isSameMonth(day, monthStart);
              const hasPressure = hasRecordType(day, 'pressure');
              const hasGlucose = hasRecordType(day, 'glucose');
              
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDay(day)}
                  className={`
                    relative aspect-square flex flex-col items-center justify-center rounded-lg transition-all
                    ${!isCurrentMonth ? 'opacity-10 pointer-events-none' : 'opacity-100'}
                    ${isSelected ? 'bg-primary-deep text-white z-10 shadow-lg shadow-primary-deep/20' : 'bg-slate-50 hover:bg-slate-100'}
                    ${isToday && !isSelected ? 'border border-primary' : ''}
                  `}
                >
                  <span className={`font-mono text-[9px] font-bold ${isSelected ? 'text-white' : 'text-slate-600'}`}>
                    {format(day, 'd')}
                  </span>
                  <div className="flex gap-[1px] mt-1">
                    {hasPressure && <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-primary-dark'}`} />}
                    {hasGlucose && <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-primary'}`} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <AnimatePresence>
          {selectedDay && (
            <motion.div
              key={selectedDay.toISOString()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="clinical-card space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-[10px] font-mono font-bold text-slate-800 uppercase tracking-widest">
                  {format(selectedDay, "dd / MM / yyyy", { locale: ptBR })}
                </h3>
              </div>
              
              <div className="space-y-3">
                {getDayRecords(selectedDay).length > 0 ? (
                  getDayRecords(selectedDay).map((record, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-1 rounded ${
                          record.type === 'pressure' ? 'text-primary-dark bg-primary/5' : 
                          record.type === 'glucose' ? 'text-primary bg-primary-light/20' : 
                          'text-slate-400 bg-slate-100'
                        }`}>
                          {record.type === 'pressure' && <Activity size={12} />}
                          {record.type === 'glucose' && <Droplets size={12} />}
                          {record.type === 'weight' && <Scale size={12} />}
                        </div>
                        <span className="font-mono text-[9px] font-bold text-slate-600 uppercase">
                          {record.type === 'pressure' ? 'PRESSÃO' : 
                           record.type === 'glucose' ? 'AÇÚCAR' : 
                           record.type === 'weight' ? 'SEU PESO' : 'SONO'}
                        </span>
                      </div>
                      <span className="font-mono font-black text-slate-900 text-[10px]">
                        {record.type === 'pressure' ? `${record.systolic}/${record.diastolic}` : 
                         record.type === 'glucose' ? `${record.glucoseValue}` : 
                         record.type === 'weight' ? `${record.weight}` : 'VALID'}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-slate-300 font-mono text-[8px] uppercase tracking-widest">
                    Sem dados registrados
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 gap-3">
        <div className="clinical-card space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <Droplets size={14} />
            <span className="data-accent">Água Bebida</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900">{hydration.consumed}</span>
            <span className="font-mono text-[9px] text-slate-300 uppercase">/ {hydration.goal}ml</span>
          </div>
        </div>

        <div className="clinical-card space-y-3">
          <div className="flex items-center gap-2 text-amber-500">
            <Pill size={14} />
            <span className="data-accent">Remédios do Dia</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900">
              {medications.reduce((acc, med) => acc + med.takenToday.length, 0)}
            </span>
            <span className="font-mono text-[9px] text-slate-300 uppercase">/ {medications.reduce((acc, med) => acc + med.times.length, 0)}</span>
          </div>
        </div>
      </section>
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center gap-2">
    <div className={`w-2 h-2 rounded-full bg-${color}`} />
    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">{label}</span>
  </div>
);

const ActivityBadge = ({ color, icon: Icon, label }: { color: string, icon: any, label: string }) => (
  <span className={`flex items-center gap-2 text-[10px] bg-${color}-50 text-${color}-600 px-3 py-1.5 rounded-full font-black tracking-widest uppercase italic border border-${color}-100/50`}>
    <Icon size={12} strokeWidth={2.5} /> <span>{label}</span>
  </span>
);
