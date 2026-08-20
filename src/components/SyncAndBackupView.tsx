import React, { useState } from 'react';
import {
  FileSpreadsheet,
  RefreshCw,
  Download,
  Upload,
  Link,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Database,
  Sliders,
  Sparkles,
  Info,
  HelpCircle,
  Copy,
  Check,
} from 'lucide-react';
import { Personnel, SyncSettings } from '../types';
import {
  exportPersonnelToExcel,
  exportLogsToExcel,
  importPersonnelFromExcel,
  syncFromGoogleSheetCsv,
  saveSettings,
} from '../services/storage';
import { INITIAL_PERSONNEL } from '../data/initialPersonnel';

interface SyncAndBackupViewProps {
  personnelList: Personnel[];
  settings: SyncSettings;
  onUpdatePersonnelList: (newList: Personnel[]) => void;
  onUpdateSettings: (newSettings: SyncSettings) => void;
}

export const SyncAndBackupView: React.FC<SyncAndBackupViewProps> = ({
  personnelList,
  settings,
  onUpdatePersonnelList,
  onUpdateSettings,
}) => {
  const [googleSheetUrl, setGoogleSheetUrl] = useState<string>(settings.googleSheetUrl || '');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncStatusMessage, setSyncStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const [gateName, setGateName] = useState<string>(settings.gateName || 'البوابة الرئيسية - المقر العام');
  const [officerName, setOfficerName] = useState<string>(settings.officerName || 'عنصر التأمين N126');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(settings.soundEnabled ?? true);
  const [voiceAlerts, setVoiceAlerts] = useState<boolean>(settings.voiceAlerts ?? true);
  const [copiedTemplate, setCopiedTemplate] = useState<boolean>(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SyncSettings = {
      ...settings,
      googleSheetUrl,
      gateName,
      officerName,
      soundEnabled,
      voiceAlerts,
    };
    saveSettings(updated);
    onUpdateSettings(updated);
    setSyncStatusMessage({ type: 'success', text: 'تم حفظ إعدادات البوابة والنظام بنجاح' });
    setTimeout(() => setSyncStatusMessage(null), 3000);
  };

  const handleGoogleSheetSync = async () => {
    if (!googleSheetUrl.trim()) {
      setSyncStatusMessage({
        type: 'error',
        text: 'يرجى إدخال رابط جدول قوقل شيت أولاً',
      });
      return;
    }

    setIsSyncing(true);
    setSyncStatusMessage({ type: 'info', text: 'جارٍ جلب وتحديث البيانات من قوقل شيت...' });

    try {
      const imported = await syncFromGoogleSheetCsv(googleSheetUrl);
      if (imported.length > 0) {
        onUpdatePersonnelList(imported);
        const updatedSettings: SyncSettings = {
          ...settings,
          googleSheetUrl,
          lastSyncDate: new Date().toISOString(),
        };
        saveSettings(updatedSettings);
        onUpdateSettings(updatedSettings);

        setSyncStatusMessage({
          type: 'success',
          text: `تمت المزامنة بنجاح! تم استيراد وتحديث ${imported.length} عنصر أمني من قوقل شيت.`,
        });
      }
    } catch (err: any) {
      setSyncStatusMessage({
        type: 'error',
        text: `فشلت المزامنة: ${err.message || 'يرجى التأكد من نشر الجدول كـ CSV أو إتاحة الوصول له'}.`,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleImportExcelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const list = await importPersonnelFromExcel(file);
      if (list.length > 0) {
        onUpdatePersonnelList(list);
        setSyncStatusMessage({
          type: 'success',
          text: `تم استيراد ${list.length} عنصر بنجاح من ملف الإكسل!`,
        });
      }
    } catch (err: any) {
      setSyncStatusMessage({
        type: 'error',
        text: `فشل استيراد الملف: ${err.message || 'تأكد من صحة تنسيق ملف الإكسل'}`,
      });
    }
  };

  const handleResetToDefaults = () => {
    if (confirm('هل أنت متأكد من إعادة تعيين قاعدة البيانات إلى العناصر الافتراضية؟')) {
      onUpdatePersonnelList(INITIAL_PERSONNEL);
      setSyncStatusMessage({
        type: 'success',
        text: 'تمت استعادة البيانات الافتراضية بنجاح.',
      });
    }
  };

  const copySheetHeaders = () => {
    const headers = 'النداء\tالاسم\tالجهة\tالرتبة\tالهاتف\tفصيلة الدم\tحالة الدخول\tسبب المنع';
    navigator.clipboard.writeText(headers);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-[#c5a059]/10 border border-[#c5a059]/30 rounded-xl text-[#c5a059]">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white font-['Cairo'] flex items-center gap-2">
              <span>المزامنة مع قوقل شيت والعمل أوفلاين بالإكسل</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              ربط المنظومة مع جداول قوقل والمزامنة الفورية، مع استيراد وتصدير ملفات Excel للعمل الميداني بدون إنترنت
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 bg-emerald-950/60 text-emerald-400 border border-emerald-800/80 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>جاهز للعمل أوفلاين 100%</span>
          </span>
        </div>
      </div>

      {/* Sync Status Toast */}
      {syncStatusMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center gap-3 shadow-lg ${
            syncStatusMessage.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-600 text-emerald-300'
              : syncStatusMessage.type === 'error'
              ? 'bg-rose-950/80 border-rose-600 text-rose-300'
              : 'bg-sky-950/80 border-sky-600 text-sky-300'
          }`}
        >
          {syncStatusMessage.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span className="font-semibold">{syncStatusMessage.text}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Google Sheets Sync Engine */}
        <div className="lg:col-span-7 bg-[#0f172a] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white font-['Cairo'] flex items-center gap-2">
              <Link className="w-4 h-4 text-[#c5a059]" />
              <span>مزامنة مباشرة مع قوقل شيت (Google Sheets)</span>
            </h3>
            {settings.lastSyncDate && (
              <span className="text-[10px] text-slate-400 font-mono">
                آخر مزامنة: {new Date(settings.lastSyncDate).toLocaleTimeString('ar-LY')}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            قم بلصق رابط ملف قوقل شيت الخاص بجهاز الردع للمزامنة وجلب كافة عناصر القوة والتصاريح دفعة واحدة:
          </p>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              رابط قوقل شيت (Google Sheet Link أو رابط النشر كـ CSV):
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={googleSheetUrl}
                onChange={(e) => setGoogleSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="flex-1 px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-[#c5a059] text-left"
                dir="ltr"
              />
              <button
                onClick={handleGoogleSheetSync}
                disabled={isSyncing}
                className="px-4 py-2.5 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-yellow-900/20 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'جارٍ المزامنة...' : 'مزامنة الآن'}</span>
              </button>
            </div>
          </div>

          {/* Quick Guide to Google Sheets */}
          <div className="p-4 bg-[#1e293b] border border-slate-700 rounded-2xl space-y-2.5 text-xs text-slate-300">
            <h4 className="font-bold text-[#c5a059] flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>طريقة ربط أي جدول قوقل شيت بسهولة:</span>
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-400">
              <li>افتح ملف قوقل شيت الخاص بك.</li>
              <li>انقر على <strong>ملف (File)</strong> ← <strong>مشاركة (Share)</strong> ← <strong>نشر على الويب (Publish to web)</strong>.</li>
              <li>اختر الصيغة: <strong>قيم مفصولة بفواصل (Comma-separated values .csv)</strong> ثم اضغط <strong>نشر</strong>.</li>
              <li>انسخ الرابط الناتج والصقه في الحقل أعلاه واضغط مزامنة.</li>
            </ol>
            <div className="pt-2 flex justify-between items-center border-t border-slate-700">
              <span className="text-[11px] text-slate-400">أعمدة الجدول: (النداء، الاسم، الجهة، الرتبة، الهاتف، فصيلة الدم، حالة الدخول، سبب المنع)</span>
              <button
                onClick={copySheetHeaders}
                className="text-[11px] text-[#c5a059] hover:underline flex items-center gap-1 cursor-pointer font-semibold"
              >
                {copiedTemplate ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedTemplate ? 'تم النسخ' : 'نسخ أسماء الأعمدة'}</span>
              </button>
            </div>
          </div>

          {/* Offline Excel (.xlsx) Buttons */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-200">الاستيراد والتصدير اليدوي عبر ملفات Excel (.xlsx):</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="p-3.5 bg-[#1e293b] hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 cursor-pointer transition">
                <Upload className="w-4 h-4 text-[#c5a059]" />
                <span>استيراد ملف إكسل من الهاتف</span>
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleImportExcelFile}
                  className="hidden"
                />
              </label>

              <button
                onClick={() => exportPersonnelToExcel(personnelList)}
                className="p-3.5 bg-[#1e293b] hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>تصدير عناصر الردع إلى إكسل</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Gate & System Settings */}
        <div className="lg:col-span-5 bg-[#0f172a] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl flex flex-col justify-between">
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <h3 className="text-base font-bold text-white font-['Cairo'] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#c5a059]" />
              <span>إعدادات البوابة وعنصر التأمين</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                اسم البوابة أو النقطة الأمنية
              </label>
              <input
                type="text"
                value={gateName}
                onChange={(e) => setGateName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                اسم / معرّف عنصر التأمين المناوب
              </label>
              <input
                type="text"
                value={officerName}
                onChange={(e) => setOfficerName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059]"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="rounded bg-[#1e293b] border-slate-700 text-[#c5a059] focus:ring-0"
                />
                <span>تفعيل نغمة التنبيه الصوتي (السماح / المنع)</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={voiceAlerts}
                  onChange={(e) => setVoiceAlerts(e.target.checked)}
                  className="rounded bg-[#1e293b] border-slate-700 text-[#c5a059] focus:ring-0"
                />
                <span>تفعيل النطق الصوتي التلقائي بالعربية</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-yellow-900/20"
            >
              حفظ وتطبيق الإعدادات
            </button>
          </form>

          {/* Database stats and reset */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>إجمالي العناصر المحفوظة:</span>
              <strong className="text-[#c5a059] font-mono">{personnelList.length} عنصر</strong>
            </div>

            <button
              onClick={handleResetToDefaults}
              className="w-full py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 rounded-xl text-[11px] transition cursor-pointer"
            >
              استعادة البيانات التجريبية الأولية
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
