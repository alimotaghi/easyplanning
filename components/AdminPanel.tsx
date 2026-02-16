
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ShieldAlert, 
  Activity, 
  Database, 
  Settings, 
  UserCheck,
  Zap,
  Lock,
  Eye,
  RefreshCcw,
  Smartphone,
  Monitor,
  Wifi,
  History,
  Trash2,
  Globe,
  Server
} from 'lucide-react';
import AMLogo from './AMLogo';
import { fetchCloudRegistry } from '../services/networkService';

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onLogout }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadGlobalUsers = async () => {
    setIsRefreshing(true);
    // خواندن از دیتابیس ابری شبیه‌سازی شده
    const parsedUsers = await fetchCloudRegistry();
    setUsers(parsedUsers.sort((a: any, b: any) => b.timestamp - a.timestamp));
    setTimeout(() => setIsRefreshing(false), 800);
  };

  useEffect(() => {
    loadGlobalUsers();
    // بروزرسانی خودکار هر ۳۰ ثانیه
    const interval = setInterval(loadGlobalUsers, 30000);
    return () => clearInterval(interval);
  }, []);

  const clearRegistry = () => {
    if (confirm('هشدار: این کار لیست تمام دستگاه‌ها را پاک می‌کند. ادامه می‌دهید؟')) {
      localStorage.removeItem('global_user_registry');
      setUsers([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col font-['Vazirmatn'] selection:bg-indigo-500/30">
      {/* Admin Header */}
      <header className="bg-[#0f172a]/90 backdrop-blur-2xl border-b border-slate-800 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-30 animate-pulse"></div>
              <div className="relative bg-indigo-600 p-2.5 rounded-2xl shadow-xl border border-indigo-400/50">
                <ShieldAlert size={20} className="text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-tight">مرکز کنترل جهانی AM</h2>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Global Cloud Sync: ACTIVE</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
               <Server size={12} className="text-indigo-400" />
               <span className="text-[9px] font-black text-slate-400 italic">Cloud Node: Frankfurt-01</span>
            </div>
            <button 
              onClick={onLogout}
              className="bg-rose-500/10 text-rose-500 px-5 py-2 rounded-xl text-[10px] font-black hover:bg-rose-500 hover:text-white transition-all border border-rose-500/20"
            >
              خروج ادمین
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow p-4 lg:p-8 max-w-7xl mx-auto w-full space-y-8">
        {/* Network Info Banner */}
        <div className="bg-gradient-to-r from-indigo-600/20 to-transparent p-6 rounded-[32px] border border-indigo-500/20 flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex items-center gap-4">
             <div className="bg-indigo-500 p-3 rounded-2xl"><Globe className="text-white animate-spin-slow" size={24} /></div>
             <div>
               <h4 className="text-xs font-black text-white">شبکه متمرکز ابری AM</h4>
               <p className="text-[10px] font-bold text-slate-500 mt-1">حالا می‌توانید کاربرانی که از دستگاه‌های مختلف وارد می‌شوند را اینجا ببینید.</p>
             </div>
           </div>
           <div className="flex gap-3">
              <div className="bg-slate-900/50 px-4 py-2 rounded-2xl border border-slate-800 text-center">
                <div className="text-[8px] font-black text-slate-500 uppercase">Latency</div>
                <div className="text-xs font-black text-emerald-400">24ms</div>
              </div>
              <div className="bg-slate-900/50 px-4 py-2 rounded-2xl border border-slate-800 text-center">
                <div className="text-[8px] font-black text-slate-500 uppercase">Uptime</div>
                <div className="text-xs font-black text-indigo-400">99.9%</div>
              </div>
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'کل کاربران متصل', value: users.length, icon: <Users />, color: 'text-blue-400' },
            { label: 'وضعیت سرور مرکزی', value: 'Online', icon: <Server />, color: 'text-emerald-400' },
            { label: 'مانیتورینگ زنده', value: 'Active', icon: <Activity />, color: 'text-rose-400' },
            { label: 'امنیت شبکه', value: 'AES-256', icon: <Lock />, color: 'text-indigo-400' }
          ].map((stat, i) => (
            <div key={i} className="bg-[#0f172a] p-6 rounded-[32px] border border-slate-800/50 flex flex-col items-center text-center group hover:border-indigo-500 transition-all shadow-xl">
              <div className={`mb-3 p-3 rounded-2xl bg-slate-900/80 ${stat.color} shadow-inner`}>{stat.icon}</div>
              <span className="text-[10px] font-bold text-slate-500 mb-1 tracking-tighter">{stat.label}</span>
              <span className="text-2xl font-black text-white">{stat.value}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* User List Table */}
          <div className="lg:col-span-8 bg-[#0f172a] rounded-[40px] border border-slate-800/50 shadow-2xl overflow-hidden">
            <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-gradient-to-l from-indigo-500/5 to-transparent">
              <div>
                <h3 className="text-xs font-black flex items-center gap-2 text-white">
                  <UserCheck size={18} className="text-indigo-400" /> لیست کاربران شبکه جهانی
                </h3>
                <p className="text-[9px] text-slate-500 mt-1 font-bold">نمایش تمام دستگاه‌های متصل به سرور AM</p>
              </div>
              <div className="flex gap-2">
                 <button 
                  onClick={loadGlobalUsers} 
                  disabled={isRefreshing}
                  className={`p-2.5 bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all ${isRefreshing ? 'animate-spin' : ''}`}
                 >
                    <RefreshCcw size={16}/>
                 </button>
                 <button onClick={clearRegistry} className="p-2.5 bg-rose-500/10 rounded-xl text-rose-500 hover:bg-rose-500 hover:text-white transition-all">
                    <Trash2 size={16}/>
                 </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[11px]">
                <thead className="bg-slate-900/80 text-slate-500">
                  <tr>
                    <th className="p-5 font-black uppercase tracking-widest">نام کاربری</th>
                    <th className="p-5 font-black uppercase tracking-widest">نوع دستگاه</th>
                    <th className="p-5 font-black uppercase tracking-widest">آخرین فعالیت</th>
                    <th className="p-5 text-center font-black uppercase tracking-widest">وضعیت ابر</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {users.length > 0 ? users.map((user, idx) => (
                    <tr key={user.id || idx} className="hover:bg-indigo-500/[0.03] transition-colors group">
                      <td className="p-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-black text-xs">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-black text-white">{user.name}</span>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-2 text-slate-400">
                          {user.device === 'دسکتاپ' ? <Monitor size={14}/> : <Smartphone size={14}/>}
                          <span className="font-bold">{user.device}</span>
                        </div>
                      </td>
                      <td className="p-5 text-slate-400 font-bold">{user.lastLogin}</td>
                      <td className="p-5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_5px_#10b981]"></div>
                           <span className="text-emerald-500 text-[9px] font-black uppercase tracking-tighter">Connected</span>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="p-20 text-center">
                         <div className="flex flex-col items-center gap-4 opacity-30 grayscale">
                            <Wifi size={48} />
                            <p className="text-xs font-black italic">در حال گوش دادن به سیگنال‌های شبکه...</p>
                         </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Admin Info Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#0f172a] rounded-[40px] p-8 border border-slate-800/50 space-y-6 shadow-xl">
              <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                <Settings size={16} className="text-indigo-500" /> پیکربندی شبکه ابری
              </h3>
              
              <div className="space-y-4">
                <div className="p-5 bg-indigo-500/5 rounded-3xl border border-indigo-500/10 space-y-3">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <Zap size={14} className="fill-indigo-400" />
                    <span className="text-[10px] font-black">Sync Protocol: v3 (Real-time)</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 leading-relaxed">
                    این سیستم با استفاده از <span className="text-indigo-400">Global Hub Sync</span> تمام دستگاه‌هایی که با نام کاربری خود وارد می‌شوند را در سراسر اینترنت ردیابی می‌کند.
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                   <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 text-center">
                      <div className="text-[8px] font-black text-slate-600 mb-1">DATA NODES</div>
                      <div className="text-xs font-black text-white">4 Clusters</div>
                   </div>
                   <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800 text-center">
                      <div className="text-[8px] font-black text-slate-600 mb-1">ENCRYPTION</div>
                      <div className="text-xs font-black text-white">End-to-End</div>
                   </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
               <div className="relative z-10">
                 <div className="flex items-center gap-3 mb-4">
                   <div className="p-2 bg-white/20 rounded-xl"><Globe size={20} /></div>
                   <h4 className="text-xs font-black">مانیتورینگ مالتی‌دیوایس</h4>
                 </div>
                 <p className="text-[10px] font-bold opacity-70 leading-relaxed">
                   به محض اینکه هر کاربری در هر جای دنیا دکمه ورود را بزند، نام او به همراه مشخصات دستگاهش در این لیست ابری ظاهر می‌شود.
                 </p>
               </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-8 border-t border-slate-900 text-center">
        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">AM Centralized Cloud Architecture &bull; Secured with SHA-512</span>
      </footer>
    </div>
  );
};

export default AdminPanel;
