import React, { useState, useEffect } from 'react';
import {
  Radio,
  ShieldCheck,
  ShieldAlert,
  HelpCircle,
  Phone,
  Droplet,
  UserCheck,
  UserX,
  Volume2,
  VolumeX,
  RotateCcw,
  Search,
  Check,
  X,
  CreditCard,
  Building,
  Award,
  Hash,
  AlertOctagon,
  Sparkles,
  QrCode,
} from 'lucide-react';
import { GateLog, Personnel, SyncSettings } from '../types';
import { nfcManager, isNfcSupported, sounds, NfcScanResult } from '../services/nfcService';
import { addGateLog } from '../services/storage';

interface GateScannerViewProps {
  personnelList: Personnel[];
  settings: SyncSettings;
  onNewLogAdded: (log: GateLog) => void;
  onNavigateToPersonnel: () => void;
}

export const GateScannerView: React.FC<GateScannerViewProps> = ({
  personnelList,
  settings,
  onNewLogAdded,
  onNavigateToPersonnel,
}) => {
  const [isNfcActive, setIsNfcActive] = useState<boolean>(false);
  const [nfcError, setNfcError] = useState<string>('');
  const [scannedCallSign, setScannedCallSign] = useState<string>('');
  const [currentPersonnel, setCurrentPersonnel] = useState<Personnel | null>(null);
  const [scanStatus, setScanStatus] = useState<'idle' | 'allowed' | 'denied' | 'unknown'>('idle');
  const [unknownCode, setUnknownCode] = useState<string>('');
  const [manualQuery, setManualQuery] = useState<string>('');
  const [audioEnabled, setAudioEnabled] = useState<boolean>(settings.soundEnabled ?? true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(settings.voiceAlerts ?? true);
  const [lastActionMessage, setLastActionMessage] = useState<string>('');
  const [nfcSupported, setNfcSupported] = useState<boolean>(false);

  useEffect(() => {
    setNfcSupported(isNfcSupported());
  }, []);

  // Handle personnel detection
  const handleInspectPersonnel = (callSignOrQuery: string) => {
    const cleanCode = callSignOrQuery.trim();
    if (!cleanCode) return;

    setScannedCallSign(cleanCode);
    setLastActionMessage('');

    // Search exact callSign first, then case-insensitive or name match
    const found = personnelList.find(
      (p) =>
        p.callSign.toLowerCase() === cleanCode.toLowerCase() ||
        p.fullName.toLowerCase().includes(cleanCode.toLowerCase()) ||
        (p.nationalId && p.nationalId === cleanCode)
    );

    if (found) {
      setCurrentPersonnel(found);
      if (found.isAllowed) {
        setScanStatus('allowed');
        if (audioEnabled) sounds.playAccessGranted();
        if (voiceEnabled) sounds.speakArabic(`مسموح بالدخول: ${found.rank} ${found.fullName}`);
        sounds.vibrate([100, 50, 100]);
      } else {
        setScanStatus('denied');
        if (audioEnabled) sounds.playAccessDenied();
        if (voiceEnabled) sounds.speakArabic(`تحذير! غير مسموح بالدخول: ${found.fullName}`);
        sounds.vibrate([250, 100, 250, 100, 250]);
      }
    } else {
      setCurrentPersonnel(null);
      setUnknownCode(cleanCode);
      setScanStatus('unknown');
      if (audioEnabled) sounds.playAccessDenied();
      if (voiceEnabled) sounds.speakArabic('بطاقة غير مسجلة بالمنظومة');
    }
  };

  // Start / Stop NFC scanning
  const toggleNfcListener = async () => {
    if (isNfcActive) {
      nfcManager.stopScanning();
      setIsNfcActive(false);
      setNfcError('');
    } else {
      setNfcError('');
      const success = await nfcManager.startScanning(
        (result: NfcScanResult) => {
          handleInspectPersonnel(result.callSign);
        },
        (errorMsg: string) => {
          setNfcError(errorMsg);
        }
      );
      setIsNfcActive(success);
    }
  };

  // Auto-start NFC if supported
  useEffect(() => {
    if (isNfcSupported()) {
      nfcManager
        .startScanning(
          (result: NfcScanResult) => {
            handleInspectPersonnel(result.callSign);
          },
          (err: string) => {
            setNfcError(err);
          }
        )
        .then((res) => setIsNfcActive(res));
    }

    return () => {
      nfcManager.stopScanning();
    };
  }, []);

  // Quick Action: Record Gate Log (Entry / Exit)
  const handleRecordGateLog = (direction: 'entry' | 'exit') => {
    if (!currentPersonnel) return;

    const newLog: GateLog = {
      id: `log-${Date.now()}`,
      personnelId: currentPersonnel.id,
      personnelName: currentPersonnel.fullName,
      callSign: currentPersonnel.callSign,
      unit: currentPersonnel.unit,
      rank: currentPersonnel.rank,
      photoUrl: currentPersonnel.photoUrl,
      status: currentPersonnel.isAllowed ? 'allowed' : 'denied',
      gateOfficer: settings.officerName || 'عنصر التأمين N126',
      gateName: settings.gateName || 'البوابة الرئيسية',
      direction,
      timestamp: new Date().toISOString(),
      notes: currentPersonnel.statusReason || '',
    };

    addGateLog(newLog);
    onNewLogAdded(newLog);

    setLastActionMessage(
      direction === 'entry'
        ? `✅ تم تسجيل دخول العنصر (${currentPersonnel.fullName}) بنجاح`
        : `🚪 تم تسجيل خروج العنصر (${currentPersonnel.fullName}) بنجاح`
    );

    setTimeout(() => setLastActionMessage(''), 4000);
  };

  const handleResetScan = () => {
    setScanStatus('idle');
    setCurrentPersonnel(null);
    setScannedCallSign('');
    setUnknownCode('');
    setLastActionMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Top Banner & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-[#c5a059]/10 border border-[#c5a059]/30 rounded-xl text-[#c5a059]">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-['Cairo']">
              بوابة التفتيش والفحص الأمني الفوري
            </h2>
            <p className="text-xs text-slate-400">
              قراءة بطاقات NFC المشفرة والتحقق المباشر من هوية وتصريح العناصر
            </p>
          </div>
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-2">
          {/* Audio Tone Toggle */}
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`p-2.5 rounded-xl border text-xs flex items-center gap-1.5 transition cursor-pointer font-medium ${
              audioEnabled
                ? 'bg-[#1e293b] text-[#c5a059] border-[#c5a059]/40'
                : 'bg-[#0a0e17] text-slate-500 border-slate-800'
            }`}
            title="تفعيل/تعطيل التنبيه الصوتي"
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{audioEnabled ? 'الصوت مفعّل' : 'كتم الصوت'}</span>
          </button>

          {/* Voice Prompt Toggle */}
          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`p-2.5 rounded-xl border text-xs flex items-center gap-1.5 transition cursor-pointer font-medium ${
              voiceEnabled
                ? 'bg-[#1e293b] text-emerald-400 border-emerald-500/40'
                : 'bg-[#0a0e17] text-slate-500 border-slate-800'
            }`}
            title="تفعيل/تعطيل النطق الصوتي العربي"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">{voiceEnabled ? 'النطق مفعّل' : 'النطق معطل'}</span>
          </button>

          {/* Web NFC Toggle */}
          {nfcSupported && (
            <button
              onClick={toggleNfcListener}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                isNfcActive
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-md shadow-emerald-900/20'
                  : 'bg-[#1e293b] text-slate-300 border-slate-700 hover:border-slate-600'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${isNfcActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`}></span>
              <span>{isNfcActive ? 'لاقط NFC نشط' : 'تشغيل لاقط NFC'}</span>
            </button>
          )}
        </div>
      </div>

      {/* NFC Status Banner or Warning */}
      {nfcError && (
        <div className="p-3.5 bg-amber-950/40 border border-amber-800/80 rounded-2xl text-amber-300 text-xs flex items-start gap-2.5">
          <AlertOctagon className="w-4 h-4 shrink-0 text-[#c5a059] mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">ملاحظة تقنية: </span>
            <span>{nfcError}</span>
            <span className="block text-slate-400 mt-1">
              (يمكنك أيضاً النقر على بطاقات التجربة بالأسفل أو البحث بالنداء مباشرة للمعاينة الفورية).
            </span>
          </div>
        </div>
      )}

      {/* Main Inspection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Result / Security Dossier */}
        <div className="lg:col-span-8 space-y-4">
          {scanStatus === 'idle' ? (
            /* Idle / Waiting for Card Tap State */
            <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden shadow-2xl">
              {/* Radar Rings Animation */}
              <div className="relative mb-6">
                <div className="w-28 h-28 rounded-full border border-[#c5a059]/20 flex items-center justify-center animate-ping absolute inset-0"></div>
                <div className="w-28 h-28 rounded-full border-2 border-[#c5a059]/40 bg-[#c5a059]/5 flex items-center justify-center relative shadow-[0_0_30px_rgba(197,160,89,0.15)]">
                  <Radio className="w-12 h-12 text-[#c5a059] animate-pulse" />
                </div>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 font-['Cairo']">
                البوابة جاهزة للفحص الأمني
              </h3>
              <p className="text-slate-400 text-sm max-w-md leading-relaxed mb-6">
                قرّب بطاقة الـ <span className="text-[#c5a059] font-bold">NFC</span> من ظهر الهاتف أو الجهاز
                لقراءة النداء المشفر وإظهار بيانات العنصر وحالة التصريح فورياً.
              </p>

              {/* Quick NFC security reminder */}
              <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>البطاقات تحتوي فقط على النداء المشفر لحماية سرية البيانات في حال فقدانها</span>
              </div>
            </div>
          ) : scanStatus === 'allowed' && currentPersonnel ? (
            /* ACCESS GRANTED (ALLOWED) CARD */
            <div className="bg-[#0f172a] border-2 border-emerald-500/80 rounded-3xl p-5 sm:p-7 shadow-2xl shadow-emerald-950/60 relative overflow-hidden transition-all">
              {/* Green Glow Bar */}
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 animate-pulse"></div>

              {/* Big Verdict Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-emerald-950/70 border border-emerald-700/60 rounded-2xl mb-6">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500 text-black flex items-center justify-center shadow-lg shadow-emerald-500/30">
                    <UserCheck className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-emerald-400 font-['Cairo'] tracking-wide">
                      مسموح بالدخول (تصريح معتمد)
                    </h3>
                    <p className="text-xs text-emerald-300/90 font-medium">
                      تمت مطابقة النداء المشفر بنجاح مع قاعدة بيانات جهاز الردع
                    </p>
                  </div>
                </div>

                <span className="px-3.5 py-1.5 bg-[#1e293b] text-[#c5a059] border border-slate-700 rounded-xl text-xs font-mono font-bold">
                  {currentPersonnel.callSign}
                </span>
              </div>

              {/* Personnel Dossier Details */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                {/* Photo & Blood Type */}
                <div className="sm:col-span-4 flex flex-col items-center text-center">
                  <div className="relative group">
                    <img
                      src={currentPersonnel.photoUrl}
                      alt={currentPersonnel.fullName}
                      className="w-36 h-44 object-cover rounded-2xl border-2 border-emerald-500/60 shadow-lg shadow-black/80"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80';
                      }}
                    />
                    <div className="absolute -bottom-2 bg-emerald-600 text-white font-bold text-[11px] px-3 py-0.5 rounded-full shadow">
                      عنصر مصرح له
                    </div>
                  </div>

                  {/* Blood Type Badge */}
                  <div className="mt-4 flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1e293b] border border-slate-700 rounded-xl text-rose-400 text-xs font-bold">
                    <Droplet className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                    <span>فصيلة الدم: {currentPersonnel.bloodType}</span>
                  </div>
                </div>

                {/* Information Fields */}
                <div className="sm:col-span-8 space-y-3.5">
                  <div>
                    <span className="text-[11px] text-slate-400 font-semibold block mb-0.5">الاسم الرباعي</span>
                    <h4 className="text-lg sm:text-xl font-bold text-white font-['Cairo']">
                      {currentPersonnel.fullName}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-[#1e293b] rounded-xl border border-slate-700">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                        <Award className="w-3.5 h-3.5 text-[#c5a059]" />
                        الرتبة والوظيفة
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-slate-100">{currentPersonnel.rank}</p>
                    </div>

                    <div className="p-3 bg-[#1e293b] rounded-xl border border-slate-700">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                        <Building className="w-3.5 h-3.5 text-blue-400" />
                        الجهة والسرية
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-slate-100">{currentPersonnel.unit}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-[#1e293b] rounded-xl border border-slate-700">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        رقم الهاتف
                      </span>
                      <a
                        href={`tel:${currentPersonnel.phone}`}
                        className="text-xs sm:text-sm font-mono font-bold text-emerald-400 hover:underline"
                        dir="ltr"
                      >
                        {currentPersonnel.phone}
                      </a>
                    </div>

                    <div className="p-3 bg-[#1e293b] rounded-xl border border-slate-700">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                        <Hash className="w-3.5 h-3.5 text-purple-400" />
                        النداء الأمني
                      </span>
                      <p className="text-xs sm:text-sm font-mono font-bold text-[#c5a059]">
                        {currentPersonnel.callSign}
                      </p>
                    </div>
                  </div>

                  {currentPersonnel.notes && (
                    <div className="p-3 bg-[#1e293b]/70 rounded-xl border border-slate-700 text-xs text-slate-300">
                      <span className="font-bold text-[#c5a059]">ملاحظات: </span>
                      <span>{currentPersonnel.notes}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Gate Actions Bar */}
              <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRecordGateLog('entry')}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs sm:text-sm transition flex items-center gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>تسجيل دخول البوابة</span>
                  </button>

                  <button
                    onClick={() => handleRecordGateLog('exit')}
                    className="px-4 py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs sm:text-sm transition flex items-center gap-2 border border-slate-700 cursor-pointer"
                  >
                    <span>تسجيل خروج</span>
                  </button>
                </div>

                <button
                  onClick={handleResetScan}
                  className="px-4 py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>فحص بطاقة أخرى</span>
                </button>
              </div>

              {/* Feedback toast */}
              {lastActionMessage && (
                <div className="mt-3 p-3 bg-emerald-950/80 border border-emerald-600 text-emerald-300 text-xs rounded-xl text-center font-medium">
                  {lastActionMessage}
                </div>
              )}
            </div>
          ) : scanStatus === 'denied' && currentPersonnel ? (
            /* ACCESS DENIED (BLOCKED) CARD */
            <div className="bg-[#0f172a] border-2 border-rose-600 rounded-3xl p-5 sm:p-7 shadow-2xl shadow-rose-950/80 relative overflow-hidden transition-all">
              {/* Red Alert Bar */}
              <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-rose-600 via-red-500 to-rose-600 animate-pulse"></div>

              {/* Danger Verdict Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-rose-950/80 border border-rose-700 rounded-2xl mb-6">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 animate-pulse">
                    <UserX className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-rose-400 font-['Cairo'] tracking-wide">
                      غير مسموح بالدخول (محظور / إيقاف فوري)
                    </h3>
                    <p className="text-xs text-rose-300 font-semibold">
                      تنبيه أمني: هذا العنصر غير مصرح له بالدخول للبوابة حالياً
                    </p>
                  </div>
                </div>

                <span className="px-3.5 py-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-mono font-bold">
                  {currentPersonnel.callSign}
                </span>
              </div>

              {/* Reason Box */}
              <div className="p-4 bg-rose-950/40 border border-rose-800 rounded-xl mb-5 text-xs sm:text-sm text-rose-200">
                <span className="font-bold text-rose-400 block mb-1">سبب الحظر / الإيقاف:</span>
                <p className="font-semibold">{currentPersonnel.statusReason || 'موقوف إدارياً بأمر القيادة الأمنية'}</p>
              </div>

              {/* Personnel Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-3 flex justify-center">
                  <img
                    src={currentPersonnel.photoUrl}
                    alt={currentPersonnel.fullName}
                    className="w-28 h-36 object-cover rounded-xl border-2 border-rose-600/70 shadow-lg shadow-black/80"
                  />
                </div>

                <div className="sm:col-span-9 space-y-2 text-xs sm:text-sm">
                  <div>
                    <span className="text-slate-400 block text-xs">الاسم:</span>
                    <p className="text-base font-bold text-white">{currentPersonnel.fullName}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <p>
                      <span className="text-slate-400">الرتبة: </span>
                      <span className="text-slate-200 font-semibold">{currentPersonnel.rank}</span>
                    </p>
                    <p>
                      <span className="text-slate-400">الجهة: </span>
                      <span className="text-slate-200 font-semibold">{currentPersonnel.unit}</span>
                    </p>
                    <p>
                      <span className="text-slate-400">الهاتف: </span>
                      <span className="text-rose-400 font-mono font-semibold" dir="ltr">
                        {currentPersonnel.phone}
                      </span>
                    </p>
                    <p>
                      <span className="text-slate-400">فصيلة الدم: </span>
                      <span className="text-slate-200 font-semibold">{currentPersonnel.bloodType}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center">
                <button
                  onClick={() => handleRecordGateLog('entry')}
                  className="px-4 py-2.5 bg-rose-900 hover:bg-rose-800 text-rose-100 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <AlertOctagon className="w-4 h-4" />
                  <span>تسجيل محاولة دخول مرفوضة</span>
                </button>

                <button
                  onClick={handleResetScan}
                  className="px-4 py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>فحص بطاقة أخرى</span>
                </button>
              </div>

              {lastActionMessage && (
                <div className="mt-3 p-2.5 bg-rose-950 border border-rose-700 text-rose-300 text-xs rounded-xl text-center font-medium">
                  {lastActionMessage}
                </div>
              )}
            </div>
          ) : (
            /* UNKNOWN / UNREGISTERED CARD */
            <div className="bg-[#0f172a] border-2 border-[#c5a059]/70 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059] flex items-center justify-center mx-auto">
                <HelpCircle className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-bold text-[#c5a059] font-['Cairo']">
                بطاقة غير مسجلة في المنظومة
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                النداء أو الكود المقروء من البطاقة: <br />
                <span className="inline-block mt-2 px-3.5 py-1.5 bg-[#1e293b] border border-slate-700 text-[#c5a059] font-mono text-sm font-bold rounded-xl">
                  {unknownCode || scannedCallSign || 'غير معروف'}
                </span>
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={onNavigateToPersonnel}
                  className="px-4 py-2.5 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold rounded-xl text-xs transition cursor-pointer shadow-lg shadow-yellow-900/20"
                >
                  تسجيل هذا العنصر في قاعدة البيانات
                </button>
                <button
                  onClick={handleResetScan}
                  className="px-4 py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs transition cursor-pointer"
                >
                  إعادة الفحص
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Search & NFC Simulation / Field Testing */}
        <div className="lg:col-span-4 space-y-4">
          {/* Manual Query / Backup Search */}
          <div className="bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl">
            <h4 className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-[#c5a059]" />
              <span>بحث يدوي بالنداء أو الاسم (بديل NFC)</span>
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleInspectPersonnel(manualQuery);
                }}
                placeholder="أدخل النداء (مثل: ردع-صقر-01)"
                className="flex-1 px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059] font-mono"
              />
              <button
                onClick={() => handleInspectPersonnel(manualQuery)}
                className="px-4 py-2.5 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold text-xs rounded-xl transition cursor-pointer shadow-md shadow-yellow-900/20"
              >
                فحص
              </button>
            </div>
          </div>

          {/* Instant NFC Simulator / Tap Test Cards */}
          <div className="bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>محاكي ملامسة البطاقات (للتجربة الفورية)</span>
              </h4>
              <span className="text-[10px] text-slate-500 font-mono">نقرة واحدة للمسح</span>
            </div>

            <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
              انقر على أي عنصر لاختبار استجابة البوابة الفورية كما لو تم تمرير بطاقته الفعلية:
            </p>

            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {personnelList.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleInspectPersonnel(p.callSign)}
                  className={`w-full p-2.5 rounded-xl border text-right transition flex items-center gap-3 cursor-pointer ${
                    currentPersonnel?.id === p.id
                      ? 'bg-[#c5a059]/15 border-[#c5a059] text-white shadow-md'
                      : 'bg-[#1e293b] border-slate-700/80 hover:border-slate-600 text-slate-300'
                  }`}
                >
                  <img
                    src={p.photoUrl}
                    alt={p.fullName}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-600 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white truncate">{p.fullName}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md font-bold shrink-0 ${
                          p.isAllowed
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {p.isAllowed ? 'مسموح' : 'محظور'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 font-mono">
                      <span className="text-[#c5a059] font-bold">{p.callSign}</span>
                      <span className="truncate max-w-[120px]">{p.unit}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
