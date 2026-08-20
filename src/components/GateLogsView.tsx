import React, { useState } from 'react';
import {
  History,
  Download,
  Trash2,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  HelpCircle,
  LogIn,
  LogOut,
  Clock,
  Shield,
  Calendar,
} from 'lucide-react';
import { GateLog } from '../types';
import { exportLogsToExcel, clearGateLogs } from '../services/storage';

interface GateLogsViewProps {
  logs: GateLog[];
  onClearLogs: () => void;
}

export const GateLogsView: React.FC<GateLogsViewProps> = ({ logs, onClearLogs }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'allowed' | 'denied'>('all');
  const [filterDirection, setFilterDirection] = useState<'all' | 'entry' | 'exit'>('all');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.personnelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.callSign.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.unit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.notes && log.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      filterStatus === 'all' ? true : log.status === filterStatus;

    const matchesDirection =
      filterDirection === 'all' ? true : log.direction === filterDirection;

    return matchesSearch && matchesStatus && matchesDirection;
  });

  const handleClearAll = () => {
    if (confirm('هل أنت متأكد من رغبتك في مسح كافة سجلات حركة البوابة؟')) {
      clearGateLogs();
      onClearLogs();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-[#c5a059]/10 border border-[#c5a059]/30 rounded-xl text-[#c5a059]">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white font-['Cairo'] flex items-center gap-2">
              <span>سجل حركة وعبور البوابة الإلكترونية</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              توثيق دقيق لكافة عمليات المسح والتفتيش الأمني مع التوقيت والقرار وعنصر التأمين
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportLogsToExcel(logs)}
            disabled={logs.length === 0}
            className="px-3.5 py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            title="تصدير السجل كملف إكسل"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>تصدير السجل لإكسل</span>
          </button>

          {logs.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-3 py-2.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/60 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="مسح السجلات"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">مسح السجل</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl space-y-3 shadow-lg">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4 text-[#c5a059]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في سجلات الدخول (الاسم، النداء، الجهة)..."
              className="w-full pr-10 pl-3 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059]"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] cursor-pointer"
            >
              <option value="all">كافة القرارات (مسموح ومحظور)</option>
              <option value="allowed">عمليات العبور المصرح بها</option>
              <option value="denied">محاولات الدخول المرفوضة</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterDirection}
              onChange={(e) => setFilterDirection(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] cursor-pointer"
            >
              <option value="all">كافة الحركات (دخول وخروج)</option>
              <option value="entry">تسجيلات الدخول فقط</option>
              <option value="exit">تسجيلات الخروج فقط</option>
            </select>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex justify-between items-center">
          <span>إجمالي العمليات المسجلة: <strong className="text-[#c5a059]">{filteredLogs.length}</strong> عملية</span>
          <span>عمليات الدخول الناجحة: <strong className="text-emerald-400">{logs.filter((l) => l.status === 'allowed').length}</strong> | المرفوضة: <strong className="text-rose-400">{logs.filter((l) => l.status === 'denied').length}</strong></span>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {filteredLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#111827] border-b border-slate-800 text-slate-400 font-semibold uppercase">
                <tr>
                  <th className="py-3.5 px-4">التوقيت والتاريخ</th>
                  <th className="py-3.5 px-4">العنصر والنداء</th>
                  <th className="py-3.5 px-4">الجهة والرتبة</th>
                  <th className="py-3.5 px-4">القرار الأمني</th>
                  <th className="py-3.5 px-4">الاتجاه</th>
                  <th className="py-3.5 px-4">البوابة وعنصر التأمين</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#1e293b]/50 transition">
                    {/* Timestamp */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono text-slate-200 font-medium">
                        {new Date(log.timestamp).toLocaleTimeString('ar-LY', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                          hour12: true,
                        })}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(log.timestamp).toLocaleDateString('ar-LY')}
                      </div>
                    </td>

                    {/* Personnel */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        {log.photoUrl && (
                          <img
                            src={log.photoUrl}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                          />
                        )}
                        <div>
                          <p className="font-bold text-white leading-tight">{log.personnelName}</p>
                          <span className="text-[11px] font-mono font-bold text-[#c5a059]">
                            {log.callSign}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Unit & Rank */}
                    <td className="py-3.5 px-4">
                      <p className="text-slate-200 font-medium">{log.rank}</p>
                      <p className="text-[11px] text-slate-400">{log.unit}</p>
                    </td>

                    {/* Verdict */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {log.status === 'allowed' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>مسموح بالدخول</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>غير مسموح (محظور)</span>
                        </span>
                      )}
                    </td>

                    {/* Direction */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {log.direction === 'entry' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-xs">
                          <LogIn className="w-3.5 h-3.5" />
                          <span>دخول</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 font-semibold text-xs">
                          <LogOut className="w-3.5 h-3.5" />
                          <span>خروج</span>
                        </span>
                      )}
                    </td>

                    {/* Officer & Gate */}
                    <td className="py-3.5 px-4 text-[11px] text-slate-400">
                      <p className="text-slate-200">{log.gateName}</p>
                      <p className="text-[#c5a059] font-medium">{log.gateOfficer}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <History className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-400">لا توجد سجلات حركة حتى الآن</h4>
            <p className="text-xs text-slate-600 mt-1">
              عند فحص أي بطاقة في بوابة الفحص السريع وتسجيل الدخول، ستظهر البيانات هنا تلقائياً
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
