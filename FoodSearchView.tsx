import React, { useState } from 'react';
import { Search, ChevronLeft, Info, Flame, Zap, Candy } from 'lucide-react';
import { motion } from 'motion/react';
import { FoodItem, TabType } from '../types';

const mockFoods: FoodItem[] = [
  { id: '1', name: 'Arroz Branco Cozido (100g)', calories: 130, carbs: 28, sugar: 0.1 },
  { id: '2', name: 'Feijão Preto Cozido (100g)', calories: 91, carbs: 15, sugar: 0.5 },
  { id: '3', name: 'Frango Grelhado (100g)', calories: 165, carbs: 0, sugar: 0 },
  { id: '4', name: 'Banana Prata (unidade)', calories: 89, carbs: 23, sugar: 12 },
  { id: '5', name: 'Pão Francês (unidade)', calories: 150, carbs: 29, sugar: 1.5 },
  { id: '6', name: 'Maçã (unidade)', calories: 52, carbs: 14, sugar: 10 },
  { id: '7', name: 'Ovo Cozido (unidade)', calories: 78, carbs: 0.6, sugar: 0.6 },
  { id: '8', name: 'Iogurte Natural (170g)', calories: 126, carbs: 9, sugar: 9 },
];

interface FoodSearchViewProps {
  onNavigate: (tab: TabType) => void;
}

export function FoodSearchView({ onNavigate }: FoodSearchViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredFoods = mockFoods.filter(food => 
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      className="p-5 pb-32 space-y-8 max-w-lg mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <button 
          onClick={() => onNavigate('home')} 
          className="w-10 h-10 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 active:scale-95 transition-all flex items-center justify-center border border-slate-200"
        >
          <ChevronLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase">Análise de <span className="text-primary tracking-normal">Nutrientes</span></h1>
          <p className="data-accent mt-0.5">COMPOSIÇÃO QUÍMICA DOS ALIMENTOS</p>
        </div>
      </header>

      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-300">
          <Search size={16} />
        </div>
        <input
          type="text"
          placeholder="PESQUISAR ITEM NA BASE..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full h-12 pl-12 pr-6 bg-white rounded-xl border border-slate-200 focus:border-slate-800 outline-none transition-all text-[10px] font-black tracking-widest uppercase text-slate-900 placeholder:text-slate-300"
        />
      </div>

      <div className="space-y-3">
        {filteredFoods.length === 0 ? (
          <div className="text-center py-20 clinical-card space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center mx-auto text-slate-200 border border-slate-100">
              <Search size={24} />
            </div>
            <div>
               <p className="text-[10px] font-black uppercase text-slate-800 tracking-widest">Nenhum Registro</p>
               <p className="data-accent mt-1 opacity-50">DADOS NÃO ENCONTRADOS PARA "{searchTerm.toUpperCase()}"</p>
            </div>
          </div>
        ) : (
          filteredFoods.map((food, i) => (
            <motion.div
              key={food.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03, ease: "easeOut", duration: 0.2 }}
              className="clinical-card group hover:border-slate-400 transition-all active:scale-[0.99]"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-slate-900 tracking-tight uppercase leading-tight group-hover:text-primary transition-colors">{food.name}</h3>
                  <div className="flex items-center gap-2 mt-2">
                     <span className="data-accent opacity-40">ITEM ID: {food.id.padStart(4, '0')} / REF 100G</span>
                  </div>
                </div>
                <div className="bg-primary-dark text-white font-mono text-[9px] font-black px-3 py-1 rounded-md tracking-tighter uppercase shrink-0">
                  {food.calories} KCAL
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4">
                <NutrientBox icon={Flame} color="orange" label="CALORIAS" value={`${food.calories}`} sub="UNID. KCAL" />
                <NutrientBox icon={Zap} color="blue" label="CARBO" value={`${food.carbs}G`} sub="GRAMAS" />
                <NutrientBox icon={Candy} color="purple" label="AÇÚCAR" value={`${food.sugar ?? 0}G`} sub="GRAMAS" />
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}

const NutrientBox = ({ icon: Icon, color, label, value, sub }: { icon: any, color: string, label: string, value: string, sub: string }) => (
  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex flex-col items-center">
    <Icon className={`w-3.5 h-3.5 mb-2 ${
      color === 'orange' ? 'text-orange-500' : 
      color === 'blue' ? 'text-blue-500' : 
      'text-purple-500'
    }`} />
    <span className="data-accent opacity-50 mb-1 leading-none">{label}</span>
    <span className="font-mono text-sm font-black text-slate-900 leading-none">{value}</span>
    <span className="font-mono text-[7px] text-slate-300 font-bold uppercase mt-1 leading-none">{sub}</span>
  </div>
);
