
import React, { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, 
  Plus, 
  Trash2, 
  Save, 
  History, 
  Info, 
  Calculator, 
  Download,
  ChevronUp,
  ChevronDown,
  LayoutDashboard
} from 'lucide-react';
import { 
  CurrencyType, 
  CalculationMethod, 
  CostBase, 
  CostItem, 
  DailyCalculation 
} from './types';
import { 
  formatCurrency, 
  calculateLineCost, 
  exportToCSV 
} from './utils';

const DEFAULT_COSTS: CostItem[] = [
  { id: '1', name: 'Papa', amount: 43, currency: CurrencyType.USD_CASH },
  { id: '2', name: 'Aceite', amount: 38.79, currency: CurrencyType.USD_OFFICIAL },
  { id: '3', name: 'Bolsas', amount: 2700, currency: CurrencyType.BS },
  { id: '4', name: 'Sal', amount: 1, currency: CurrencyType.USD_CASH },
  { id: '5', name: 'Gas', amount: 5, currency: CurrencyType.USD_CASH },
];

const App: React.FC = () => {
  const [officialRate, setOfficialRate] = useState<number>(54.50);
  const [parallelRate, setParallelRate] = useState<number>(65.80);
  const [dozens, setDozens] = useState<number>(25);
  const [costs, setCosts] = useState<CostItem[]>(DEFAULT_COSTS);
  const [markupPct, setMarkupPct] = useState<number>(100);
  const [coveragePct, setCoveragePct] = useState<number>(5);
  const [marginPct, setMarginPct] = useState<number>(50);
  const [method, setMethod] = useState<CalculationMethod>(CalculationMethod.MARKUP);
  const [costBase, setCostBase] = useState<CostBase>(CostBase.USD_CASH);
  
  const [history, setHistory] = useState<DailyCalculation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isMobileSummaryExpanded, setIsMobileSummaryExpanded] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem('loteprecio_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  useEffect(() => {
    localStorage.setItem('loteprecio_history', JSON.stringify(history));
  }, [history]);

  const results = useMemo(() => {
    if (officialRate <= 0 || parallelRate <= 0 || dozens <= 0) return null;

    let totalUsdCash = 0;
    let totalUsdOff = 0;

    costs.forEach(item => {
      const { usdCash, usdOff } = calculateLineCost(item, officialRate, parallelRate);
      totalUsdCash += usdCash;
      totalUsdOff += usdOff;
    });

    const totalCostBase = costBase === CostBase.USD_CASH ? totalUsdCash : totalUsdOff;
    const costPerDozen = totalCostBase / dozens;

    let targetPriceUsdCash = 0;
    if (method === CalculationMethod.MARKUP) {
      targetPriceUsdCash = costPerDozen * (1 + markupPct / 100) * (1 + coveragePct / 100);
    } else {
      targetPriceUsdCash = (costPerDozen / (1 - marginPct / 100)) * (1 + coveragePct / 100);
    }

    const priceBsTotal = targetPriceUsdCash * parallelRate;
    const usdOfficialEquiv = priceBsTotal / officialRate;

    return {
      totalCostBase,
      costPerDozen,
      targetPriceUsdCash,
      priceBsTotal,
      usdOfficialEquiv,
      gapPct: (parallelRate / officialRate - 1) * 100
    };
  }, [officialRate, parallelRate, dozens, costs, markupPct, coveragePct, marginPct, method, costBase]);

  const saveCalculation = () => {
    if (!results) return;
    const newCalc: DailyCalculation = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('es-VE'),
      officialRate,
      parallelRate,
      dozens,
      costs,
      markupPct,
      coveragePct,
      marginPct,
      method,
      costBase,
      results: {
        ...results,
        priceBsOfficial: results.targetPriceUsdCash * officialRate,
        priceBsParallel: results.priceBsTotal,
      }
    };
    setHistory([newCalc, ...history]);
    alert("¡Registro guardado en tu celular!");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans safe-top safe-bottom">
      <main className="flex-1 p-4 md:p-8 overflow-y-auto pb-40 md:pb-8">
        <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-100">
              <TrendingUp className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight leading-none">
                Produccion - <span className="text-blue-600">Venta Vzla</span>
              </h1>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Costos locales</p>
            </div>
          </div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold shadow-sm active:scale-95 transition-all text-sm"
          >
            {showHistory ? <><LayoutDashboard size={18} /> Calculadora</> : <><History size={18} /> Historial</>}
          </button>
        </header>

        {showHistory ? (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-black text-slate-800">Cálculos Guardados</h2>
              <button onClick={() => exportToCSV(history, 'Costo_Venta_Vzla')} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl"><Download size={20} /></button>
            </div>
            <div className="space-y-3">
              {history.length === 0 && <p className="text-center py-20 text-slate-400 font-bold text-sm">No hay registros guardados.</p>}
              {history.map(h => (
                <div key={h.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-black text-slate-400 block uppercase">{h.date}</span>
                    <span className="text-base font-black text-slate-700">{formatCurrency(h.results.targetPriceUsdCash)} / doc</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-black block uppercase">Bs. Cobro</span>
                      <span className="text-sm font-black text-blue-600">{formatCurrency(h.results.priceBsParallel, 'Bs')}</span>
                    </div>
                    <button onClick={() => setHistory(history.filter(x => x.id !== h.id))} className="text-slate-200 hover:text-red-500 p-2"><Trash2 size={20} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 max-w-4xl">
            {/* 1. TASAS */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-7 h-7 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-[10px] font-black">1</span>
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Tasas de Referencia</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tasa Oficial (BCV)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Bs.</span>
                    <input type="number" step="0.01" value={officialRate} onChange={e => setOfficialRate(parseFloat(e.target.value) || 0)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-500 outline-none font-black text-slate-700" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Costo USDT</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Bs.</span>
                    <input type="number" step="0.01" value={parallelRate} onChange={e => setParallelRate(parseFloat(e.target.value) || 0)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-500 outline-none font-black text-slate-700" />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. PRODUCCION */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-7 h-7 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-[10px] font-black">2</span>
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Lote de Producción</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Docenas Producidas</label>
                  <input type="number" value={dozens} onChange={e => setDozens(parseFloat(e.target.value) || 0)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-500 outline-none font-black text-slate-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base de Costeo</label>
                  <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                    <button onClick={() => setCostBase(CostBase.USD_CASH)} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${costBase === CostBase.USD_CASH ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>EFECTIVO / USDT</button>
                    <button onClick={() => setCostBase(CostBase.USD_OFFICIAL)} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${costBase === CostBase.USD_OFFICIAL ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>VALOR OFICIAL</button>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. COSTOS */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-[10px] font-black">3</span>
                  <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Detalle de Gastos</h3>
                </div>
                <button onClick={() => setCosts([...costs, { id: Date.now().toString(), name: '', amount: 0, currency: CurrencyType.USD_CASH }])} className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-2 rounded-xl flex items-center gap-1 active:scale-90 transition-transform">
                  <Plus size={16} /> AGREGAR
                </button>
              </div>
              <div className="space-y-3">
                {costs.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2">
                    <div className="col-span-12 sm:col-span-5">
                      <input type="text" placeholder="Concepto" value={item.name} onChange={e => setCosts(costs.map(c => c.id === item.id ? {...c, name: e.target.value} : c))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none" />
                    </div>
                    <div className="col-span-7 sm:col-span-3">
                      <input type="number" placeholder="Monto" value={item.amount || ''} onChange={e => setCosts(costs.map(c => c.id === item.id ? {...c, amount: parseFloat(e.target.value) || 0} : c))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black outline-none" />
                    </div>
                    <div className="col-span-4 sm:col-span-3">
                      <select value={item.currency} onChange={e => setCosts(costs.map(c => c.id === item.id ? {...c, currency: e.target.value as CurrencyType} : c))} className="w-full px-2 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black text-slate-600 outline-none">
                        <option value={CurrencyType.USD_CASH}>$ Efectivo</option>
                        <option value={CurrencyType.USD_OFFICIAL}>$ Oficial</option>
                        <option value={CurrencyType.BS}>Bs.</option>
                      </select>
                    </div>
                    <div className="col-span-1 flex items-center justify-center">
                      <button onClick={() => setCosts(costs.filter(c => c.id !== item.id))} className="text-slate-200 hover:text-red-500 p-1"><Trash2 size={20} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. GANANCIA */}
            <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-7 h-7 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-[10px] font-black">4</span>
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Ajuste de Margen</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cálculo de Utilidad</label>
                  <div className="flex gap-2">
                    <button onClick={() => setMethod(CalculationMethod.MARKUP)} className={`flex-1 py-3 text-[10px] font-black border rounded-2xl transition-all ${method === CalculationMethod.MARKUP ? 'bg-slate-800 border-slate-800 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500'}`}>SOBRE COSTO</button>
                    <button onClick={() => setMethod(CalculationMethod.MARGIN)} className={`flex-1 py-3 text-[10px] font-black border rounded-2xl transition-all ${method === CalculationMethod.MARGIN ? 'bg-slate-800 border-slate-800 text-white shadow-md' : 'bg-white border-slate-200 text-slate-500'}`}>SOBRE VENTA</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ganancia %</label>
                    <input type="number" value={method === CalculationMethod.MARKUP ? markupPct : marginPct} onChange={e => method === CalculationMethod.MARKUP ? setMarkupPct(parseFloat(e.target.value) || 0) : setMarginPct(parseFloat(e.target.value) || 0)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-700 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Seguridad %</label>
                    <input type="number" value={coveragePct} onChange={e => setCoveragePct(parseFloat(e.target.value) || 0)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-700 outline-none" />
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* RESULTADOS PANEL (SIDEBAR/MOBILE BOTTOM) */}
      <aside className={`fixed inset-x-0 bottom-0 md:relative md:w-80 lg:w-96 bg-white border-t md:border-t-0 md:border-l border-slate-200 transition-all duration-300 z-30 shadow-2xl md:shadow-none ${isMobileSummaryExpanded ? 'h-[80vh] rounded-t-[40px]' : 'h-28 md:h-screen'}`}>
        <button onClick={() => setIsMobileSummaryExpanded(!isMobileSummaryExpanded)} className="md:hidden absolute -top-4 left-1/2 -translate-x-1/2 bg-white border border-slate-200 px-6 py-2 rounded-full text-slate-400 shadow-sm flex items-center justify-center">
          {isMobileSummaryExpanded ? <ChevronDown size={24} /> : <ChevronUp size={24} />}
        </button>

        <div className="p-6 md:p-8 flex flex-col h-full">
          <div className="hidden md:flex items-center gap-2 mb-10 border-b border-slate-50 pb-5">
            <Calculator className="text-blue-600" size={24} />
            <h2 className="font-black text-xs uppercase tracking-widest text-slate-500">Resumen Financiero</h2>
          </div>

          {!results ? (
            <div className="flex-1 flex flex-col items-center justify-center opacity-30 italic text-xs">Añade costos para ver resultados</div>
          ) : (
            <div className={`flex-1 flex flex-col gap-4 ${isMobileSummaryExpanded ? 'overflow-y-auto' : 'overflow-hidden md:overflow-visible'}`}>
              
              {/* PRECIO PRINCIPAL */}
              <div className={`bg-slate-900 rounded-[32px] p-6 text-white transition-all shadow-xl shadow-slate-200 ${!isMobileSummaryExpanded && 'flex items-center justify-between py-4'}`}>
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest opacity-50 block mb-1">Precio x Docena</span>
                  <div className="text-2xl md:text-4xl font-black tracking-tight">{formatCurrency(results.targetPriceUsdCash)}</div>
                </div>
                <div className={`${!isMobileSummaryExpanded ? 'text-right' : 'mt-6 pt-6 border-t border-white/10'}`}>
                  <span className="text-[9px] font-black opacity-40 uppercase block mb-1">Tu Ganancia Neta</span>
                  <span className="text-base md:text-xl font-black text-emerald-400">+{formatCurrency(results.targetPriceUsdCash - results.costPerDozen)}</span>
                </div>
              </div>

              {/* BS Y ANALISIS */}
              <div className={`${!isMobileSummaryExpanded && 'hidden md:block'} space-y-6 animate-in fade-in duration-500`}>
                <div className="bg-blue-600 rounded-[32px] p-6 text-white shadow-lg shadow-blue-100">
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-70 block mb-1">Cobro en Bolívares</span>
                  <div className="text-2xl font-black tracking-tighter">{formatCurrency(results.priceBsTotal, 'Bs')}</div>
                  <p className="text-[9px] font-bold opacity-60 mt-2">Basado en Costo USDT ({parallelRate})</p>
                </div>

                <div className="bg-slate-50 rounded-[32px] p-6 border border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Análisis Contable</span>
                    <Info size={14} className="text-blue-400" />
                  </div>
                  <div className="text-2xl font-black text-slate-800 tracking-tight">{formatCurrency(results.usdOfficialEquiv)}</div>
                  <p className="text-[9px] text-slate-500 font-medium leading-relaxed mt-2 uppercase tracking-wide">
                    Equivalente USD Oficial (Tasa BCV: {officialRate})
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-100/50 p-4 rounded-2xl text-center">
                    <span className="text-[8px] font-black text-slate-400 uppercase block mb-1">Costo Lote</span>
                    <div className="text-sm font-black text-slate-700">{formatCurrency(results.totalCostBase)}</div>
                  </div>
                  <div className="bg-slate-100/50 p-4 rounded-2xl text-center">
                    <span className="text-[8px] font-black text-slate-400 uppercase block mb-1">Costo Docena</span>
                    <div className="text-sm font-black text-slate-700">{formatCurrency(results.costPerDozen)}</div>
                  </div>
                </div>

                <button onClick={saveCalculation} className="w-full bg-blue-600 text-white py-5 rounded-[32px] font-black text-sm hover:bg-blue-700 active:scale-95 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2">
                  <Save size={20} /> GUARDAR REGISTRO
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {isMobileSummaryExpanded && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-20 md:hidden" onClick={() => setIsMobileSummaryExpanded(false)} />}
    </div>
  );
};

export default App;
