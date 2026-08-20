import React, { useState, useEffect } from 'react';
import {
  Cpu,
  ShieldCheck,
  Lock,
  Radio,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Eye,
  Info,
  Layers,
  Smartphone,
  Check,
} from 'lucide-react';
import { Personnel } from '../types';
import { nfcManager, isNfcSupported, NfcScanResult } from '../services/nfcService';

interface NfcProgrammerViewProps {
  personnelList: Personnel[];
  selectedPersonnel: Personnel | null;
  onSelectPersonnel: (p: Personnel) => void;
}

export const NfcProgrammerView: React.FC<NfcProgrammerViewProps> = ({
  personnelList,
  selectedPersonnel,
  onSelectPersonnel,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    selectedPersonnel?.id || personnelList[0]?.id || ''
  );
  const [customCallSign, setCustomCallSign] = useState<string>(
    selectedPersonnel?.callSign || personnelList[0]?.callSign || ''
  );
  const [writeStatus, setWriteStatus] = useState<'idle' | 'writing' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [testReadResult, setTestReadResult] = useState<NfcScanResult | null>(null);
  const [isTestReading, setIsTestReading] = useState<boolean>(false);
  const [nfcSupported, setNfcSupported] = useState<boolean>(false);

  useEffect(() => {
    setNfcSupported(isNfcSupported());
  }, []);

  const activePersonnel = personnelList.find((p) => p.id === selectedId);

  useEffect(() => {
    if (activePersonnel) {
      setCustomCallSign(activePersonnel.callSign);
    }
  }, [selectedId]);

  const handleWriteCard = async () => {
    if (!customCallSign.trim()) {
      alert('يرجى تحديد النداء الأمني المراد كتابته');
      return;
    }

    setWriteStatus('writing');
    setStatusMessage('يرجى ملامسة بطاقة الـ NFC لظهر الهاتف أو القارئ الآن...');

    const result = await nfcManager.writeToCard(customCallSign);
    if (result.success) {
      setWriteStatus('success');
      setStatusMessage(result.message);
    } else {
      setWriteStatus('error');
      setStatusMessage(result.message);
    }
  };

  const handleTestRead = async () => {
    setIsTestReading(true);
    setTestReadResult(null);

    const started = await nfcManager.startScanning(
      (res: NfcScanResult) => {
        setTestReadResult(res);
        setIsTestReading(false);
      },
      (err: string) => {
        setStatusMessage(err);
        setIsTestReading(false);
      }
    );

    if (!started) {
      setIsTestReading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-[#c5a059]/10 border border-[#c5a059]/30 rounded-xl text-[#c5a059]">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white font-['Cairo']">
              مركز برمجة وتشفير بطاقات NFC الأمنية
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              كتابة النداء الأمني المشفر على الرقاقات الإلكترونية لضمان سرية الهوية
            </p>
          </div>
        </div>
      </div>

      {/* Security Architecture Explainer Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-[#0f172a] border border-slate-800 rounded-2xl space-y-2 shadow-lg">
          <div className="flex items-center gap-2 text-[#c5a059] font-bold text-xs">
            <Lock className="w-4 h-4" />
            <span>1. ما يُكتب على البطاقة فقط</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            تتم كتابة <strong>النداء الأمني</strong> فقط (مثل: <code className="text-[#c5a059] font-mono">ردع-صقر-01</code>). لا يتم تخزين أي أسماء أو صور شخصية أو رتب على شريحة البطاقة.
          </p>
        </div>

        <div className="p-5 bg-[#0f172a] border border-slate-800 rounded-2xl space-y-2 shadow-lg">
          <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
            <Smartphone className="w-4 h-4" />
            <span>2. في حال فقدان البطاقة</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            إذا وجد أي شخص البطاقة وقام بمسحها بهاتف عادي أو قارئ تجاري، سيظهر له فقط النداء أو الكود المشفر، دون معرفة صاحبها إطلاقاً.
          </p>
        </div>

        <div className="p-5 bg-[#0f172a] border border-slate-800 rounded-2xl space-y-2 shadow-lg">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>3. التعرف عبر البوابة الأمنية</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            عند تقريب البطاقة من هاتف البوابة المثبت عليه المنظومة، تتم مطابقة الكود مع قاعدة البيانات وعرض الملف الأمني الكامل فورياً.
          </p>
        </div>
      </div>

      {/* Main Programmer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Programmer Controls */}
        <div className="lg:col-span-7 bg-[#0f172a] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
          <h3 className="text-base font-bold text-white font-['Cairo'] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#c5a059]" />
            <span>برمجة بطاقة لعنصر أمني</span>
          </h3>

          {/* Select Personnel */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              اختر العنصر المراد برمجة بطاقته:
            </label>
            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                const found = personnelList.find((p) => p.id === e.target.value);
                if (found) onSelectPersonnel(found);
              }}
              className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] cursor-pointer"
            >
              {personnelList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.callSign} - {p.fullName} ({p.rank})
                </option>
              ))}
            </select>
          </div>

          {/* Personnel Quick Preview */}
          {activePersonnel && (
            <div className="p-4 bg-[#1e293b] border border-slate-700 rounded-2xl flex items-center gap-4">
              <img
                src={activePersonnel.photoUrl}
                alt={activePersonnel.fullName}
                className="w-14 h-18 object-cover rounded-xl border border-slate-600 shrink-0 shadow"
              />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-white text-sm">{activePersonnel.fullName}</p>
                <p className="text-[#c5a059] font-mono font-bold">النداء: {activePersonnel.callSign}</p>
                <p className="text-slate-400">{activePersonnel.rank} - {activePersonnel.unit}</p>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    activePersonnel.isAllowed
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {activePersonnel.isAllowed ? 'مصرح له بالدخول' : 'محظور من الدخول'}
                </span>
              </div>
            </div>
          )}

          {/* Call Sign to Write */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              الكود / النداء الذي سيتم كتابته داخل بطاقة الـ NFC:
            </label>
            <input
              type="text"
              value={customCallSign}
              onChange={(e) => setCustomCallSign(e.target.value)}
              placeholder="مثال: ردع-صقر-01"
              className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-sm text-[#c5a059] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059]"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              سيتم حفظ هذا الرمز بدقة في رقاقة NFC (NDEF Text Record)
            </span>
          </div>

          {/* Write Action Button */}
          <div className="pt-2">
            <button
              onClick={handleWriteCard}
              disabled={writeStatus === 'writing'}
              className="w-full py-3.5 px-4 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-yellow-900/20 cursor-pointer disabled:opacity-50"
            >
              {writeStatus === 'writing' ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                  <span>جارٍ كتابة البيانات... لامس البطاقة بالهاتف الآن</span>
                </>
              ) : (
                <>
                  <Cpu className="w-4 h-4" />
                  <span>بدء كتابة وبرمجة بطاقة NFC الآن</span>
                </>
              )}
            </button>
          </div>

          {/* Status Alert Box */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                writeStatus === 'success'
                  ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                  : writeStatus === 'error'
                  ? 'bg-rose-950/80 border-rose-700 text-rose-300'
                  : 'bg-amber-950/80 border-amber-700 text-amber-300'
              }`}
            >
              {writeStatus === 'success' ? (
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : writeStatus === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-[#c5a059] shrink-0" />
              )}
              <span className="font-medium">{statusMessage}</span>
            </div>
          )}
        </div>

        {/* Right: Test Reader / Verification Station */}
        <div className="lg:col-span-5 bg-[#0f172a] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white font-['Cairo'] flex items-center gap-2 mb-3">
              <Eye className="w-4 h-4 text-[#c5a059]" />
              <span>فحص واختبار بطاقة NFC مبرمجة</span>
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              يمكنك تقريب أي بطاقة تمت برمجتها للتأكد من قراءة الكود المشفر ومطابقته بالمنظومة:
            </p>

            <button
              onClick={handleTestRead}
              disabled={isTestReading}
              className="w-full py-3 px-3 bg-[#1e293b] hover:bg-slate-700 text-[#c5a059] border border-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isTestReading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-[#c5a059] border-t-transparent rounded-full animate-spin"></span>
                  <span>بانتظار قراءة البطاقة...</span>
                </>
              ) : (
                <>
                  <Radio className="w-4 h-4" />
                  <span>بدء فحص محتوى بطاقة</span>
                </>
              )}
            </button>

            {/* Test Read Result */}
            {testReadResult && (
              <div className="mt-4 p-4 bg-[#1e293b] border border-slate-700 rounded-2xl space-y-2 text-xs">
                <span className="font-bold text-emerald-400 block">نتيجة القراءة من الشريحة:</span>
                <p className="text-slate-300">
                  النداء المستخرج: <strong className="text-[#c5a059] font-mono">{testReadResult.callSign}</strong>
                </p>
                {testReadResult.serialNumber && (
                  <p className="text-slate-400 text-[11px] font-mono">
                    UID الشريحة: {testReadResult.serialNumber}
                  </p>
                )}
                {/* Match check */}
                {personnelList.find((p) => p.callSign === testReadResult.callSign) ? (
                  <div className="p-2.5 bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded-xl text-[11px] flex items-center gap-1.5 font-semibold">
                    <Check className="w-3.5 h-3.5" />
                    <span>مطابقة بنجاح مع عنصر مسجل بالمنظومة!</span>
                  </div>
                ) : (
                  <div className="p-2.5 bg-amber-950/60 border border-amber-800 text-amber-300 rounded-xl text-[11px]">
                    النداء غير مسجل بعد في قاعدة البيانات.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-3.5 bg-[#1e293b]/70 rounded-xl border border-slate-800 text-[11px] text-slate-400">
            💡 متوافق مع كافة بطاقات وشرائح NFC القياسية (NTAG213, NTAG215, NTAG216, Mifare Ultralight).
          </div>
        </div>
      </div>
    </div>
  );
};
