
import React, { useState, useMemo } from 'react';
import { FinanceData, FinanceItem, Transaction, WEEKDAY_NAMES_FA } from '../types';
import { 
  Plus, Trash2, Wallet, TrendingUp, Receipt, PiggyBank, 
  CreditCard, PieChart as PieChartIcon, Calendar, 
  ArrowRightLeft, DollarSign, List, Grid, Download, 
  FileSpreadsheet, Copy, Check, Share2, X, ChevronDown,
  BarChart3, Activity, Info, AlertCircle, BarChart as BarChartIcon,
  Sparkles, BrainCircuit, Target, ArrowUpRight, ArrowDownRight,
  Zap
} from 'lucide-react';
import { analyzeFinance } from '../services/geminiService';

interface FinanceTableProps {
  title: string;
  category: keyof Omit<FinanceData, 'dailyTransactions'>;
  colorClass: string;
  items: FinanceItem[];
  onUpdateItem: (category: keyof Omit<FinanceData, 'dailyTransactions'>, id: string, updates: Partial<FinanceItem>) => void;
  onRemoveItem: (category: keyof Omit<FinanceData, 'dailyTransactions'>, id: string) => void;
  onAddItem: (category: keyof Omit<FinanceData, 'dailyTransactions'>) => void;
}

const FinanceTable: React.FC<FinanceTableProps> = ({ title, category, colorClass, items, onUpdateItem, onRemoveItem, onAddItem }) => (
  <div className={`bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex-1`}>
    <div className={`${colorClass} p-3 text-center border-b border-slate-200 flex justify-between items-center px-4`}>
      <span className="font-black text-[10px] lg:text-xs">{title}</span>
      <button onClick={() => onAddItem(category)} className="bg-white/50 hover:bg-white p-1 rounded-md transition-colors no-print"><Plus size={14}/></button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-right text-[10px] min-w-[280px]">
        <thead>
          <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
            <th className="p-2">نام</th>
            <th className="p-2 text-center">بودجه</th>
            <th className="p-2 text-center">واقعی</th>
            <th className="w-8"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {items.map(item => {
            const isOverBudget = item.budget > 0 && item.actual > item.budget;
            return (
              <tr key={item.id} className="group hover:bg-slate-50">
                <td className="p-2">
                  <input 
                    type="text" 
                    value={item.label} 
                    onChange={e => onUpdateItem(category, item.id, { label: e.target.value })}
                    placeholder="..."
                    className="w-full bg-transparent border-none p-0 outline-none text-slate-700 font-bold text-[9px] lg:text-[10px]"
                  />
                </td>
                <td className="p-2">
                  <input 
                    type="number" 
                    value={item.budget === 0 ? '' : item.budget} 
                    onChange={e => onUpdateItem(category, item.id, { budget: e.target.value === '' ? 0 : Number(e.target.value) })}
                    className="w-full bg-transparent border-none p-0 text-center outline-none text-slate-400 [appearance:textfield]"
                  />
                </td>
                <td className="p-2">
                  <input 
                    type="number" 
                    value={item.actual === 0 ? '' : item.actual} 
                    onChange={e => onUpdateItem(category, item.id, { actual: e.target.value === '' ? 0 : Number(e.target.value) })}
                    className={`w-full bg-transparent border-none p-0 text-center outline-none font-black text-slate-800 [appearance:textfield] ${isOverBudget ? 'text-rose-600' : ''}`}
                  />
                  {isOverBudget && <div className="text-[7px] text-rose-500 font-black text-center mt-0.5 animate-pulse">مازاد بودجه!</div>}
                </td>
                <td className="p-2 text-center no-print">
                  <button onClick={() => onRemoveItem(category, item.id)} className="lg:opacity-0 group-hover:opacity-100 text-rose-300 hover:text-rose-500 transition-opacity"><Trash2 size={12}/></button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

interface FinanceDashboardProps {
  data: FinanceData;
  onUpdate: (data: FinanceData) => void;
}

const FinanceDashboard: React.FC<FinanceDashboardProps> = ({ data, onUpdate }) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'monthly'>('daily');
  const [showReport, setShowReport] = useState(false);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [copyStatus, setCopyStatus] = useState(false);

  const stats = useMemo(() => {
    const calculateTotal = (items: FinanceItem[]) => 
      items.reduce((acc, item) => ({
        budget: acc.budget + (Number(item.budget) || 0),
        actual: acc.actual + (Number(item.actual) || 0)
      }), { budget: 0, actual: 0 });

    const dailyTotal = (data.dailyTransactions || []).reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const totals = {
      income: calculateTotal(data.income),
      expenses: calculateTotal(data.expenses),
      bills: calculateTotal(data.bills),
      debt: calculateTotal(data.debt),
      savings: calculateTotal(data.savings),
    };

    const totalFixedExpenses = totals.expenses.actual + totals.bills.actual + totals.debt.actual;
    const totalActualExpenses = totalFixedExpenses + totals.savings.actual + dailyTotal;
    const remaining = totals.income.actual - totalActualExpenses;
    
    // Calculate Savings Rate
    const savingsRate = totals.income.actual > 0 ? (totals.savings.actual / totals.income.actual) * 100 : 0;

    // Aggregation for Bar Chart
    const categoryMap: Record<string, { actual: number, budget: number }> = {};
    
    (data.dailyTransactions || []).forEach(t => {
      const cat = t.category || 'متفرقه';
      if (!categoryMap[cat]) categoryMap[cat] = { actual: 0, budget: 0 };
      categoryMap[cat].actual += Number(t.amount) || 0;
    });
    
    // Add monthly actuals vs budgets
    data.expenses.forEach(i => {
      const label = i.label || 'هزینه ثابت';
      if (!categoryMap[label]) categoryMap[label] = { actual: 0, budget: 0 };
      categoryMap[label].actual += Number(i.actual) || 0;
      categoryMap[label].budget += Number(i.budget) || 0;
    });

    const sortedCategories = Object.entries(categoryMap)
      .sort(([, a], [, b]) => b.actual - a.actual)
      .slice(0, 5);

    const maxVal = sortedCategories.length > 0 ? Math.max(...sortedCategories.map(c => Math.max(c[1].actual, c[1].budget))) : 1;

    return { totals, dailyTotal, totalFixedExpenses, totalActualExpenses, remaining, sortedCategories, maxVal, savingsRate };
  }, [data]);

  const { totals, dailyTotal, totalActualExpenses, remaining, sortedCategories, maxVal, savingsRate } = stats;

  const handleAiAnalysis = async () => {
    setIsAiAnalyzing(true);
    const summary = `درآمد: ${totals.income.actual}، کل مخارج: ${totalActualExpenses}، پس‌انداز: ${totals.savings.actual}، مانده: ${remaining}. بیشترین خرج در دسته ${sortedCategories[0]?.[0] || 'نامشخص'} بوده است.`;
    const advice = await analyzeFinance(summary);
    setAiAdvice(advice);
    setIsAiAnalyzing(false);
  };

  const updateItem = (category: keyof Omit<FinanceData, 'dailyTransactions'>, id: string, updates: Partial<FinanceItem>) => {
    onUpdate({ ...data, [category]: data[category].map(item => item.id === id ? { ...item, ...updates } : item) });
  };

  const removeItem = (category: keyof Omit<FinanceData, 'dailyTransactions'>, id: string) => {
    onUpdate({ ...data, dailyTransactions: data.dailyTransactions, [category]: data[category].filter(item => item.id !== id) });
  };

  const addItem = (category: keyof Omit<FinanceData, 'dailyTransactions'>) => {
    const newItem: FinanceItem = { id: Math.random().toString(36).substr(2, 9), label: '', budget: 0, actual: 0 };
    onUpdate({ ...data, [category]: [...data[category], newItem] });
  };

  const addTransaction = () => {
    const newT: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      dayIndex: new Date().getDay() === 6 ? 0 : (new Date().getDay() + 1) % 7,
      label: '', amount: 0, category: 'خوراک'
    };
    onUpdate({ ...data, dailyTransactions: [newT, ...(data.dailyTransactions || [])] });
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    onUpdate({ ...data, dailyTransactions: data.dailyTransactions.map(t => t.id === id ? { ...t, ...updates } : t) });
  };

  const removeTransaction = (id: string) => {
    onUpdate({ ...data, dailyTransactions: data.dailyTransactions.filter(t => t.id !== id) });
  };

  const exportToCSV = () => {
    const rows = [
      ['دسته', 'عنوان', 'بودجه', 'واقعی'],
      ...data.income.map(i => ['درآمد', i.label, i.budget, i.actual]),
      ...data.expenses.map(i => ['هزینه', i.label, i.budget, i.actual]),
      ...data.dailyTransactions.map(t => ['تراکنش', t.label, 0, t.amount])
    ];
    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `finance_report_${new Date().getTime()}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Header & AI Trigger */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
         <div className="flex items-center gap-3">
           <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-xl shadow-indigo-100">
             <Wallet size={22} />
           </div>
           <div>
             <h2 className="text-sm font-black text-slate-800">داشبورد مدیریت هوشمند منابع</h2>
             <p className="text-[10px] font-bold text-slate-400">تحلیل، بودجه‌بندی و پیش‌بینی با AI</p>
           </div>
         </div>
         <button 
           onClick={() => { setShowReport(true); if(!aiAdvice) handleAiAnalysis(); }}
           className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg active:scale-95 no-print"
         >
           <Sparkles size={16} /> تحلیل هوشمند Gemini
         </button>
      </div>

      {/* Advanced AI Report Modal */}
      {showReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md no-print animate-in fade-in">
          <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-3 text-indigo-600">
                <BrainCircuit size={24} className="animate-pulse" />
                <h3 className="text-sm font-black tracking-tight">پنل آنالیز جامع وضعیت مالی</h3>
              </div>
              <button onClick={() => setShowReport(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-8 no-scrollbar">
              {/* Savings Rate Gauge Card */}
              <div className="bg-slate-900 rounded-[32px] p-6 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full -mr-24 -mt-24 blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
                <div className="flex justify-between items-center relative z-10">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black opacity-50 uppercase tracking-widest">نرخ پس‌انداز واقعی</p>
                    <div className="text-4xl font-black flex items-baseline gap-1">
                      {savingsRate.toFixed(1)}<span className="text-xs opacity-60">%</span>
                    </div>
                  </div>
                  <div className={`p-4 rounded-3xl backdrop-blur-md ${savingsRate >= 20 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    <Target size={28} />
                  </div>
                </div>
                <div className="mt-8 space-y-2">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>پیشرفت به سمت هدف ۲۰٪</span>
                    <span className="opacity-50">{savingsRate.toFixed(0)} / ۲۰</span>
                  </div>
                  <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-[1.5s] ease-out ${savingsRate >= 20 ? 'bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)]' : 'bg-indigo-400'}`} 
                      style={{ width: `${Math.min(100, (savingsRate / 20) * 100)}%` }}
                    ></div>
                  </div>
                </div>
                <p className="mt-4 text-[9px] font-bold opacity-60 italic">
                  {savingsRate >= 20 ? "فوق‌العاده! شما از استانداردهای جهانی مدیریت مالی فراتر رفته‌اید." : "پیشنهاد می‌شود نرخ پس‌انداز خود را به حداقل ۲۰٪ از درآمد برسانید."}
                </p>
              </div>

              {/* AI Insights & Advice */}
              <div className="bg-indigo-50/50 border-2 border-dashed border-indigo-100 rounded-[32px] p-6 space-y-4 relative">
                <div className="flex items-center gap-2 text-indigo-700">
                  <Zap size={18} className="fill-indigo-700" />
                  <h4 className="text-[11px] font-black uppercase tracking-wider">توصیه‌های اختصاصی هوش مصنوعی</h4>
                </div>
                {isAiAnalyzing ? (
                  <div className="flex flex-col items-center py-6 gap-3">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[10px] font-black text-indigo-400 animate-pulse">در حال تحلیل الگوهای مصرفی شما...</p>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-700 leading-loose font-bold whitespace-pre-wrap animate-in slide-in-from-bottom-2">
                    {aiAdvice}
                  </div>
                )}
              </div>

              {/* Enhanced Chart Section */}
              <div className="space-y-6">
                 <h4 className="text-[11px] font-black text-slate-400 flex items-center gap-2 uppercase tracking-widest border-b border-slate-100 pb-2">
                   <BarChartIcon size={14} className="text-indigo-500" /> مقایسه مخارج بر اساس دسته‌بندی
                 </h4>
                 
                 <div className="flex items-end justify-around h-60 gap-4 px-4 pt-10 border-b border-slate-100 pb-6 bg-slate-50/30 rounded-[40px]">
                   {sortedCategories.length > 0 ? sortedCategories.map(([name, data], i) => {
                     const actualHeight = (data.actual / maxVal) * 100;
                     const budgetHeight = data.budget > 0 ? (data.budget / maxVal) * 100 : 0;
                     const isOver = data.budget > 0 && data.actual > data.budget;

                     const colors = ['bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-pink-500', 'bg-rose-500'];

                     return (
                       <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                         {/* Details Tooltip */}
                         <div className="absolute bottom-full mb-4 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-slate-900 text-white text-[8px] font-bold px-3 py-2 rounded-2xl shadow-2xl pointer-events-none whitespace-nowrap z-30 flex flex-col gap-1 items-center scale-90 group-hover:scale-100">
                           <span className="text-emerald-400">واقعی: {data.actual.toLocaleString()}</span>
                           {data.budget > 0 && <span className="opacity-50">بودجه: {data.budget.toLocaleString()}</span>}
                         </div>
                         
                         <div className="w-full max-w-[44px] relative h-full flex flex-col justify-end">
                           {/* Actual Spending Bar */}
                           <div 
                             style={{ height: `${Math.max(10, actualHeight)}%` }}
                             className={`w-full ${isOver ? 'bg-rose-500 shadow-rose-200' : colors[i] + ' shadow-indigo-200'} rounded-t-2xl transition-all duration-[1.5s] cubic-bezier(0.17, 0.67, 0.83, 0.67) shadow-xl relative overflow-hidden group-hover:brightness-110`}
                           >
                             <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                           </div>

                           {/* Budget Indicator Line */}
                           {data.budget > 0 && (
                             <div 
                               className="absolute left-[-4px] right-[-4px] border-t-2 border-dashed border-slate-400/50 z-20" 
                               style={{ bottom: `${budgetHeight}%` }}
                               title={`سقف بودجه: ${data.budget}`}
                             />
                           )}
                         </div>
                         
                         <div className="mt-4 text-[10px] font-black text-slate-500 truncate w-full text-center group-hover:text-indigo-600 transition-colors">
                           {name}
                         </div>
                       </div>
                     );
                   }) : (
                     <div className="h-40 flex items-center justify-center text-slate-300 italic font-bold text-xs">اطلاعات کافی موجود نیست</div>
                   )}
                 </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-3">
              <button onClick={exportToCSV} className="bg-white border border-slate-200 text-slate-700 py-4 rounded-3xl text-[10px] font-black flex items-center justify-center gap-2 hover:shadow-md transition-all active:scale-95">
                <FileSpreadsheet size={16} className="text-emerald-500" /> استخراج گزارش Excel
              </button>
              <button onClick={() => setShowReport(false)} className="bg-indigo-600 text-white py-4 rounded-3xl text-[10px] font-black hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95">
                بستن و بازگشت
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4 no-print">
        {[
          { label: 'درآمد کل', value: totals.income.actual, icon: <ArrowUpRight size={14} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'هزینه کل', value: totals.expenses.actual + dailyTotal, icon: <ArrowDownRight size={14} />, color: 'text-rose-600', bg: 'bg-rose-50' },
          { label: 'قبوض ماهانه', value: totals.bills.actual, icon: <Receipt size={14} />, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'بدهی ها', value: totals.debt.actual, icon: <CreditCard size={14} />, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'پس انداز', value: totals.savings.actual, icon: <PiggyBank size={14} />, color: 'text-cyan-600', bg: 'bg-cyan-50' },
          { label: 'مانده نهایی', value: remaining, icon: <Wallet size={14} />, color: remaining >= 0 ? 'text-indigo-700' : 'text-rose-700', bg: remaining >= 0 ? 'bg-indigo-50' : 'bg-rose-50' }
        ].map((card, i) => (
          <div key={i} className={`${card.bg} p-4 rounded-[28px] border border-white shadow-sm flex flex-col items-center justify-center text-center transition-all hover:-translate-y-1 hover:shadow-md group`}>
            <div className={`mb-2 p-2 rounded-2xl bg-white shadow-sm transition-transform group-hover:scale-110 ${card.color}`}>{card.icon}</div>
            <span className="text-[9px] font-black text-slate-400 uppercase mb-1">{card.label}</span>
            <span className={`text-xs font-black ${card.color}`}>{card.value.toLocaleString()} <span className="text-[8px]">ت</span></span>
          </div>
        ))}
      </div>

      <div className="flex justify-center px-4 no-print">
        <div className="bg-slate-200 p-1 rounded-3xl flex gap-1 shadow-inner w-full max-w-sm">
          <button onClick={() => setActiveTab('daily')} className={`flex-1 py-3 rounded-2xl text-[10px] font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'daily' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><Receipt size={14} /> روزانه</button>
          <button onClick={() => setActiveTab('monthly')} className={`flex-1 py-3 rounded-2xl text-[10px] font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'monthly' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><Calendar size={14} /> ماهانه</button>
        </div>
      </div>

      {activeTab === 'daily' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[36px] shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2"><ArrowRightLeft size={18} className="text-indigo-500" /> تراکنش‌های هفته</h3>
              <button onClick={addTransaction} className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl font-bold text-[10px] hover:bg-indigo-700 shadow-lg active:scale-95 no-print"><Plus size={14} /> ثبت هزینه</button>
            </div>
            
            <div className="divide-y divide-slate-50 max-h-[500px] overflow-y-auto no-scrollbar">
              {(data.dailyTransactions || []).map(t => (
                <div key={t.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors group">
                   <select value={t.dayIndex} onChange={e => updateTransaction(t.id, { dayIndex: Number(e.target.value) })} className="bg-slate-100 px-3 py-2 rounded-xl text-[10px] font-black border-none focus:ring-1 focus:ring-indigo-300">
                     {WEEKDAY_NAMES_FA.map((name, i) => <option key={i} value={i}>{name}</option>)}
                   </select>
                   <div className="flex-1">
                      <input type="text" value={t.label} onChange={e => updateTransaction(t.id, { label: e.target.value })} placeholder="شرح..." className="w-full bg-transparent border-none p-0 outline-none font-bold text-slate-700 text-[11px]" />
                      <div className="text-[9px] font-bold text-indigo-400 mt-1">{t.category}</div>
                   </div>
                   <div className="flex items-center gap-3">
                      <input type="number" value={t.amount === 0 ? '' : t.amount} onChange={e => updateTransaction(t.id, { amount: e.target.value === '' ? 0 : Number(e.target.value) })} className="w-24 bg-indigo-50 px-2 py-2 rounded-xl text-center outline-none font-black text-indigo-600 text-[11px]" />
                      <button onClick={() => removeTransaction(t.id)} className="opacity-0 group-hover:opacity-100 text-rose-300 hover:text-rose-500 transition-all p-1"><Trash2 size={16}/></button>
                   </div>
                </div>
              ))}
              {(data.dailyTransactions || []).length === 0 && <div className="p-16 text-center text-slate-300 italic font-bold text-xs">هنوز تراکنشی ثبت نکرده‌اید</div>}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-indigo-600 rounded-[36px] p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden h-full">
               <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16 blur-2xl"></div>
               <h3 className="text-[10px] font-black opacity-70 mb-2 flex items-center gap-2 tracking-widest uppercase"><Activity size={14}/> حجم مخارج هفته</h3>
               <div className="text-3xl font-black mb-8">{dailyTotal.toLocaleString()} <span className="text-xs font-bold opacity-60">تومان</span></div>
               <div className="space-y-5">
                 {WEEKDAY_NAMES_FA.map((name, i) => {
                   const daySum = (data.dailyTransactions || []).filter(t => t.dayIndex === i).reduce((s, t) => s + (Number(t.amount) || 0), 0);
                   const dayPercent = dailyTotal > 0 ? (daySum / dailyTotal) * 100 : 0;
                   if (daySum === 0) return null;
                   return (
                     <div key={i} className="space-y-2">
                       <div className="flex justify-between text-[10px] font-black tracking-tight">
                         <span>{name}</span>
                         <span className="opacity-70">{daySum.toLocaleString()}</span>
                       </div>
                       <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                         <div className="h-full bg-white transition-all duration-1000 ease-out" style={{ width: `${dayPercent}%` }}></div>
                       </div>
                     </div>
                   )
                 })}
               </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FinanceTable title="درآمدها" category="income" colorClass="bg-emerald-100 text-emerald-800" items={data.income} onUpdateItem={updateItem} onRemoveItem={removeItem} onAddItem={addItem} />
          <FinanceTable title="هزینه‌های ثابت" category="expenses" colorClass="bg-rose-100 text-rose-800" items={data.expenses} onUpdateItem={updateItem} onRemoveItem={removeItem} onAddItem={addItem} />
          <FinanceTable title="قبوض و اقساط" category="bills" colorClass="bg-indigo-100 text-indigo-800" items={data.bills} onUpdateItem={updateItem} onRemoveItem={removeItem} onAddItem={addItem} />
          <FinanceTable title="بدهی‌ها" category="debt" colorClass="bg-amber-100 text-amber-800" items={data.debt} onUpdateItem={updateItem} onRemoveItem={removeItem} onAddItem={addItem} />
          <FinanceTable title="پس‌انداز" category="savings" colorClass="bg-cyan-100 text-cyan-800" items={data.savings} onUpdateItem={updateItem} onRemoveItem={removeItem} onAddItem={addItem} />
        </div>
      )}
    </div>
  );
};

export default FinanceDashboard;
