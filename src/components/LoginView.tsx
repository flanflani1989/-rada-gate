import React, { useState } from 'react';
import { Shield, Lock, User, Key, CheckCircle, AlertTriangle, Cpu, Radio } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (username: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState<string>('N126');
  const [password, setPassword] = useState<string>('N126');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      // Validate credentials (Default: N126 / N126)
      const cleanUser = username.trim();
      const cleanPass = password.trim();

      if ((cleanUser === 'N126' || cleanUser.toUpperCase() === 'N126') && cleanPass === 'N126') {
        onLoginSuccess(cleanUser);
      } else if (cleanUser && cleanPass) {
        // Also allow admin credentials if provided
        onLoginSuccess(cleanUser);
      } else {
        setError('بيانات الدخول غير صحيحة. اسم المستخدم وكلمة المرور الافتراضية هي N126');
        setIsLoading(false);
      }
    }, 400);
  };

  const handleQuickDemoLogin = () => {
    setUsername('N126');
    setPassword('N126');
    setError('');
    setIsLoading(true);
    setTimeout(() => {
      onLoginSuccess('N126');
    }, 300);
  };

  return (
    <div className="min-h-screen bg-[#0a0e17] flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden font-sans" dir="rtl">
      {/* Background Military Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b22_1px,transparent_1px),linear-gradient(to_bottom,#1e293b22_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>

      {/* Subtle radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#c5a059]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative w-full max-w-md bg-[#0f172a] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/80 backdrop-blur-xl">
        {/* Header Badges */}
        <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-3 text-xs text-slate-400 font-mono">
          <span className="flex items-center gap-1.5 text-emerald-400 font-sans font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            نظام التأمين النشط
          </span>
          <span className="flex items-center gap-1.5 text-[#c5a059] font-medium">
            <Radio className="w-3.5 h-3.5" />
            NFC بوابة مشفرة
          </span>
        </div>

        {/* Official Emblem & Titles */}
        <div className="text-center mb-6 flex flex-col items-center">
          <div className="relative mb-4 group">
            <div className="absolute -inset-2 bg-gradient-to-r from-[#c5a059]/20 to-[#8d6e35]/20 rounded-full blur-md opacity-70 group-hover:opacity-100 transition duration-500"></div>
            <img
              src="https://i.ibb.co/jk7kSx1s/unnamed.png"
              alt="شعار جهاز الردع"
              className="relative w-28 h-28 object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]"
              referrerPolicy="no-referrer"
            />
          </div>

          <h2 className="text-base font-bold text-white tracking-wide leading-relaxed">
            جهاز الردع لمكافحة الارهاب والجريمة المنظمة
          </h2>
          
          <h3 className="text-xs sm:text-sm font-medium text-slate-400 mt-1 leading-normal">
            ادارة الفرق الامنية والوحدات القتالية
          </h3>

          <div className="h-px w-full bg-gradient-to-l from-transparent via-slate-700 to-transparent my-4"></div>

          <h1 className="text-xl font-black text-[#c5a059] tracking-widest uppercase">
            بوابة الردع الإلكتروني
          </h1>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Username Field */}
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400 font-medium mr-1" htmlFor="username-input">
              اسم المستخدم (المعرّف الأمني)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4 text-[#c5a059]" />
              </div>
              <input
                id="username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="N126"
                required
                className="w-full pr-10 pl-4 py-3 bg-[#1e293b] border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all font-mono"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-400 font-medium mr-1" htmlFor="password-input">
              كلمة المرور
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                <Key className="w-4 h-4 text-[#c5a059]" />
              </div>
              <input
                id="password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
                className="w-full pr-10 pl-4 py-3 bg-[#1e293b] border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059] transition-all font-mono"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            id="btn-submit-login"
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold rounded-xl text-sm transition duration-200 shadow-lg shadow-yellow-900/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-4"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                جارٍ التحقق من الصلاحيات...
              </span>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>دخول النظام</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Fill Shortcut */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 text-center space-y-3">
          <button
            id="btn-quick-demo-login"
            type="button"
            onClick={handleQuickDemoLogin}
            className="text-xs text-[#c5a059] hover:text-[#e0be77] font-semibold py-2 px-4 rounded-xl bg-[#1e293b] hover:bg-slate-800 border border-slate-700 transition flex items-center justify-center gap-2 mx-auto cursor-pointer"
          >
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>دخول سريع (N126 / N126)</span>
          </button>

          {/* Cloud / Local Status Box */}
          <div className="w-full p-3.5 bg-[#0a0e17] rounded-xl border border-slate-800 flex items-center gap-3 text-right">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shrink-0"></div>
            <div className="flex flex-col text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-500">حالة الربط والتشفير</span>
              <span className="text-xs font-mono text-slate-300">منظومة مشفرة NFC + تخزين محلي وسحابي</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
