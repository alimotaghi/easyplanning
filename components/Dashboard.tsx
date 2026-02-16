
import React, { useState } from 'react';
import { Assignment, AssignmentStatus, AssignmentPriority, AssignmentType } from '../types';
import { Trash2, Plus, Calendar, Clock, AlertCircle, CheckCircle2, BarChart3, Filter, Tag, Bell, BellOff, MoreVertical } from 'lucide-react';

interface DashboardProps {
  assignments: Assignment[];
  onUpdate: (assignments: Assignment[]) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ assignments, onUpdate }) => {
  const [typeFilter, setTypeFilter] = useState<AssignmentType | 'all'>('all');
  
  const todayStr = new Date().toISOString().split('T')[0];

  const calculateRemainingDays = (dueDate: string) => {
    if (!dueDate) return 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dueDate);
    target.setHours(0, 0, 0, 0);
    
    const diffTime = target.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const stats = {
    total: assignments.length,
    completed: assignments.filter(a => a.status === 'ارسال شده').length,
    pending: assignments.filter(a => a.status !== 'ارسال شده').length,
    highPriority: assignments.filter(a => a.priority === 'زیاد' && a.status !== 'ارسال شده').length
  };

  const filteredAssignments = assignments.filter(a => typeFilter === 'all' || a.type === typeFilter);

  const addAssignment = () => {
    const newA: Assignment = {
      id: Math.random().toString(36).substr(2, 9),
      className: '',
      title: '',
      type: 'تکلیف',
      description: '',
      priority: 'متوسط',
      status: 'شروع نشده',
      dueDate: todayStr,
      deadlineTime: '23:59',
      grade: 'NA',
      reminderEnabled: false,
      reminderSent: false
    };
    onUpdate([newA, ...assignments]);
  };

  const updateAssignment = (id: string, updates: Partial<Assignment>) => {
    onUpdate(assignments.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const deleteAssignment = (id: string) => {
    if(confirm('تکلیف حذف شود؟')) onUpdate(assignments.filter(a => a.id !== id));
  };

  const toggleReminder = (id: string, current: boolean | undefined) => {
    updateAssignment(id, { reminderEnabled: !current, reminderSent: false });
    if (!current && "Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  };

  const assignmentTypes: (AssignmentType | 'all')[] = ['all', 'تکلیف', 'کوییز', 'امتحان', 'پروژه', 'کنفرانس', 'خواندن'];
  const selectableTypes: AssignmentType[] = ['تکلیف', 'کوییز', 'امتحان', 'پروژه', 'کنفرانس', 'خواندن'];
  const priorities: AssignmentPriority[] = ['زیاد', 'متوسط', 'کم'];
  const statuses: AssignmentStatus[] = ['شروع نشده', 'در حال انجام', 'ارسال شده', 'تعویق شده'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Stats Cards - Responsive Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        {[
          { label: 'کل تکالیف', value: stats.total, color: 'border-indigo-400', text: 'text-indigo-600' },
          { label: 'تکمیل شده', value: stats.completed, color: 'border-emerald-400', text: 'text-emerald-600' },
          { label: 'در انتظار', value: stats.pending, color: 'border-rose-400', text: 'text-rose-600' },
          { label: 'اولویت بالا', value: stats.highPriority, color: 'border-amber-400', text: 'text-amber-600' }
        ].map((s, i) => (
          <div key={i} className={`bg-white border-b-4 ${s.color} p-4 lg:p-5 rounded-2xl shadow-sm text-center transition-transform active:scale-95`}>
            <span className="text-[9px] lg:text-[10px] font-black text-slate-400 uppercase">{s.label}</span>
            <div className={`text-xl lg:text-2xl font-black ${s.text}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        {/* Header with Horizontal Filter */}
        <div className="p-4 lg:p-6 border-b border-slate-100 flex flex-col gap-4 bg-slate-50/30">
          <div className="flex items-center justify-between">
             <h2 className="text-sm font-black text-slate-800">داشبورد تکالیف</h2>
             <button onClick={addAssignment} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-indigo-700 shadow-lg active:scale-95 lg:px-5 lg:py-2.5">
                <Plus size={16} /> <span className="hidden sm:inline">افزودن تکلیف</span>
             </button>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-2 px-2">
            {assignmentTypes.map(type => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 rounded-full text-[9px] lg:text-[10px] font-black transition-all border whitespace-nowrap ${typeFilter === type ? 'bg-indigo-500 text-white border-indigo-500 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'}`}
              >
                {type === 'all' ? 'همه' : type}
              </button>
            ))}
          </div>
        </div>
        
        {/* Mobile-Friendly Card List (Hidden on Large Screens) */}
        <div className="block lg:hidden divide-y divide-slate-50 p-4 space-y-4">
          {filteredAssignments.map((item) => {
            const remaining = calculateRemainingDays(item.dueDate);
            return (
              <div key={item.id} className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 space-y-3 relative">
                 <div className="flex justify-between items-start">
                    <input 
                      type="text" 
                      value={item.className} 
                      onChange={e => updateAssignment(item.id, { className: e.target.value })} 
                      className="bg-transparent border-none p-0 focus:ring-0 outline-none font-black text-indigo-600 text-sm w-3/4" 
                      placeholder="نام درس..." 
                    />
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleReminder(item.id, item.reminderEnabled)} 
                        className={`p-1 transition-colors ${item.reminderEnabled ? 'text-indigo-600' : 'text-slate-300'}`}
                        title={item.reminderEnabled ? "یادآور فعال (۲۴ ساعت قبل)" : "فعال‌سازی یادآور"}
                      >
                        {item.reminderEnabled ? <Bell size={16} /> : <BellOff size={16} />}
                      </button>
                      <button onClick={() => deleteAssignment(item.id)} className="text-rose-300 hover:text-rose-500 p-1">
                        <Trash2 size={16} />
                      </button>
                    </div>
                 </div>
                 <input 
                    type="text" 
                    value={item.title} 
                    onChange={e => updateAssignment(item.id, { title: e.target.value })} 
                    className="w-full bg-transparent border-none p-0 focus:ring-0 outline-none text-xs text-slate-600 font-bold" 
                    placeholder="شرح تکلیف..." 
                 />
                 <div className="flex flex-wrap gap-2 pt-2">
                    <select 
                      value={item.priority} 
                      onChange={e => updateAssignment(item.id, { priority: e.target.value as AssignmentPriority })}
                      className={`px-2 py-1 rounded-lg text-[8px] font-black border-none outline-none ${
                        item.priority === 'زیاد' ? 'bg-rose-100 text-rose-600' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <select 
                      value={item.status} 
                      onChange={e => updateAssignment(item.id, { status: e.target.value as AssignmentStatus })}
                      className={`px-2 py-1 rounded-lg text-[8px] font-bold border-none outline-none ${
                        item.status === 'ارسال شده' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'
                      }`}
                    >
                      {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                 </div>
                 <div className="flex justify-between items-center pt-2 border-t border-slate-200/50">
                    <div className="flex items-center gap-1 text-slate-400 text-[9px] font-bold">
                       <Calendar size={12}/>
                       <input type="date" value={item.dueDate} onChange={e => updateAssignment(item.id, { dueDate: e.target.value })} className="bg-transparent border-none p-0 text-[10px] outline-none" />
                    </div>
                    <span className={`px-2 py-1 rounded-lg font-black text-[9px] ${remaining <= 1 && item.status !== 'ارسال شده' ? 'bg-rose-100 text-rose-600' : 'bg-slate-200 text-slate-500'}`}>
                      {remaining === 0 ? 'امروز' : remaining === 1 ? 'فردا' : `${remaining} روز`}
                    </span>
                 </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (Hidden on Mobile) */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <th className="p-4">نام درس</th>
                <th className="p-4">شرح تکلیف</th>
                <th className="p-4">نوع</th>
                <th className="p-4 text-center">اولویت</th>
                <th className="p-4 text-center">وضعیت</th>
                <th className="p-4">ددلاین</th>
                <th className="p-4 text-center">باقی‌مانده</th>
                <th className="p-4 w-16 text-center">یادآور</th>
                <th className="p-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredAssignments.map((item) => {
                const remaining = calculateRemainingDays(item.dueDate);
                return (
                  <tr key={item.id} className="hover:bg-slate-50 group transition-colors">
                    <td className="p-4">
                      <input type="text" value={item.className} onChange={e => updateAssignment(item.id, { className: e.target.value })} className="w-full bg-transparent border-none p-0 focus:ring-0 outline-none font-bold text-slate-700" placeholder="درس..." />
                    </td>
                    <td className="p-4">
                      <input type="text" value={item.title} onChange={e => updateAssignment(item.id, { title: e.target.value })} className="w-full bg-transparent border-none p-0 focus:ring-0 outline-none text-slate-500" placeholder="شرح..." />
                    </td>
                    <td className="p-4">
                      <select 
                        value={item.type} 
                        onChange={e => updateAssignment(item.id, { type: e.target.value as AssignmentType })}
                        className="bg-slate-100 px-2 py-1 rounded-lg text-[9px] font-black border-none outline-none focus:ring-1 focus:ring-indigo-300 cursor-pointer"
                      >
                        {selectableTypes.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </td>
                    <td className="p-4 text-center">
                      <select 
                        value={item.priority} 
                        onChange={e => updateAssignment(item.id, { priority: e.target.value as AssignmentPriority })}
                        className={`px-3 py-1 rounded-full text-[9px] font-black border-none outline-none focus:ring-1 focus:ring-indigo-300 cursor-pointer ${
                          item.priority === 'زیاد' ? 'bg-rose-100 text-rose-600' : 
                          item.priority === 'متوسط' ? 'bg-amber-100 text-amber-600' : 
                          'bg-emerald-100 text-emerald-600'
                        }`}
                      >
                        {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </td>
                    <td className="p-4 text-center">
                      <select 
                        value={item.status} 
                        onChange={e => updateAssignment(item.id, { status: e.target.value as AssignmentStatus })}
                        className={`px-3 py-1 rounded-full text-[9px] font-bold border-none outline-none focus:ring-1 focus:ring-indigo-300 cursor-pointer ${
                          item.status === 'ارسال شده' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 
                          item.status === 'در حال انجام' ? 'bg-indigo-50 text-indigo-600' :
                          'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <input type="date" value={item.dueDate} onChange={e => updateAssignment(item.id, { dueDate: e.target.value })} className="bg-transparent border-none text-[10px] outline-none font-bold text-slate-500" />
                        <input type="time" value={item.deadlineTime} onChange={e => updateAssignment(item.id, { deadlineTime: e.target.value })} className="bg-transparent border-none text-[9px] outline-none text-indigo-400 font-bold" />
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 rounded-lg font-black text-[9px] ${remaining <= 1 && item.status !== 'ارسال شده' ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-slate-50 text-slate-500'}`}>
                        {remaining === 0 ? 'امروز' : remaining === 1 ? 'فردا' : remaining < 0 ? 'گذشته' : `${remaining} روز`}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => toggleReminder(item.id, item.reminderEnabled)} 
                        className={`p-1.5 rounded-full transition-all ${item.reminderEnabled ? 'bg-indigo-100 text-indigo-600 scale-110' : 'bg-slate-100 text-slate-300 hover:text-slate-500'}`}
                        title={item.reminderEnabled ? "یادآور فعال (۲۴ ساعت قبل)" : "فعال‌سازی یادآور"}
                      >
                        {item.reminderEnabled ? <Bell size={14} /> : <BellOff size={14} />}
                      </button>
                    </td>
                    <td className="p-4">
                      <button onClick={() => deleteAssignment(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredAssignments.length === 0 && (
          <div className="p-16 text-center text-slate-300 font-bold italic">لیست تکالیف خالی است</div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
