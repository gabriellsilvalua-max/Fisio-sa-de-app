import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Clock, 
  BarChart, 
  Search, 
  Heart, 
  Bookmark, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';
import { Exercise, ExerciseCategory } from '../types';
import { initialExercises } from '../data/exercises';
import { ExerciseDetails } from './ExerciseDetails';

export const ExercisesView: React.FC = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'todos' | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'saved'>('all');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  useEffect(() => {
    const savedExercises = localStorage.getItem('exercises_library');
    if (savedExercises) {
      setExercises(JSON.parse(savedExercises));
    } else {
      setExercises(initialExercises);
      localStorage.setItem('exercises_library', JSON.stringify(initialExercises));
    }
  }, []);

  const saveToStorage = (updatedExercises: Exercise[]) => {
    setExercises(updatedExercises);
    localStorage.setItem('exercises_library', JSON.stringify(updatedExercises));
  };

  const handleToggleFavorite = (id: string) => {
    const updated = exercises.map(ex => ex.id === id ? { ...ex, isFavorite: !ex.isFavorite } : ex);
    saveToStorage(updated);
    if (selectedExercise?.id === id) setSelectedExercise({ ...selectedExercise, isFavorite: !selectedExercise.isFavorite });
  };

  const handleToggleSave = (id: string) => {
    const updated = exercises.map(ex => ex.id === id ? { ...ex, isSaved: !ex.isSaved } : ex);
    saveToStorage(updated);
    if (selectedExercise?.id === id) setSelectedExercise({ ...selectedExercise, isSaved: !selectedExercise.isSaved });
  };

  const handleToggleComplete = (id: string) => {
    const updated = exercises.map(ex => ex.id === id ? { ...ex, isCompleted: !ex.isCompleted } : ex);
    saveToStorage(updated);
    if (selectedExercise?.id === id) setSelectedExercise({ ...selectedExercise, isCompleted: !selectedExercise.isCompleted });
  };

  const banners = [
    {
      id: 'alongamento',
      title: 'Alongamento',
      category: 'alongar' as ExerciseCategory,
      img: '/assets/Banner alongamento.png',
      description: 'Sessões focadas em flexibilidade e relaxamento muscular, essenciais para reduzir a rigidez diária e melhorar a amplitude de movimento.',
      accent: 'bg-emerald-500'
    },
    {
      id: 'aquecimento',
      title: 'Aquecimento',
      category: 'mobilidade' as ExerciseCategory,
      img: '/assets/Banner aquecimento.png',
      description: 'Exercícios preparatórios que aumentam a circulação e preparam suas articulações para qualquer atividade física com segurança.',
      accent: 'bg-amber-500'
    },
    {
      id: 'exercicios',
      title: 'Exercícios',
      category: 'se mexer' as ExerciseCategory,
      img: '/assets/Banner exercícios.png',
      description: 'Atividades de fortalecimento e condicionamento para manter seu corpo ativo, forte e com a saúde metabólica em dia.',
      accent: 'bg-primary'
    }
  ];

  const filteredExercises = exercises.filter(ex => {
    const matchesSearch = ex.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         ex.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || selectedCategory === 'todos' || ex.category === selectedCategory;
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'favorites' && ex.isFavorite) || 
                      (activeTab === 'saved' && ex.isSaved);
    
    return matchesSearch && matchesCategory && matchesTab;
  });

  return (
    <motion.div 
      className="p-5 pb-32 space-y-8 max-w-lg mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-4">
          {selectedCategory && (
            <button 
              onClick={() => setSelectedCategory(null)}
              className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase font-sans">
              Meus <span className="text-primary tracking-normal">Exercícios</span>
            </h1>
            <p className="data-accent mt-0.5">ATIVIDADES PARA SEU BEM-ESTAR</p>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {!selectedCategory ? (
          <motion.div 
            key="banners"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {banners.map((banner, i) => (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group cursor-pointer active:scale-[0.98] transition-all"
                onClick={() => setSelectedCategory(banner.category)}
              >
                <div className="relative h-44 rounded-3xl overflow-hidden shadow-lg border border-slate-100">
                  <img 
                    src={banner.img} 
                    alt={banner.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=1000`;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6">
                    <div className={`w-8 h-1 mb-3 rounded-full ${banner.accent}`} />
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter">{banner.title}</h2>
                    <p className="text-[10px] text-white/70 font-medium line-clamp-2 mt-1 pr-12">
                      {banner.description}
                    </p>
                  </div>
                  <div className="absolute bottom-5 right-6 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 group-hover:bg-white group-hover:text-primary transition-all">
                    <ChevronRight size={20} />
                  </div>
                </div>
              </motion.div>
            ))}

            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 italic text-[10px] text-slate-400 text-center font-medium">
              "O movimento é o remédio para quase todas as dores. Escolha seu foco hoje."
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="list"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Search and Filters */}
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-300">
                  <Search size={16} />
                </div>
                <input 
                  type="text" 
                  placeholder="PROCURAR..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-6 h-12 bg-white border border-slate-200 rounded-xl focus:border-primary outline-none transition-all text-[10px] font-black tracking-widest uppercase text-slate-900 placeholder:text-slate-300"
                />
              </div>

              <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
                {['all', 'favorites', 'saved'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-4 h-8 rounded-lg text-[8px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === tab ? 'bg-primary-dark text-white shadow-sm' : 'bg-white text-slate-400 border border-slate-200 hover:border-slate-300'}`}
                  >
                    {tab === 'all' ? 'VER TODOS' : tab === 'favorites' ? 'FAVORITOS' : 'SALVOS'}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Category Description */}
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
              <span className="text-[8px] font-black uppercase text-primary tracking-widest block mb-1">Dica do Fisioterapeuta</span>
              <p className="text-[10px] font-medium text-slate-600 italic">
                {banners.find(b => b.category === selectedCategory)?.description}
              </p>
            </div>

            {/* Exercise List */}
            <div className="grid grid-cols-1 gap-3">
              {filteredExercises.length > 0 ? (
                filteredExercises.map((ex, i) => (
                  <motion.div
                    key={ex.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03, ease: "easeOut", duration: 0.2 }}
                    className="clinical-card group cursor-pointer active:scale-[0.99] transition-all p-3"
                    onClick={() => setSelectedExercise(ex)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-100 bg-slate-50">
                        <img 
                          src={ex.thumbnail} 
                          alt={ex.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        {ex.isCompleted && (
                          <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-[1px] flex items-center justify-center">
                            <div className="bg-white p-1.5 rounded-md shadow-sm border border-emerald-100">
                              <CheckCircle2 size={12} className="text-emerald-500" />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-sans font-black text-xs text-slate-900 leading-tight tracking-tight uppercase line-clamp-2 mb-2">
                          {ex.title}
                        </h3>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <BarChart size={10} className="text-slate-300" />
                            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-tighter">{ex.level}</span>
                          </div>
                          <div className="w-1 h-1 bg-slate-200 rounded-full" />
                          <div className="flex items-center gap-1">
                            <Clock size={10} className="text-slate-300" />
                            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-tighter">{ex.duration}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-1 pr-1">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 group-hover:text-primary group-hover:border-primary/20 transition-all">
                          <ChevronRight size={14} />
                        </div>
                        {ex.isFavorite && <Heart size={10} className="text-rose-500" fill="currentColor" />}
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-20 px-6 clinical-card space-y-4">
                  <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center mx-auto text-slate-200">
                    <Search size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Protocolo Inexistente</p>
                    <p className="data-accent mt-2">Refine os parâmetros de busca ou volte para ver outras categorias.</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {selectedExercise && (
          <ExerciseDetails 
            exercise={selectedExercise}
            onClose={() => setSelectedExercise(null)}
            onToggleFavorite={handleToggleFavorite}
            onToggleSave={handleToggleSave}
            onToggleComplete={handleToggleComplete}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
