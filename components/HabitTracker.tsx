
import React from 'react';
import { Plus, Trash2, Activity, TrendingUp } from 'lucide-react';
import { Habit, WEEKDAY_NAMES_FA } from '../types';

interface HabitTrackerProps {
  habits: Habit[];
  onUpdate: (habits: Habit[]) => void;
}

const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, onUpdate }) => {
  const toggleCheck = (habitId: string, dayIdx: number) => {
    onUpdate(habits.map(h => {
      if (h.id === habitId) {
        const newChecks = [...(h.checks || Array(7).fill(false))];
        newChecks[dayIdx] = !newChecks[dayIdx];
        return { ...h, checks: newChecks };
      }
      return h;
    }));
  };

  const removeHabit = (id: string) => onUpdate(habits.filter(h => h.id !== id));
  
  const addHabit = () => {
    onUpdate([...habits, { id: Math.random().toString(36).substr(2, 9), name: 'عادت جدید', checks: Array(7).fill(false) }]);
  };

  // محاسبات پیشرفت کلی
  const totalChecks = habits.reduce((acc, h) => acc + (h.checks?.filter(c => c).length || 0), 0);
  const totalPossible = habits.length * 7;
  const progress = totalPossible > 0 ? Math.round((totalChecks / totalPossible) * 100) : 0;

  // محاسبات پیشرفت روزانه برای نمودار
  const dailyProgress = Array.from({ length: 7 }).map((_, dayIdx) => {
    if (habits.length === 0) return 0;
    const completedOnDay = habits.filter(h => h.checks?.[dayIdx]).length;
    return (completedOnDay / habits.length) * 100;
  });

  const dayInitials = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#F9FBE7] py-2 text-center font-black text-[11px] rounded-2xl border border-[#E6EE9C] flex justify-between px-3 items-center text-lime-900 shadow-sm">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-lime-600" />
          <span>عادات هفتگی</span>
        </div>
        <button onClick={addHabit} className="bg-white/60 hover:bg-white p-1 rounded-lg transition-all text-emerald-600 shadow-sm"><Plus size={14}/></button>
      </div>

      {/* Daily Momentum Chart */}
      <div className="bg-slate-50/50 p-4 rounded-3xl border border-slate-100">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={12} className="text-indigo-500" />
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">نمودار مومنتوم هفته</span>
        </div>
        <div className="flex items-end justify-between h-20 gap-2 px-1">
          {dailyProgress.map((percent, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
              <div className="relative w-full flex justify-center h-full items-end">
                {/* Tooltip on hover */}
                <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[8px] px-2 py-1 rounded-md pointer-events-none z-10 whitespace-nowrap">
                   {Math.round(percent)}%
                </div>
                {/* Bar */}
                <div 
                  style={{ height: `${Math.max(5, percent)}%` }}
                  className={`w-full max-w-[12px] rounded-t-full transition-all duration-700 ease-out shadow-sm ${
                    percent === 100 ? 'bg-emerald-500' : 
                    percent > 50 ? 'bg-indigo-400' : 
                    percent > 0 ? 'bg-indigo-200' : 'bg-slate-200'
                  }`}
                />
              </div>
              <span className={`text-[8px] font-black ${percent > 0 ? 'text-indigo-600' : 'text-slate-300'}`}>
                {dayInitials[i]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Habits Table */}
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-center">
          <thead>
            <tr className="text-[8px] font-black text-slate-400">
              <th className="text-right pb-3">عادت</th>
              {dayInitials.map((initial, i) => <th key={i} className="pb-3">{initial}</th>)}
              <th className="pb-3"></th>
            </tr>
          </thead>
          <tbody>
            {habits.map((habit) => (
              <tr key={habit.id} className="group border-b border-slate-50 last:border-none">
                <td className="text-right py-2">
                  <input 
                    type="text" 
                    value={habit.name} 
                    onChange={e => onUpdate(habits.map(h => h.id === habit.id ? { ...h, name: e.target.value } : h))}
                    className="w-20 bg-transparent border-none text-[10px] outline-none text-slate-600 font-bold focus:text-indigo-600 transition-colors"
                  />
                </td>
                {Array.from({ length: 7 }).map((_, i) => (
                  <td key={i} className="px-0.5">
                    <div className="flex justify-center">
                      <input
                        type="checkbox"
                        checked={habit.checks?.[i] || false}
                        onChange={() => toggleCheck(habit.id, i)}
                        className="w-3.5 h-3.5 rounded-md border-slate-200 text-emerald-500 focus:ring-emerald-500 cursor-pointer transition-all"
                      />
                    </div>
                  </td>
                ))}
                <td className="w-6">
                  <button onClick={() => removeHabit(habit.id)} className="opacity-0 group-hover:opacity-100 text-rose-200 hover:text-rose-500 transition-all"><Trash2 size={12}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Overall Progress Bar */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex justify-between text-[9px] font-black text-slate-500 mb-2">
          <span className="flex items-center gap-1">تکمیل کل هفته:</span>
          <span className="text-indigo-600">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
          <div 
            className="h-full bg-gradient-to-l from-emerald-400 to-indigo-500 transition-all duration-1000 ease-out" 
            style={{ width: `${progress}%` }} 
          />
        </div>
      </div>
    </div>
  );
};

export default HabitTracker;
