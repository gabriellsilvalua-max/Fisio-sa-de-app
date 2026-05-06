import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Droplets, Info, FileDown, Calendar } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { HealthRecord, PatientData } from '../types';

interface RecordsViewProps {
  records: HealthRecord[];
  patientData: PatientData | null;
}

export const RecordsView: React.FC<RecordsViewProps> = ({ records, patientData }) => {
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });

  const filteredRecords = records.filter(record => {
    if (!dateRange.start && !dateRange.end) return true;
    const recordDate = new Date(record.date).getTime();
    const start = dateRange.start ? new Date(dateRange.start).getTime() : 0;
    const end = dateRange.end ? new Date(dateRange.end).getTime() + 86399999 : Infinity; // Include full end day
    return recordDate >= start && recordDate <= end;
  });

  const exportToPDF = () => {
    const doc = new jsPDF() as any;
    const now = new Date();
    const dateStr = now.toLocaleDateString();
    
    // Configurações do documento
    doc.setProperties({
      title: 'Relatório Fisio Saúde',
      author: 'Fisio Saúde App'
    });

    const generateDocument = (hasImage = false, imgElement?: HTMLImageElement) => {
      try {
        // Background do header
        doc.setFillColor(31, 41, 55); // Slate 800
        doc.rect(0, 0, 210, 60, 'F');
        
        if (hasImage && imgElement) {
          doc.addImage(imgElement, 'PNG', 10, 5, 50, 50);
        } else {
          // Desenho de uma cruz simples (Logo) fallback
          doc.setFillColor(47, 196, 178); // Primary color
          // Linha vertical da cruz
          doc.rect(20, 15, 6, 20, 'F');
          // Linha horizontal da cruz
          doc.rect(13, 22, 20, 6, 'F');
        }
        
        // Texto "Fisio Saúde"
        doc.setTextColor(47, 196, 178); // Primary color
        doc.setFont("helvetica", "bold");
        doc.setFontSize(30);
        doc.text('Fisio', 65, 32);
        
        doc.setTextColor(255, 255, 255); // Branco
        doc.text('Saúde', 95, 32);
        
        // Subtítulo e data
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(170, 170, 170);
        doc.text('Relatório Oficial de Acompanhamento', 65, 42);
        
        doc.setTextColor(200, 200, 200);
        doc.text(`Gerado em: ${dateStr}`, 196, 30, { align: 'right' });
        doc.text(`Horário: ${now.toLocaleTimeString()}`, 196, 36, { align: 'right' });
        
        // Seção: Dados do Paciente
        let startY = 75;
        doc.setFontSize(14);
        doc.setTextColor(31, 41, 55);
        doc.setFont("helvetica", "bold");
        doc.text('Dados do Paciente', 14, startY);
        
        doc.setDrawColor(47, 196, 178);
        doc.setLineWidth(0.5);
        doc.line(14, startY + 2, 60, startY + 2);
        
        startY += 8;
        
        // Caixa de dados do paciente
        doc.setFillColor(249, 250, 251); // Slate 50
        doc.setDrawColor(226, 232, 240); // Slate 200
        doc.roundedRect(14, startY, 182, 32, 3, 3, 'FD');
        
        doc.setFontSize(11);
        doc.setTextColor(100, 116, 139); // Slate 500
        doc.setFont("helvetica", "normal");
        
        doc.text('Nome:', 20, startY + 10);
        doc.setTextColor(31, 41, 55);
        doc.setFont("helvetica", "bold");
        doc.text(`${patientData?.name || 'Não informado'}`, 35, startY + 10);
        
        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.text('Idade:', 20, startY + 18);
        doc.setTextColor(31, 41, 55);
        doc.setFont("helvetica", "bold");
        doc.text(`${patientData?.age || '--'} anos`, 35, startY + 18);
        
        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.text('Sexo:', 75, startY + 18);
        doc.setTextColor(31, 41, 55);
        doc.setFont("helvetica", "bold");
        doc.text(`${patientData?.gender || '--'}`, 88, startY + 18);
        
        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.text('Condições:', 20, startY + 26);
        
        const conditions = [];
        if (patientData?.hasHypertension) conditions.push('Hipertensão');
        if (patientData?.hasDiabetes) conditions.push(`Diabetes ${patientData.diabetesType || ''}`);
        
        doc.setTextColor(31, 41, 55);
        doc.setFont("helvetica", "bold");
        doc.text(conditions.length > 0 ? conditions.join(', ') : 'Nenhuma relatada', 43, startY + 26);
        
        startY += 45;
        
        // Seção: Período Filtrado (se houver)
        if (dateRange.start || dateRange.end) {
          doc.setFontSize(11);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(100, 116, 139);
          const periodText = `Filtro aplicado: ${dateRange.start ? new Date(dateRange.start).toLocaleDateString() : 'A partir do Início'} até ${dateRange.end ? new Date(dateRange.end).toLocaleDateString() : 'Hoje'}`;
          doc.text(periodText, 14, startY);
          startY += 10;
        }
        
        // Seção: Histórico
        doc.setFontSize(14);
        doc.setTextColor(31, 41, 55);
        doc.setFont("helvetica", "bold");
        doc.text('Histórico de Medições', 14, startY);
        
        doc.setDrawColor(47, 196, 178);
        doc.setLineWidth(0.5);
        doc.line(14, startY + 2, 65, startY + 2);
        
        startY += 8;
    
        const tableData = filteredRecords.map(record => [
          new Date(record.date).toLocaleDateString(),
          new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          record.type === 'pressure' ? 'Pressão Arterial' : 'Glicemia',
          record.type === 'pressure' 
            ? `${record.systolic}/${record.diastolic} mmHg` 
            : `${record.glucoseValue} mg/dL (${record.glucoseType})`,
          record.heartRate ? `${record.heartRate} BPM` : '--',
          record.symptoms?.join(', ') || '--'
        ]);
    
        autoTable(doc, {
          startY: startY,
          head: [['Data', 'Hora', 'Tipo', 'Valor', 'Freq. Card.', 'Sintomas']],
          body: tableData,
          theme: 'grid',
          headStyles: { 
            fillColor: [47, 196, 178], // Primary color
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            halign: 'center'
          },
          bodyStyles: {
            textColor: [31, 41, 55],
            fontSize: 9
          },
          alternateRowStyles: { 
            fillColor: [241, 247, 249]
          },
          columnStyles: {
            0: { halign: 'center', cellWidth: 22 },
            1: { halign: 'center', cellWidth: 16 },
            2: { cellWidth: 32 },
            3: { halign: 'center', cellWidth: 36 },
            4: { halign: 'center', cellWidth: 24 },
            5: { cellWidth: 'auto' }
          },
          didDrawPage: (data) => {
            // Footer with page numbers and subtle branding
            const pageSize = doc.internal.pageSize;
            const pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight();
            
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.setFont("helvetica", "normal");
            doc.text(`Página ${data.pageNumber}`, pageSize.width - 20, pageHeight - 10, { align: 'right' });
            doc.text(`Documento gerado por Fisio Saúde App`, 14, pageHeight - 10);
          }
        });
    
        const filename = `FisioSaude-${dateRange.start || 'inicio'}-a-${dateRange.end || 'fim'}.pdf`;
        doc.save(filename);
      } catch (error) {
        console.error("Erro ao gerar PDF", error);
        alert("Ocorreu um erro ao gerar o PDF. Tente novamente.");
      }
    };

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = '/assets/Logo app fiso.png';
    img.onload = () => {
      generateDocument(true, img);
    };
    img.onerror = () => {
      // Fallback if image fails
      generateDocument(false);
    };
  };
  return (
    <motion.div 
      className="p-5 pb-32 space-y-8 max-w-lg mx-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="shrink-0 bg-white p-5 rounded-2xl border border-slate-200 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Suas <span className="text-primary tracking-normal">Anotações</span></h1>
          <p className="data-accent mt-0.5">TUDO O QUE VOCÊ ANOTOU</p>
        </div>
        
        <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center border border-slate-200">
          <FileDown size={20} />
        </div>
      </header>

      {records.length > 0 && (
        <div className="clinical-card p-6 space-y-6 bg-white shadow-xl shadow-slate-200/50 border-primary/20">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary-dark">
                <Calendar size={18} />
              </div>
              <div>
                <h2 className="text-xs font-black text-slate-800 uppercase tracking-widest">Relatório Personalizado</h2>
                <p className="text-[10px] text-slate-400 font-medium">Escolha o período para o seu documento PDF</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter ml-1">Data Inicial</label>
                <input 
                  type="date" 
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-[11px] font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-tighter ml-1">Data Final</label>
                <input 
                  type="date" 
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-[11px] font-bold text-slate-700 focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button 
              onClick={exportToPDF}
              disabled={filteredRecords.length === 0}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed group"
            >
              <FileDown size={18} className="group-hover:translate-y-0.5 transition-transform" />
              <span>Baixar Relatório Completo</span>
            </button>
            
            {filteredRecords.length !== records.length ? (
              <div className="flex justify-between items-center mt-4 px-1">
                <p className="text-[9px] font-bold text-primary-dark uppercase italic">
                  {filteredRecords.length} registros no período selecionado
                </p>
                <button 
                  onClick={() => setDateRange({ start: '', end: '' })}
                  className="text-[9px] font-black text-rose-500 uppercase tracking-widest hover:underline"
                >
                  Limpar Filtro
                </button>
              </div>
            ) : (
              <p className="text-center text-[9px] text-slate-300 font-bold uppercase mt-3 tracking-widest">
                Serão incluídos todos os {records.length} registros
              </p>
            )}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {records.length === 0 ? (
          <div className="text-center py-20 px-6 clinical-card space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center mx-auto text-slate-300">
              <Info size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800 uppercase tracking-widest">Nada anotado ainda</p>
              <p className="data-accent mt-2">Comece a anotar para ver aqui.</p>
            </div>
          </div>
        ) : (
          records.map((record, i) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03, ease: "easeOut", duration: 0.2 }}
              className="clinical-card group hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border ${record.type === 'pressure' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-blue-50 border-blue-100 text-blue-500'}`}>
                    {record.type === 'pressure' ? <Activity size={20} /> : <Droplets size={20} />}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-black text-slate-900 leading-none tracking-tight">
                      {record.type === 'pressure' 
                        ? `${record.systolic}/${record.diastolic}` 
                        : `${record.glucoseValue}`}
                      <span className="font-mono text-[10px] text-slate-300 ml-1.5 uppercase font-medium">{record.type === 'pressure' ? 'mmHg' : 'mg/dL'}</span>
                    </h3>
                    <div className="flex items-center gap-2 mt-1.5">
                       <span className="data-accent font-black text-[8px]">
                         {record.type === 'pressure' ? 'PRESSÃO' : `AÇÚCAR / ${record.glucoseType?.toUpperCase()}`}
                       </span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end border-l border-slate-100 pl-4 h-full py-1">
                  <span className="font-mono text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {new Date(record.date).toLocaleDateString([], { day: '2-digit', month: '2-digit' })}
                  </span>
                  <span className="font-mono text-[9px] text-slate-300 mt-1 uppercase">
                    {new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {(record.heartRate || record.observations || (record.symptoms && record.symptoms.length > 0)) && (
                <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                  {record.heartRate && (
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded bg-slate-50 flex items-center justify-center text-slate-400">
                         <Activity size={12} />
                      </div>
                      <span className="data-accent text-slate-500">{record.heartRate} BPM <span className="opacity-40">BATIMENTOS DO CORAÇÃO</span></span>
                    </div>
                  )}
                  
                  {record.symptoms && record.symptoms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {record.symptoms.map((s, idx) => (
                        <span key={idx} className="font-mono text-[8px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded uppercase tracking-wider">{s}</span>
                      ))}
                    </div>
                  )}
                  
                  {record.observations && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <p className="font-mono text-[9px] text-slate-400 uppercase tracking-tight leading-relaxed">LOG: {record.observations}</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};
