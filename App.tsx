
import React, { useState, useCallback } from 'react';
import { SearchParams, MarketReport, AnalysisStatus } from './types';
import { analyzeMarket } from './services/geminiService';
import LoadingScreen from './components/LoadingScreen';
import ResultsDashboard from './components/ResultsDashboard';
import TrendingView from './components/TrendingView';
import { Search, Globe, Clock, MapPin, Sliders, ArrowRight, Sparkles, Zap, Cpu, LayoutDashboard, Flame } from 'lucide-react';

const AVAILABLE_SOURCES = [
  'Reddit', 
  'Amazon', 
  'Twitter', 
  'Google Reviews', 
  'Yelp', 
  'Pinterest',
  'LinkedIn',
  'Quora'
];

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [report, setReport] = useState<MarketReport | null>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'trending'>('search');
  
  const [form, setForm] = useState<SearchParams>({
    keyword: '',
    sources: ['Reddit', 'Amazon', 'Twitter'],
    lookback: 'Last 6 months',
    geography: 'USA',
    depth: 'Deep Dive',
    useGroq: false,
    useBytez: false
  });

  const handleInputChange = (field: keyof SearchParams, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const toggleSource = (source: string) => {
    setForm(prev => {
      const current = prev.sources;
      if (current.includes(source)) {
        return { ...prev, sources: current.filter(s => s !== source) };
      } else {
        return { ...prev, sources: [...current, source] };
      }
    });
  };

  const handleTrendingSelect = (topic: string) => {
    setForm(prev => ({ ...prev, keyword: topic }));
    setActiveTab('search');
  };

  const runAnalysis = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.keyword.trim()) return;

    setStatus(AnalysisStatus.SCRAPING);

    try {
      const result = await analyzeMarket(form, (newStatus) => {
        setStatus(newStatus);
      });
      
      setStatus(AnalysisStatus.SCORING);
      await new Promise(r => setTimeout(r, 1200));
      
      setReport(result);
      setStatus(AnalysisStatus.COMPLETE);
      
    } catch (error) {
      console.error("Analysis failed", error);
      setStatus(AnalysisStatus.ERROR);
      setTimeout(() => setStatus(AnalysisStatus.IDLE), 3000);
    }
  }, [form]);

  const handleReset = () => {
    setReport(null);
    setStatus(AnalysisStatus.IDLE);
    setForm(prev => ({ ...prev, keyword: '' }));
  };

  // Component for the main search view
  const SearchContent = () => {
    if (status === AnalysisStatus.COMPLETE && report) {
      return <ResultsDashboard report={report} onReset={handleReset} />;
    }

    if (status !== AnalysisStatus.IDLE && status !== AnalysisStatus.ERROR) {
      return <LoadingScreen status={status} useGroq={form.useGroq} useBytez={form.useBytez} />;
    }

    return (
      <div className="flex-1 flex items-center justify-center p-4 w-full">
        <div className="max-w-xl w-full space-y-8">
          
          {/* Hero Copy */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
              Find Your Next <br/>
              <span className="text-indigo-600 relative inline-block">
                Big Idea
                <Sparkles className="w-6 h-6 text-amber-400 absolute -top-4 -right-6 animate-bounce" />
              </span>
            </h1>
            <p className="text-lg text-slate-600">
              Don't guess what people want. Let AI scan 10,000+ reviews to find the gaps in the market for you.
            </p>
          </div>

          {/* Input Form */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
            <form onSubmit={runAnalysis} className="space-y-6">
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center">
                  <Search className="w-4 h-4 mr-2 text-indigo-500"/> Industry / Keyword
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Ergonomic Chairs, Camping Gear, CRM..." 
                  className="w-full p-4 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-lg"
                  value={form.keyword}
                  onChange={(e) => handleInputChange('keyword', e.target.value)}
                  autoFocus
                />
              </div>

              {/* Sources */}
              <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-500 uppercase flex items-center">
                   <Globe className="w-3 h-3 mr-1"/> Data Sources
                 </label>
                 <div className="flex flex-wrap gap-2">
                    {AVAILABLE_SOURCES.map(src => {
                      const isActive = form.sources.includes(src);
                      return (
                        <button
                          key={src}
                          type="button"
                          onClick={() => toggleSource(src)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                            isActive 
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' 
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-white hover:border-indigo-300 hover:text-indigo-600'
                          }`}
                        >
                          {src}
                        </button>
                      );
                    })}
                 </div>
              </div>
              
              {/* Settings Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center">
                    <Clock className="w-3 h-3 mr-1"/> Lookback
                  </label>
                  <select 
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm text-slate-700 outline-none focus:border-indigo-400"
                    value={form.lookback}
                    onChange={(e) => handleInputChange('lookback', e.target.value)}
                  >
                    <option>Last 30 Days</option>
                    <option>Last 6 Months</option>
                    <option>Last Year</option>
                    <option>All Time</option>
                  </select>
                </div>

                 <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center">
                    <MapPin className="w-3 h-3 mr-1"/> Region
                  </label>
                  <select 
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm text-slate-700 outline-none focus:border-indigo-400"
                    value={form.geography}
                    onChange={(e) => handleInputChange('geography', e.target.value)}
                  >
                    <option>Global</option>
                    <option>USA</option>
                    <option>Canada</option>
                    <option>UK</option>
                    <option>Europe</option>
                    <option>India</option>
                    <option>Asia</option>
                    <option>Australia</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center">
                    <Sliders className="w-3 h-3 mr-1"/> Depth
                  </label>
                  <select 
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm text-slate-700 outline-none focus:border-indigo-400"
                    value={form.depth}
                    onChange={(e) => handleInputChange('depth', e.target.value)}
                  >
                    <option>Quick Scan</option>
                    <option>Deep Dive</option>
                  </select>
                </div>
              </div>

              {/* Advanced Integrations */}
              <div className="pt-4 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center mb-3">
                  <Zap className="w-3 h-3 mr-1"/> AI Enhancements
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${form.useGroq ? 'bg-indigo-50 border-indigo-200' : 'hover:bg-slate-50 border-slate-200'}`}>
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                      checked={form.useGroq}
                      onChange={(e) => handleInputChange('useGroq', e.target.checked)}
                    />
                    <span className="ml-2 text-sm font-medium text-slate-700">Groq (Llama 3)</span>
                    <span className="ml-auto text-[10px] text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded">FAST</span>
                  </label>

                  <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${form.useBytez ? 'bg-indigo-50 border-indigo-200' : 'hover:bg-slate-50 border-slate-200'}`}>
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                      checked={form.useBytez}
                      onChange={(e) => handleInputChange('useBytez', e.target.checked)}
                    />
                    <span className="ml-2 text-sm font-medium text-slate-700">Bytez Tools</span>
                    <Cpu className="ml-auto w-3 h-3 text-slate-400" />
                  </label>
                </div>
              </div>

              <button 
                type="submit"
                disabled={!form.keyword}
                className={`w-full py-4 rounded-lg text-white font-bold text-lg flex items-center justify-center transition-all transform hover:scale-[1.02] active:scale-95 ${!form.keyword ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200'}`}
              >
                Scan Market <ArrowRight className="ml-2 w-5 h-5" />
              </button>

              <p className="text-center text-xs text-slate-400 pt-2">
                Powered by Gemini 2.5 Flash {form.useGroq && '+ Groq'} {form.useBytez && '+ Bytez'}
              </p>
            </form>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Persistent Navbar */}
      <header className="bg-white border-b border-slate-200 py-3 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 text-indigo-600 font-bold text-xl cursor-pointer"
            onClick={() => {
              handleReset();
              setActiveTab('search');
            }}
          >
            <Search className="w-6 h-6" />
            <span>GapSpotter</span>
          </div>
          
          <nav className="flex bg-slate-100 p-1 rounded-lg">
            <button 
                onClick={() => setActiveTab('search')}
                className={`flex items-center px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'search' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Search
            </button>
            <button 
                onClick={() => setActiveTab('trending')}
                className={`flex items-center px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'trending' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <Flame className="w-4 h-4 mr-2" />
                Trending
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {activeTab === 'trending' ? (
          <TrendingView onSelectTopic={handleTrendingSelect} />
        ) : (
          <SearchContent />
        )}
      </main>
    </div>
  );
};

export default App;
