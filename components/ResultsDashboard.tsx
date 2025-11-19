
import React, { useState, useMemo } from 'react';
import { MarketReport, GapData } from '../types';
import { 
  SentimentDistribution, 
  MarketTrendChart, 
  WillingnessToPayChart, 
  OpportunityScatter 
} from './MarketCharts';
import { 
  DollarSign, Users, TrendingUp, AlertCircle, ChevronDown, ChevronUp, 
  Download, CheckCircle, X, FileText, Activity, Target, MessageSquare, ThumbsUp, ThumbsDown, CheckSquare, Square, Filter, Maximize2
} from 'lucide-react';
import { jsPDF } from "jspdf";

interface ResultsDashboardProps {
  report: MarketReport;
  onReset: () => void;
}

// --- Modal Component ---
const DetailModal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-5 h-5 text-slate-500" />
        </button>
      </div>
      <div className="p-6 overflow-y-auto custom-scrollbar">
        {children}
      </div>
    </div>
  </div>
);

const StatCard: React.FC<{ 
  label: string; 
  value: string; 
  icon: React.ElementType; 
  color: string;
  onClick?: () => void;
}> = ({ label, value, icon: Icon, color, onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4 transition-all duration-200 ${onClick ? 'cursor-pointer hover:border-indigo-300 hover:shadow-md group' : ''}`}
  >
    <div className={`p-3 rounded-lg ${color} bg-opacity-10 group-hover:bg-opacity-20 transition-colors`}>
      <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center">
        {label}
        {onClick && <ChevronDown className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />}
      </p>
      <p className="text-xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

const OpportunityCard: React.FC<{ gap: GapData; index: number }> = ({ gap, index }) => {
  const [expanded, setExpanded] = useState(index === 0); // Expand first item by default

  return (
    <div className="bg-white rounded-xl border border-slate-200 hover:border-indigo-300 transition-all duration-200 shadow-sm hover:shadow-md overflow-hidden">
      <div 
        className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start space-x-4 flex-1">
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xl shadow-sm border border-indigo-100">
            {index + 1}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">{gap.title}</h3>
            <p className="text-slate-600 text-sm line-clamp-1">{gap.description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6 self-end md:self-auto">
           <div className="text-right">
            <p className="text-xs text-slate-500 uppercase font-semibold">Opp. Score</p>
            <span className={`font-black text-2xl ${gap.opportunityScore > 80 ? 'text-emerald-600' : 'text-indigo-600'}`}>
              {gap.opportunityScore}
            </span>
           </div>
           <div className={`transform transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}>
             <ChevronDown className="text-slate-400" />
           </div>
        </div>
      </div>

      {expanded && (
        <div className="px-6 pb-6 pt-2 border-t border-slate-100 bg-slate-50/30 animate-in slide-in-from-top-2 fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Col 1: Pain Points */}
            <div className="md:col-span-1">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center"><AlertCircle className="w-3 h-3 mr-1"/> Pain Points</h4>
              <ul className="space-y-2">
                {gap.painPoints.map((pt, i) => (
                  <li key={i} className="flex items-start text-sm text-slate-700 bg-white p-2 rounded border border-slate-100">
                    <span className="w-1.5 h-1.5 bg-rose-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                    {pt}
                  </li>
                ))}
              </ul>
              
              {/* Source Tags */}
              {gap.sources && gap.sources.length > 0 && (
                 <div className="mt-4">
                   <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-2">Verified Sources</h4>
                   <div className="flex flex-wrap gap-1">
                     {gap.sources.map(s => (
                       <span key={s} className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">{s}</span>
                     ))}
                   </div>
                 </div>
              )}
            </div>

            {/* Col 2: Solution */}
            <div className="md:col-span-1">
               <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center"><Target className="w-3 h-3 mr-1"/> Recommended Solution</h4>
               <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 h-full">
                 <p className="text-sm text-indigo-900 font-medium leading-relaxed">{gap.recommendedSolution}</p>
               </div>
            </div>

            {/* Col 3: Stats */}
            <div className="md:col-span-1 grid grid-cols-1 gap-3">
               <div className="bg-white p-3 rounded-lg border border-slate-100">
                 <p className="text-xs text-slate-500">Willingness to Pay</p>
                 <p className="font-bold text-slate-800">{gap.willingnessToPay}</p>
               </div>
               <div className="bg-white p-3 rounded-lg border border-slate-100">
                 <p className="text-xs text-slate-500">Competition Density</p>
                 <div className="flex items-center mt-1">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${gap.competitionDensity === 'Low' ? 'bg-emerald-500 w-1/4' : gap.competitionDensity === 'Medium' ? 'bg-amber-500 w-1/2' : 'bg-rose-500 w-3/4'}`}
                        ></div>
                    </div>
                    <span className="text-xs font-bold ml-2 text-slate-700">{gap.competitionDensity}</span>
                 </div>
               </div>
               <div className="bg-white p-3 rounded-lg border border-slate-100">
                 <p className="text-xs text-slate-500">Est. Search Volume</p>
                 <p className="font-bold text-slate-800">{gap.searchVolume}</p>
               </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ report, onReset }) => {
  const [modalType, setModalType] = useState<'metrics' | 'competitors' | 'sentiment' | 'score' | null>(null);
  const [activeSources, setActiveSources] = useState<string[]>(report.dataSources || []);

  // Filter Gaps based on active sources
  const filteredGaps = useMemo(() => {
    if (activeSources.length === report.dataSources.length) return report.gaps;
    if (activeSources.length === 0) return [];
    
    return report.gaps.filter(gap => {
      if (!gap.sources || gap.sources.length === 0) return true; 
      return gap.sources.some(s => activeSources.includes(s));
    });
  }, [report.gaps, activeSources, report.dataSources]);

  const toggleSource = (source: string) => {
    if (activeSources.includes(source)) {
      setActiveSources(prev => prev.filter(s => s !== source));
    } else {
      setActiveSources(prev => [...prev, source]);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let yPos = 20;

    // Title Page
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(79, 70, 229);
    doc.text("GapSpotter", margin, yPos);
    yPos += 15;

    doc.setFontSize(18);
    doc.setTextColor(30, 41, 59);
    doc.text(`Market Analysis: ${report.industry}`, margin, yPos);
    yPos += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, margin, yPos);
    yPos += 20;

    // Metrics
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, yPos, pageWidth - (margin * 2), 30, "F");
    
    doc.setFontSize(10);
    doc.text("OVERALL SENTIMENT", margin + 10, yPos + 10);
    doc.text("DATA ANALYZED", margin + 70, yPos + 10);
    doc.text("TOP OPPORTUNITY", margin + 130, yPos + 10);

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 41, 59);
    doc.text(`${report.overallSentiment}%`, margin + 10, yPos + 20);
    doc.text(`${report.totalAnalyzed.toLocaleString()}`, margin + 70, yPos + 20);
    doc.text(`${Math.max(...report.gaps.map(g => g.opportunityScore))}/100`, margin + 130, yPos + 20);
    yPos += 45;

    // Executive Summary
    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229);
    doc.text("Executive Summary", margin, yPos);
    yPos += 10;
    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85);
    doc.setFont("helvetica", "normal");
    const summaryLines = doc.splitTextToSize(report.summary, pageWidth - (margin * 2));
    doc.text(summaryLines, margin, yPos);
    yPos += (summaryLines.length * 5) + 15;

    // Competitors
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(79, 70, 229);
    doc.text("Market Competitors", margin, yPos);
    yPos += 10;

    report.competitors.forEach(c => {
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);
        doc.text(`• ${c.name}`, margin + 5, yPos);
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.text(`Strength: ${c.strength} | Weakness: ${c.weakness}`, margin + 10, yPos + 5);
        yPos += 15;
    });
    yPos += 10;

    // Gaps
    doc.addPage();
    yPos = 20;
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(79, 70, 229);
    doc.text("Identified Opportunities", margin, yPos);
    yPos += 20;

    // Use filteredGaps here so the export reflects the user's current view
    filteredGaps.forEach((gap, index) => {
        if (yPos > 240) { doc.addPage(); yPos = 20; }
        
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, yPos - 6, pageWidth - (margin * 2), 12, "F");
        doc.setFontSize(12);
        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "bold");
        doc.text(`${index + 1}. ${gap.title}`, margin + 5, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(`Score: ${gap.opportunityScore}`, pageWidth - margin - 30, yPos);
        yPos += 15;

        doc.setFontSize(10);
        doc.setTextColor(51, 65, 85);
        const descLines = doc.splitTextToSize(gap.description, pageWidth - (margin * 2));
        doc.text(descLines, margin, yPos);
        yPos += (descLines.length * 4) + 8;

        doc.setFont("helvetica", "bold");
        doc.text("Solution Strategy:", margin, yPos);
        yPos += 5;
        doc.setFont("helvetica", "normal");
        const solLines = doc.splitTextToSize(gap.recommendedSolution, pageWidth - (margin * 2));
        doc.text(solLines, margin, yPos);
        yPos += (solLines.length * 4) + 8;

        doc.setTextColor(100, 116, 139);
        doc.text(`Willingness to Pay: ${gap.willingnessToPay} | Volume: ${gap.searchVolume}`, margin, yPos);
        yPos += 15;
        
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 10;
    });

    doc.save(`gapspotter-analysis-${report.industry.replace(/\s+/g, '-').toLowerCase()}.pdf`);
  };

  const generateCSV = () => {
    const headers = ["Title", "Opportunity Score", "Sentiment Score", "Willingness To Pay", "Competition", "Solution", "Sources"];
    // Use filteredGaps here as well
    const rows = filteredGaps.map(g => [
      `"${g.title}"`, g.opportunityScore, g.sentimentScore, `"${g.willingnessToPay}"`, g.competitionDensity, `"${g.recommendedSolution}"`, `"${g.sources?.join(', ')}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `gapspotter_data_${report.industry}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Market Gap Report</h1>
          <p className="text-slate-500 mt-1">Deep analysis for <span className="font-semibold text-indigo-600">{report.industry}</span></p>
        </div>
        <div className="flex gap-3">
          <button onClick={onReset} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">New Search</button>
          <button onClick={generateCSV} className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors">CSV</button>
          <button onClick={generatePDF} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center shadow-sm shadow-indigo-200"><Download className="w-4 h-4 mr-2" />Export PDF</button>
        </div>
      </div>

      {/* Clickable Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Data Points Analyzed" value={report.totalAnalyzed.toLocaleString()} icon={Activity} color="bg-blue-500" onClick={() => setModalType('metrics')} />
        <StatCard label="Competitors Found" value={report.competitors.length.toString()} icon={Users} color="bg-amber-500" onClick={() => setModalType('competitors')} />
        <StatCard label="Market Sentiment" value={`${report.overallSentiment}%`} icon={AlertCircle} color="bg-rose-500" onClick={() => setModalType('sentiment')} />
        <StatCard label="Top Opportunity Score" value={Math.max(...report.gaps.map(g => g.opportunityScore)).toString()} icon={TrendingUp} color="bg-emerald-500" onClick={() => setModalType('score')} />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2 items-center bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase mr-2 flex items-center"><Filter className="w-3 h-3 mr-1" /> Sources Used:</span>
          {report.dataSources?.map((source, i) => {
            const isActive = activeSources.includes(source);
            return (
              <button 
                key={i} 
                onClick={() => toggleSource(source)}
                className={`flex items-center text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
                  isActive 
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                    : 'bg-slate-50 border-transparent text-slate-400'
                }`}
              >
                 {isActive ? <CheckCircle className="w-3 h-3 mr-1.5" /> : <div className="w-3 h-3 rounded-full border border-slate-300 mr-1.5"></div>}
                 {source}
              </button>
            )
          })}
      </div>

      {/* --- ROW 1: Identified Gaps (Full Width) --- */}
      <div className="space-y-4">
         <h3 className="text-xl font-bold text-slate-900 flex items-center justify-between">
            <div className="flex items-center">
              Identified Gaps <span className="ml-2 bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full">{filteredGaps.length}</span>
            </div>
         </h3>
         <div className="grid grid-cols-1 gap-4">
            {filteredGaps.length > 0 ? (
              filteredGaps.map((gap, index) => (
                <OpportunityCard key={index} gap={gap} index={index} />
              ))
            ) : (
               <div className="flex flex-col items-center justify-center h-48 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400">
                 <Filter className="w-8 h-8 mb-2 opacity-20"/>
                 <p className="text-sm">No gaps found for selected sources.</p>
               </div>
            )}
         </div>
      </div>

      {/* --- ROW 2: Charts & Leaders (3-Column Grid) --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         
         {/* Col 1: Sentiment */}
         <div 
           onClick={() => setModalType('sentiment')}
           className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all flex flex-col"
         >
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-4">Sentiment Distribution</h4>
            <div className="flex-1 min-h-[200px]">
              <SentimentDistribution report={report} />
            </div>
         </div>

         {/* Col 2: Trend */}
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col">
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-4">5-Year Demand Trend</h4>
            <div className="flex-1 min-h-[200px]">
              <MarketTrendChart report={report} />
            </div>
         </div>

         {/* Col 3: Market Leaders (Compact Card) */}
         <div className="bg-slate-900 text-white p-4 rounded-xl shadow-lg flex flex-col h-full">
             <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold flex items-center text-sm uppercase text-amber-400">
                  <Users className="w-4 h-4 mr-2"/> Market Leaders
                </h3>
                <button 
                  onClick={() => setModalType('competitors')} 
                  className="p-1 hover:bg-slate-800 rounded transition-colors"
                  title="View Details"
                >
                  <Maximize2 className="w-4 h-4 text-slate-400" />
                </button>
             </div>
             <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
               {report.competitors.map((c, i) => (
                 <div key={i} className="bg-slate-800 p-3 rounded border border-slate-700 hover:bg-slate-750 transition-colors">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm">{c.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                       <span className="text-emerald-400">Strength:</span> {c.strength}
                    </div>
                 </div>
               ))}
             </div>
         </div>

      </div>

      {/* --- ROW 3: Matrix & Pricing --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Opportunity Matrix */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900">Opportunity Matrix</h3>
              <span className="text-xs text-slate-500">Pain vs. Value</span>
            </div>
            <OpportunityScatter report={report} filteredGaps={filteredGaps} />
          </div>

          {/* Pricing Chart */}
           <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900">Willingness to Pay</h3>
              <span className="text-xs text-slate-500">Est. Monthly Price</span>
            </div>
            <WillingnessToPayChart report={report} filteredGaps={filteredGaps} />
          </div>
      </div>
      
      {/* Executive Summary Footer */}
      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
         <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
         <h3 className="font-bold text-slate-900 mb-4 flex items-center text-lg">
           <FileText className="w-5 h-5 mr-2 text-indigo-500"/> Executive Summary
         </h3>
         <div className="prose prose-slate max-w-none">
           <p className="text-slate-600 leading-relaxed">{report.summary}</p>
         </div>
      </div>

      {/* --- Modals --- */}

      {/* 1. Data Points Modal */}
      {modalType === 'metrics' && (
        <DetailModal title="Analyzed Data Sources" onClose={() => setModalType(null)}>
          <div className="space-y-6">
             <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 mb-6">
               <p className="text-indigo-900 font-medium">
                 Processing Summary: <span className="font-bold">{report.totalAnalyzed}</span> interactions analyzed across {report.dataSources.length} sources.
               </p>
             </div>
             
             <h4 className="text-sm font-bold text-slate-500 uppercase mb-3">Sample Evidence Found:</h4>
             <div className="space-y-3">
                {report.analyzedSamples?.map((sample, i) => (
                  <div key={i} className="bg-slate-50 p-3 rounded border border-slate-200 hover:border-indigo-300 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          sample.type === 'Complaint' ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {sample.type || 'Evidence'}
                        </span>
                        <span className="text-xs font-bold text-slate-700">{sample.source}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{sample.date}</span>
                    </div>
                    <p className="text-sm text-slate-800 italic">"{sample.snippet}"</p>
                  </div>
                )) || <p className="text-slate-500 italic">Evidence loading...</p>}
             </div>
          </div>
        </DetailModal>
      )}

      {/* 2. Competitors Modal */}
      {modalType === 'competitors' && (
        <DetailModal title="Deep Competitor Analysis" onClose={() => setModalType(null)}>
          <div className="space-y-6">
            {report.competitors.map((c, i) => (
              <div key={i} className="p-4 border border-slate-200 rounded-lg">
                <h4 className="font-bold text-lg text-slate-900">{c.name}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                  <div className="bg-emerald-50 p-3 rounded">
                    <span className="text-xs font-bold text-emerald-700 uppercase block mb-1">Core Strength</span>
                    <p className="text-sm text-emerald-900">{c.strength}</p>
                  </div>
                   <div className="bg-rose-50 p-3 rounded">
                    <span className="text-xs font-bold text-rose-700 uppercase block mb-1">Critical Weakness</span>
                    <p className="text-sm text-rose-900">{c.weakness}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DetailModal>
      )}

      {/* 3. Sentiment Modal */}
      {modalType === 'sentiment' && (
         <DetailModal title="Sentiment Drivers" onClose={() => setModalType(null)}>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="flex flex-col items-center justify-center border-r border-slate-100 pr-4">
               <div className="w-48 h-48 mb-4">
                 <SentimentDistribution report={report} />
               </div>
               <p className="text-center text-slate-600 text-sm">
                 Overall Market Score: <b className="text-slate-900 text-lg">{report.overallSentiment}/100</b>
               </p>
             </div>
             
             <div className="space-y-6">
               <div>
                 <h4 className="text-xs font-bold text-emerald-600 uppercase mb-2 flex items-center">
                   <ThumbsUp className="w-3 h-3 mr-1"/> What Users Love
                 </h4>
                 <ul className="space-y-1">
                   {report.sentimentFactors?.positive.map((factor, i) => (
                     <li key={i} className="text-sm text-slate-600 flex items-start">
                       <span className="mr-2 text-emerald-400">•</span> {factor}
                     </li>
                   ))}
                 </ul>
               </div>
               
               <div>
                 <h4 className="text-xs font-bold text-rose-600 uppercase mb-2 flex items-center">
                   <ThumbsDown className="w-3 h-3 mr-1"/> What Users Hate
                 </h4>
                 <ul className="space-y-1">
                   {report.sentimentFactors?.negative.map((factor, i) => (
                     <li key={i} className="text-sm text-slate-600 flex items-start">
                       <span className="mr-2 text-rose-400">•</span> {factor}
                     </li>
                   ))}
                 </ul>
               </div>
             </div>
           </div>
         </DetailModal>
      )}
      
      {/* 4. Score Modal */}
       {modalType === 'score' && (
         <DetailModal title="Opportunity Scoring Logic" onClose={() => setModalType(null)}>
           <div className="space-y-4">
             <p className="text-slate-600">The Opportunity Score (0-100) is a composite metric derived from:</p>
             <ul className="list-disc pl-5 space-y-2 text-slate-700">
               <li><b>Pain Intensity (40%)</b>: How angry or frustrated are the users?</li>
               <li><b>Competition Density (30%)</b>: Are there existing solutions?</li>
               <li><b>Willingness to Pay (20%)</b>: Is the problem expensive?</li>
               <li><b>Search Volume (10%)</b>: Is the market growing?</li>
             </ul>
             <div className="mt-6 bg-indigo-50 p-4 rounded-lg border border-indigo-100">
               <p className="text-sm text-indigo-900">
                 <b>Top Gap:</b> {report.gaps.sort((a,b) => b.opportunityScore - a.opportunityScore)[0].title}
               </p>
             </div>
           </div>
         </DetailModal>
      )}

    </div>
  );
};

export default ResultsDashboard;
