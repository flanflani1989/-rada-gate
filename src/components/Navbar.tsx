import React, { useState, useEffect } from 'react';
import { Shield, Radio, Users, Cpu, FileSpreadsheet, History, LogOut, Wifi, WifiOff, Clock } from 'lucide-react';
import { SyncSettings } from '../types';

interface NavbarProps {
  currentTab: 'scanner' | 'personnel' | 'nfc' | 'logs' | 'sync';
  setCurrentTab: (tab: 'scanner' | 'personnel' | 'nfc' | 'logs' | 'sync') => void;
  onLogout: () => void;
  settings: SyncSettings;
  personnelCount: number;
  logsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onLogout,
  settings,
  personnelCount,
  logsCount,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('ar-LY', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const navItems = [
    {
      id: 'scanner' as const,
      label: 'بوابة الفحص السريع (NFC)',
      icon: Radio,
      badge: 'مباشر',
      badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      id: 'personnel' as const,
      label: 'سجل العناصر',
      icon: Users,
      badge: `${personnelCount}`,
      badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    },
    {
      id: 'nfc' as const,
      label: 'برمجة البطاقات',
      icon: Cpu,
      badge: 'NFC',
      badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    },
    {
      id: 'logs' as const,
      label: 'سجل البوابة',
      icon: History,
      badge: `${logsCount}`,
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    },
    {
      id: 'sync' as const,
      label: 'المزامنة وإكسل',
      icon: FileSpreadsheet,
      badge: 'أوفلاين',
      badgeColor: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
    },
  ];

  return (
    <header className="bg-[#0f172a] backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 shadow-xl">
      {/* Top Military Banner */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Gate Identity */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src="https://i.ibb.co/jk7kSx1s/unnamed.png"
              alt="شعار جهاز الردع"
              className="w-12 h-12 object-contain drop-shadow-[0_0_12px_rgba(197,160,89,0.3)]"
              referrerPolicy="no-referrer"
            />
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#0f172a] rounded-full animate-pulse"></span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-white text-sm sm:text-base leading-tight tracking-wide">
                بوابة الردع الإلكتروني
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-[#c5a059]/15 text-[#c5a059] border border-[#c5a059]/30 rounded-md">
                إدارة الفرق الأمنية
              </span>
            </div>
            <p className="text-slate-400 text-xs flex items-center gap-2 mt-0.5">
              <span className="text-slate-300 font-medium">{settings.gateName}</span>
              <span className="text-slate-600">•</span>
              <span className="text-[#c5a059] font-medium">{settings.officerName}</span>
            </p>
          </div>
        </div>

        {/* Operational Status & Clock */}
        <div className="flex items-center gap-2 sm:gap-4 text-xs">
          {/* Offline/Online indicator */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold ${
              isOnline
                ? 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
                : 'bg-amber-950/60 text-amber-400 border-amber-700/60'
            }`}
            title={isOnline ? 'متصل بالشبكة - جاهز للمزامنة' : 'يعمل بدون إنترنت (أوفلاين بالكامل)'}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span className="hidden xs:inline">{isOnline ? 'متصل ومزامن' : 'أوفلاين (تخزين محلي)'}</span>
          </div>

          {/* Clock */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#1e293b] rounded-lg border border-slate-700 text-slate-200 font-mono text-xs shadow-inner">
            <Clock className="w-3.5 h-3.5 text-[#c5a059]" />
            <span dir="ltr">{currentTime}</span>
          </div>

          {/* Logout */}
          <button
            id="btn-logout"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/50 hover:bg-rose-900/80 text-rose-300 border border-rose-800/60 rounded-lg transition-colors text-xs font-semibold cursor-pointer"
            title="تسجيل الخروج من البوابة"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="max-w-7xl mx-auto px-2 sm:px-6 overflow-x-auto no-scrollbar border-t border-slate-800 bg-[#0a0e17]/80">
        <div className="flex items-center gap-1.5 sm:gap-2 py-2 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#c5a059] text-black shadow-lg shadow-yellow-900/20 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-[#1e293b] border border-transparent hover:border-slate-700'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-black' : 'text-[#c5a059]'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                      isActive ? 'bg-black/20 text-black font-bold' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
