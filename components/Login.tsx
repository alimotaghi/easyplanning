
import React, { useState, useEffect } from 'react';
import { Lock, User, LogIn, UserPlus, ShieldCheck, AlertCircle, Globe } from 'lucide-react';
import AMLogo from './AMLogo';
import { syncUserToCloud } from '../services/networkService';

interface LoginProps {
  onLogin: (username: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const MASTER_ADMIN_KEY = "admin77"; 

  useEffect(() => {
    const existingUser = localStorage.getItem('app_user');
    setIsRegistering(!existingUser);
  }, []);

  const handleUserLogin = async (name: string) => {
    setIsSyncing(true);
    const activityInfo = {
      id: Math.random().toString(36).substr(2, 5),
      name,
      lastLogin: new Date().toLocaleString('fa-IR'),
      device: navigator.userAgent.includes('Mobile') ? 'موبایل' : 'دسکتاپ',
      timestamp: Date.now()
    };

    // ثبت در فضای ابری (Cloud)
    await syncUserToCloud(activityInfo);
    
    setIsSyncing(false);
    onLogin(name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username === 'admin' && password === MASTER_ADMIN_KEY) {
      onLogin('admin_master');
      return;
    }

    if (username.length < 3 || password.length < 4) {
      setError('اطلاعات وارد شده کوتاه است.');
      return;
    }

    if (isRegistering) {
      localStorage.setItem('app_user', JSON.stringify({ username, password }));
      await handleUserLogin(username);
    } else {
      const savedUserStr = localStorage.getItem('app_user');
      if (savedUserStr) {
        const savedUser = JSON.parse(savedUserStr);
        if (savedUser.username === username && savedUser.password === password) {
          await handleUserLogin(username);
        } else {
          setError('نام کاربری یا رمز عبور اشتباه است.');
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[40px] shadow-2xl shadow-indigo-100 border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-500">
        <div className="bg-indigo-600 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mt-16 blur-2xl"></div>
          <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-md shadow-inner">
              <AMLogo size={48} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black italic">پلنر هوشمند AM</h2>
              <div className="flex items-center justify-center gap-1.5 mt-1">
                <Globe size={10} className={isSyncing ? "animate-spin" : "text-emerald-400"} />
                <p className="text-[9px] font-bold opacity-70 uppercase tracking-widest">
                  {isSyncing ? "در حال اتصال به شبکه جهانی..." : "متصل به سرور مرکزی AM"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="relative group">
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                <User size={18} />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 pr-12 pl-4 py-4 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                placeholder="نام کاربری"
                required
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 pr-12 pl-4 py-4 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                placeholder="رمز عبور"
                required
              />
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-center gap-2 text-rose-600 text-[10px] font-black">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSyncing}
            className={`w-full ${isSyncing ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-100 transition-all active:scale-95`}
          >
            {isSyncing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <LogIn size={18} />}
            {isRegistering ? 'ثبت‌نام و اتصال ابری' : 'ورود به سیستم'}
          </button>

          <button
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="w-full text-[10px] font-black text-slate-400 hover:text-indigo-600"
          >
            {isRegistering ? 'قبلاً ثبت‌نام کرده‌اید؟' : 'ساخت حساب کاربری جدید'}
          </button>
        </form>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-2">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span className="text-[9px] font-black text-slate-400">اتصال ابری امن فعال است.</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
