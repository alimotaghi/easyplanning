
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Save, 
  Trash2, 
  Sparkles,
  Quote,
  LayoutDashboard,
  CalendarDays,
  CircleDollarSign,
  CloudCheck,
  FileText,
  LogOut
} from 'lucide-react';
import { WeekData, DayData, FinanceData } from './types';
import { getStartOfWeek, formatDateFA, getWeekRangeKey } from './utils/dateUtils';
import DayCard from './components/DayCard';
import HabitTracker from './components/HabitTracker';
import Dashboard from './components/Dashboard';
import FinanceDashboard from './components/FinanceDashboard';
import PersianCalendar from './components/PersianCalendar';
import AMLogo from './components/AMLogo';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import { getMotivationalQuote } from './services/geminiService';

const DEFAULT_FINANCE_DATA: FinanceData = {
  income: [{ id: '1', label: 'حقوق/درآمد', budget: 0, actual: 0 }],
  expenses: [{ id: '1', label: 'اجاره/هزینه ثابت', budget: 0, actual: 0 }],
  bills: [],
  debt: [],
  savings: [],
  dailyTransactions: []
};

const DEFAULT_WEEK_DATA: WeekData = {
  quote: "تلاش امروز، آرامش فرداست.",
  reminders: [],
  habits: [
    { id: '1', name: 'ورزش روزانه', checks: Array(7).fill(false) },
    { id: '2', name: 'مطالعه کتاب', checks: Array(7).fill(false) },
    { id: '3', name: 'نوشیدن آب کافی', checks: Array(7).fill(false) }
  ],
  assignments: [],
  finance: DEFAULT_FINANCE_DATA,
  days: {}
};

const createInitialDay = (): DayData => ({
  priorities: ['', '', '', '', ''],
  events: [],
  tasks: []
});

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<'user' | 'admin'>('user');
  const [currentUser, setCurrentUser] = useState<string>('');
  const [view, setView] = useState<'planner' | 'dashboard' | 'finance'>('planner');
  const [weekOffset, setWeekOffset] = useState(0);
  const [data, setData] = useState<WeekData>(DEFAULT_WEEK_DATA);
  const [isSaving, setIsSaving] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>('');

  const weekKey = getWeekRangeKey(weekOffset);

  // بررسی وضعیت ورود در زمان بارگذاری برنامه
  useEffect(() => {
    const session = sessionStorage.getItem('is_logged_in');
    const role = sessionStorage.getItem('user_role') as 'user' | 'admin';
    const savedUser = localStorage.getItem('app_user');
    
    if (session === 'true') {
      setIsAuthenticated(true);
      setUserRole(role || 'user');
      if (role === 'admin') {
        setCurrentUser('مدیر ارشد');
      } else if (savedUser) {
        const user = JSON.parse(savedUser);
        setCurrentUser(user.username);
      }
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || userRole === 'admin') return;

    const saved = localStorage.getItem(weekKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setData({ 
          ...DEFAULT_WEEK_DATA, 
          ...parsed,
          finance: { ...DEFAULT_FINANCE_DATA, ...parsed.finance },
          days: parsed.days || {}
        });
      } catch (e) {
        setData(DEFAULT_WEEK_DATA);
      }
    } else {
      setData(DEFAULT_WEEK_DATA);
    }
    setLastSavedTime(new Date().toLocaleTimeString('fa-IR'));
  }, [weekKey, isAuthenticated, userRole]);

  const saveData = useCallback(() => {
    if (!isAuthenticated || userRole === 'admin') return;
    setIsSaving(true);
    localStorage.setItem(weekKey, JSON.stringify(data));
    setTimeout(() => {
      setIsSaving(false);
      setLastSavedTime(new Date().toLocaleTimeString('fa-IR'));
    }, 500);
  }, [data, weekKey, isAuthenticated, userRole]);

  const handleLogin = (username: string) => {
    // تشخیص ادمین (در اینجا با یوزرنیم خاص)
    if (username === 'admin_master') {
      setUserRole('admin');
      setCurrentUser('مدیر ارشد');
      sessionStorage.setItem('user_role', 'admin');
    } else {
      setUserRole('user');
      setCurrentUser(username);
      sessionStorage.setItem('user_role', 'user');
    }
    
    setIsAuthenticated(true);
    sessionStorage.setItem('is_logged_in', 'true');
  };

  const handleLogout = () => {
    if (confirm('آیا قصد خروج از پنل را دارید؟')) {
      sessionStorage.removeItem('is_logged_in');
      sessionStorage.removeItem('user_role');
      setCurrentUser('');
      setIsAuthenticated(false);
      setUserRole('user');
      setView('planner');
    }
  };

  const updateDayData = (dayKey: string, dayData: DayData) => {
    setData(prev => ({
      ...prev,
      days: { ...prev.days, [dayKey]: dayData }
    }));
  };

  const generateAiQuote = async () => {
    setIsAiLoading(true);
    const allTasks = (Object.values(data.days) as DayData[]).flatMap(d => d.tasks.map(t => t.text)).filter(t => t);
    const quote = await getMotivationalQuote(allTasks);
    setData(prev => ({ ...prev, quote }));
    setIsAiLoading(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // اگر نقش ادمین است، پنل ادمین را نشان بده
  if (userRole === 'admin') {
    return <AdminPanel onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col animate-in fade-in duration-700">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
        <div className="max-w-[1600px] mx-auto px-4 lg:h-20 flex flex-col lg:flex-row items-center justify-between py-3 lg:py-0 gap-4">
          <div className="flex items-center justify-between w-full lg:w-auto gap-8">
            <div className="flex items-center gap-3">
              <AMLogo size={32} className="text-indigo-600 shadow-sm" />
              <div>
                <h1 className="text-sm lg:text-lg font-black text-slate-800">پلنر هوشمند <span className="text-indigo-600">{currentUser}</span></h1>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Smart Personal Assistant</p>
              </div>
            </div>
            
            <nav className="flex items-center bg-slate-100 p-1.5 rounded-2xl overflow-x-auto no-scrollbar">
              <button onClick={() => setView('planner')} className={`px-4 py-2 rounded-xl text-[10px] lg:text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap ${view === 'planner' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><CalendarDays size={16} /> پلنر</button>
              <button onClick={() => setView('dashboard')} className={`px-4 py-2 rounded-xl text-[10px] lg:text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap ${view === 'dashboard' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><LayoutDashboard size={16} /> تکالیف</button>
              <button onClick={() => setView('finance')} className={`px-4 py-2 rounded-xl text-[10px] lg:text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap ${view === 'finance' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><CircleDollarSign size={16} /> مالی</button>
            </nav>
          </div>

          <div className="flex items-center justify-between w-full lg:w-auto gap-4">
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-slate-200 text-[10px] font-black shadow-sm">
              <button onClick={() => setWeekOffset(prev => prev - 1)} className="p-1 hover:bg-slate-50 rounded-lg"><ChevronRight size={18} /></button>
              <span className="text-slate-600 min-w-[110px] text-center">{formatDateFA(getStartOfWeek(weekOffset))}</span>
              <button onClick={() => setWeekOffset(prev => prev + 1)} className="p-1 hover:bg-slate-50 rounded-lg"><ChevronLeft size={18} /></button>
            </div>
            
            <div className="flex items-center gap-2">
              <button onClick={saveData} title="ذخیره" className="bg-indigo-600 text-white p-3 rounded-2xl shadow-xl shadow-indigo-100 active:scale-95 transition-all">
                {isSaving ? <CloudCheck className="animate-bounce" size={20} /> : <Save size={20} />}
              </button>
              <button onClick={() => window.print()} title="چاپ" className="bg-white border border-slate-200 p-3 rounded-2xl text-slate-600 hover:bg-slate-50"><FileText size={20} /></button>
              <button onClick={handleLogout} title="خروج" className="bg-white border border-rose-100 p-3 rounded-2xl text-rose-500 hover:bg-rose-50 transition-colors"><LogOut size={20} /></button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 lg:p-8 max-w-[1800px] mx-auto w-full">
        {view === 'planner' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            <div className="xl:col-span-3 space-y-6">
              <div className="bg-indigo-600 rounded-[40px] p-8 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                <div className="flex items-center justify-between mb-6">
                  <AMLogo size={32} className="text-white/90" />
                  <Quote size={28} className="opacity-20" />
                </div>
                <p className="text-sm font-bold leading-relaxed relative z-10 italic">
                  {isAiLoading ? 'در حال تحلیل الگوهای شما...' : data.quote}
                </p>
                <button 
                  onClick={generateAiQuote}
                  disabled={isAiLoading}
                  className="mt-8 w-full py-3 bg-white/20 hover:bg-white/30 rounded-2xl text-[10px] font-black backdrop-blur-md flex items-center justify-center gap-2 no-print transition-all"
                >
                  <Sparkles size={14} /> تحلیل هوشمند Gemini
                </button>
              </div>

              <div className="bg-white rounded-[40px] p-6 border border-slate-100 shadow-sm">
                <HabitTracker 
                  habits={data.habits} 
                  onUpdate={(habits) => setData(prev => ({ ...prev, habits }))} 
                />
              </div>

              <div className="hidden lg:block no-print">
                <PersianCalendar />
              </div>
            </div>

            <div className="xl:col-span-9 flex flex-row overflow-x-auto gap-5 pb-6 no-scrollbar snap-x">
              {['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'].map((day, i) => {
                const date = new Date(getStartOfWeek(weekOffset));
                date.setDate(date.getDate() + i);
                const dayKey = `day_${i}`;
                const colors = [
                  'bg-rose-100/50 text-rose-800', 'bg-amber-100/50 text-amber-800', 'bg-emerald-100/50 text-emerald-800', 
                  'bg-indigo-100/50 text-indigo-800', 'bg-cyan-100/50 text-cyan-800', 'bg-violet-100/50 text-violet-800', 'bg-slate-100/50 text-slate-800'
                ];
                const dayEnNames = ['SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

                return (
                  <div key={day} className="snap-center min-w-[320px]">
                    <DayCard
                      dayName={day}
                      dayNameEn={dayEnNames[i]}
                      data={data.days[dayKey] || createInitialDay()}
                      date={date}
                      onUpdate={(d) => updateDayData(dayKey, d)}
                      colorClass={colors[i]}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === 'dashboard' && (
          <Dashboard 
            assignments={data.assignments} 
            onUpdate={(assignments) => setData(prev => ({ ...prev, assignments }))} 
          />
        )}

        {view === 'finance' && (
          <FinanceDashboard 
            data={data.finance} 
            onUpdate={(finance) => setData(prev => ({ ...prev, finance }))} 
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-50 p-4 no-print mt-auto">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center text-[9px] font-black text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span>آخرین همگام‌سازی: {lastSavedTime}</span>
          </div>
          <span className="opacity-60">توسعه یافته توسط تیم AM &copy; ۱۴۰۳</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
