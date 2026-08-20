import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Cpu,
  Phone,
  Droplet,
  Shield,
  Download,
  Building,
  Award,
  Hash,
  AlertTriangle,
  Camera,
  Upload,
  Eye,
  Check,
  X,
} from 'lucide-react';
import { Personnel } from '../types';
import { exportPersonnelToExcel } from '../services/storage';
import { nfcManager, isNfcSupported } from '../services/nfcService';

interface PersonnelManagementViewProps {
  personnelList: Personnel[];
  onAddPersonnel: (personnel: Personnel) => void;
  onUpdatePersonnel: (personnel: Personnel) => void;
  onDeletePersonnel: (id: string) => void;
  onSelectForNfcProgramming: (personnel: Personnel) => void;
}

const BLOOD_TYPES = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

const UNITS_LIST = [
  'سرية التدخل والعمليات الخاصة',
  'إدارة التحري وجمع الاستدلالات',
  'فرقة حماية الأطواق والتأمين الخارجي',
  'وحدة الدعم الفني والرصد الإلكتروني',
  'سرية الإسناد والمهمات الصعبة',
  'وحدة مكافحة التهريب والتجارة غير المشروعة',
  'إدارة الشؤون الإدارية والمالية',
  'قسم الاتصالات والتحكم المركزي',
];

export const PersonnelManagementView: React.FC<PersonnelManagementViewProps> = ({
  personnelList,
  onAddPersonnel,
  onUpdatePersonnel,
  onDeletePersonnel,
  onSelectForNfcProgramming,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'allowed' | 'denied'>('all');
  const [filterUnit, setFilterUnit] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
  const [nfcWriteMessage, setNfcWriteMessage] = useState<string>('');
  const [isWritingNfc, setIsWritingNfc] = useState<boolean>(false);

  // Form state
  const [formData, setFormData] = useState<{
    callSign: string;
    fullName: string;
    unit: string;
    rank: string;
    phone: string;
    bloodType: string;
    isAllowed: boolean;
    statusReason: string;
    photoUrl: string;
    nationalId: string;
    weaponNumber: string;
    notes: string;
  }>({
    callSign: '',
    fullName: '',
    unit: UNITS_LIST[0],
    rank: '',
    phone: '',
    bloodType: 'O+',
    isAllowed: true,
    statusReason: '',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    nationalId: '',
    weaponNumber: '',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      callSign: `ردع-${Math.floor(100 + Math.random() * 900)}`,
      fullName: '',
      unit: UNITS_LIST[0],
      rank: '',
      phone: '09',
      bloodType: 'O+',
      isAllowed: true,
      statusReason: '',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
      nationalId: '',
      weaponNumber: '',
      notes: '',
    });
    setEditingPersonnel(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Personnel) => {
    setEditingPersonnel(p);
    setFormData({
      callSign: p.callSign,
      fullName: p.fullName,
      unit: p.unit,
      rank: p.rank,
      phone: p.phone,
      bloodType: p.bloodType,
      isAllowed: p.isAllowed,
      statusReason: p.statusReason || '',
      photoUrl: p.photoUrl,
      nationalId: p.nationalId || '',
      weaponNumber: p.weaponNumber || '',
      notes: p.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFormData((prev) => ({ ...prev, photoUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName.trim() || !formData.callSign.trim()) {
      alert('يرجى ملء الاسم الكامل والنداء الأمني');
      return;
    }

    if (editingPersonnel) {
      const updated: Personnel = {
        ...editingPersonnel,
        ...formData,
        updatedAt: new Date().toISOString(),
      };
      onUpdatePersonnel(updated);
    } else {
      const newPersonnel: Personnel = {
        id: `rd-${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      onAddPersonnel(newPersonnel);
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleTogglePermission = (p: Personnel) => {
    const updated: Personnel = {
      ...p,
      isAllowed: !p.isAllowed,
      statusReason: !p.isAllowed ? '' : 'تم إيقاف الإذن مؤقتاً عبر لوحة القيادة',
      updatedAt: new Date().toISOString(),
    };
    onUpdatePersonnel(updated);
  };

  const handleDirectWriteNfc = async (p: Personnel) => {
    if (!isNfcSupported()) {
      onSelectForNfcProgramming(p);
      return;
    }

    setIsWritingNfc(true);
    setNfcWriteMessage('يرجى تقريب بطاقة الـ NFC الآن لكتابة النداء...');

    const res = await nfcManager.writeToCard(p.callSign);
    setIsWritingNfc(false);
    setNfcWriteMessage(res.message);

    setTimeout(() => {
      setNfcWriteMessage('');
    }, 4000);
  };

  // Filtered personnel
  const filteredPersonnel = personnelList.filter((p) => {
    const matchesSearch =
      p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.callSign.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery) ||
      (p.rank && p.rank.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      filterStatus === 'all'
        ? true
        : filterStatus === 'allowed'
        ? p.isAllowed
        : !p.isAllowed;

    const matchesUnit = filterUnit === 'all' ? true : p.unit === filterUnit;

    return matchesSearch && matchesStatus && matchesUnit;
  });

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-[#c5a059]/10 border border-[#c5a059]/30 rounded-xl text-[#c5a059]">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white font-['Cairo'] flex items-center gap-2">
              <span>سجل وإدارة عناصر جهاز الردع</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              إضافة وتعديل بيانات العناصر، وتحديد تصاريح الدخول للبوابة، وبرمجة بطاقات الـ NFC
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportPersonnelToExcel(personnelList)}
            className="px-3.5 py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
            title="تصدير كملف إكسل"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">تصدير إكسل</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-yellow-900/20 transition cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>إضافة عنصر جديد</span>
          </button>
        </div>
      </div>

      {/* NFC Status Banner if any */}
      {nfcWriteMessage && (
        <div className="p-3.5 bg-amber-950/80 border border-[#c5a059] text-amber-300 text-xs rounded-2xl flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#c5a059]" />
            <span className="font-semibold">{nfcWriteMessage}</span>
          </div>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-[#0f172a] border border-slate-800 p-4 sm:p-5 rounded-2xl space-y-3 shadow-lg">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-6 relative">
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4 text-[#c5a059]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم، النداء الأمني، الرتبة أو الهاتف..."
              className="w-full pr-10 pl-3 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059]"
            />
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059] cursor-pointer"
            >
              <option value="all">كافة الحالات (مسموح ومحظور)</option>
              <option value="allowed">المصرح لهم بالدخول فقط</option>
              <option value="denied">المحظورين / الموقوفين فقط</option>
            </select>
          </div>

          {/* Unit Filter */}
          <div className="sm:col-span-3">
            <select
              value={filterUnit}
              onChange={(e) => setFilterUnit(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059] cursor-pointer"
            >
              <option value="all">كافة السرايا والإدارات</option>
              {UNITS_LIST.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Counter */}
        <div className="flex justify-between items-center text-[11px] text-slate-400 pt-2 border-t border-slate-800">
          <span>إجمالي العناصر المسجلة: <strong className="text-[#c5a059]">{filteredPersonnel.length}</strong> عنصر</span>
          <span>المصرح لهم: <strong className="text-emerald-400">{personnelList.filter((p) => p.isAllowed).length}</strong> | المحظورين: <strong className="text-rose-400">{personnelList.filter((p) => !p.isAllowed).length}</strong></span>
        </div>
      </div>

      {/* Personnel Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPersonnel.map((p) => (
          <div
            key={p.id}
            className={`bg-[#0f172a] border rounded-2xl p-5 transition-all shadow-xl flex flex-col justify-between ${
              p.isAllowed
                ? 'border-slate-800 hover:border-slate-700'
                : 'border-rose-900/60 bg-rose-950/15'
            }`}
          >
            {/* Header / Call Sign / Status */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <span className="px-2.5 py-1 bg-[#1e293b] text-[#c5a059] border border-slate-700 rounded-lg text-xs font-mono font-bold">
                  {p.callSign}
                </span>

                <button
                  onClick={() => handleTogglePermission(p)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border transition cursor-pointer ${
                    p.isAllowed
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                      : 'bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500/25'
                  }`}
                  title="انقر لتبديل حالة الإذن فورياً"
                >
                  {p.isAllowed ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  <span>{p.isAllowed ? 'مسموح بالدخول' : 'محظور'}</span>
                </button>
              </div>

              {/* Photo & Main Info */}
              <div className="flex items-start gap-3.5 mb-3.5">
                <img
                  src={p.photoUrl}
                  alt={p.fullName}
                  className={`w-16 h-20 rounded-xl object-cover border-2 shrink-0 ${
                    p.isAllowed ? 'border-[#c5a059]/40' : 'border-rose-600'
                  }`}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80';
                  }}
                />

                <div className="space-y-1 min-w-0 flex-1">
                  <h3 className="font-bold text-white text-sm font-['Cairo'] leading-tight truncate">
                    {p.fullName}
                  </h3>
                  <p className="text-xs text-[#c5a059] font-medium truncate">{p.rank}</p>
                  <p className="text-[11px] text-slate-400 truncate">{p.unit}</p>

                  <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-300">
                    <span className="flex items-center gap-1 font-mono text-emerald-400">
                      <Phone className="w-3 h-3" />
                      {p.phone}
                    </span>
                    <span className="flex items-center gap-1 text-rose-400 font-bold">
                      <Droplet className="w-3 h-3 fill-rose-500" />
                      {p.bloodType}
                    </span>
                  </div>
                </div>
              </div>

              {p.statusReason && (
                <div className="p-2.5 bg-rose-950/50 border border-rose-900/60 rounded-xl text-[11px] text-rose-300 mb-3 leading-normal">
                  <strong className="text-rose-400">ملاحظة الحظر: </strong>
                  {p.statusReason}
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-1.5 text-xs">
              <button
                onClick={() => handleDirectWriteNfc(p)}
                disabled={isWritingNfc}
                className="px-3 py-1.5 bg-[#1e293b] hover:bg-slate-700 text-[#c5a059] border border-slate-700 rounded-xl transition flex items-center gap-1.5 font-bold cursor-pointer"
                title="برمجة النداء على بطاقة NFC"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>برمجة البطاقة</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEditModal(p)}
                  className="p-2 bg-[#1e293b] hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition cursor-pointer"
                  title="تعديل البيانات"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    if (confirm(`هل أنت متأكد من حذف العنصر (${p.fullName}) من المنظومة؟`)) {
                      onDeletePersonnel(p.id);
                    }
                  }}
                  className="p-2 bg-rose-950/40 hover:bg-rose-900 text-rose-400 border border-rose-900/50 rounded-xl transition cursor-pointer"
                  title="حذف العنصر"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPersonnel.length === 0 && (
        <div className="p-12 text-center bg-[#0f172a] border border-slate-800 rounded-3xl shadow-xl">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-300">لا يوجد أي عناصر مطابقة للبحث</h4>
          <p className="text-xs text-slate-500 mt-1">
            جرب تغيير كلمات البحث أو إعادة ضبط الفلاتر بالأعلى
          </p>
        </div>
      )}

      {/* Add / Edit Personnel Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" dir="rtl">
          <div className="bg-[#0f172a] border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 bg-[#111827] border-b border-slate-800">
              <h3 className="font-bold text-white font-['Cairo'] flex items-center gap-2">
                {editingPersonnel ? <Edit className="w-4 h-4 text-[#c5a059]" /> : <UserPlus className="w-4 h-4 text-[#c5a059]" />}
                <span>{editingPersonnel ? 'تعديل بيانات العنصر الأمني' : 'إضافة عنصر أمني جديد'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-[#1e293b] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmitForm} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Photo Upload Section */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-[#1e293b] border border-slate-700 rounded-2xl">
                <img
                  src={formData.photoUrl}
                  alt="معاينة الصورة"
                  className="w-20 h-24 object-cover rounded-xl border border-slate-600 shrink-0 shadow"
                />
                <div className="space-y-2 flex-1 w-full">
                  <label className="text-xs font-semibold text-slate-300 block">
                    الصورة الشخصية للعنصر
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <label className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-xl text-xs font-medium cursor-pointer flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-[#c5a059]" />
                      <span>رفع صورة من الجهاز</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={formData.photoUrl}
                    onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                    placeholder="أو أدخل رابط الصورة (URL)..."
                    className="w-full px-3 py-2 bg-[#0f172a] border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              {/* Row 1: Name and CallSign */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    الاسم الرباعي الكامل <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="مثال: محمود عبدالسلام الطاهر"
                    required
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    النداء الأمني (المشفر على بطاقة NFC) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.callSign}
                    onChange={(e) => setFormData({ ...formData, callSign: e.target.value })}
                    placeholder="مثال: ردع-صقر-01 أو RD-105"
                    required
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-[#c5a059] font-mono focus:outline-none focus:ring-2 focus:ring-[#c5a059] focus:border-[#c5a059]"
                  />
                </div>
              </div>

              {/* Row 2: Unit and Rank */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    الجهة التابع لها (السرية / الإدارة)
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] cursor-pointer"
                  >
                    {UNITS_LIST.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    الرتبة - الوصف الوظيفي
                  </label>
                  <input
                    type="text"
                    value={formData.rank}
                    onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                    placeholder="مثال: ملازم أول - قائد فصيل اقتحام"
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059]"
                  />
                </div>
              </div>

              {/* Row 3: Phone and Blood Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    رقم الهاتف
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="091-0000000"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#c5a059] text-right"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    فصيلة الدم
                  </label>
                  <select
                    value={formData.bloodType}
                    onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#c5a059] cursor-pointer"
                  >
                    {BLOOD_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Permission State */}
              <div className="p-4 bg-[#1e293b] border border-slate-700 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white block">حالة الإذن بالدخول للبوابة</span>
                    <span className="text-[11px] text-slate-400">
                      {formData.isAllowed
                        ? 'مسموح له بالعبور فور ملامسة بطاقة الـ NFC'
                        : 'محظور من الدخول وتظهر رسالة تنبيه فوري للحراسة'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isAllowed: !formData.isAllowed })}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      formData.isAllowed
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950'
                        : 'bg-rose-600 text-white shadow-md shadow-rose-950'
                    }`}
                  >
                    {formData.isAllowed ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    <span>{formData.isAllowed ? 'مسموح بالدخول' : 'غير مسموح (محظور)'}</span>
                  </button>
                </div>

                {!formData.isAllowed && (
                  <div className="pt-2">
                    <label className="block text-[11px] font-semibold text-rose-300 mb-1">
                      سبب المنع أو الحظر الأمني
                    </label>
                    <input
                      type="text"
                      value={formData.statusReason}
                      onChange={(e) => setFormData({ ...formData, statusReason: e.target.value })}
                      placeholder="أدخل سبب إيقاف الإذن (مثال: موقوف إدارياً لمراجعة التكليف)"
                      className="w-full px-3 py-2 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-200"
                    />
                  </div>
                )}
              </div>

              {/* Row 5: Extra info (National ID & Weapon) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    الرقم الوطني / القيد (اختياري)
                  </label>
                  <input
                    type="text"
                    value={formData.nationalId}
                    onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                    placeholder="119900..."
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    رقم السلاح المخصص (اختياري)
                  </label>
                  <input
                    type="text"
                    value={formData.weaponNumber}
                    onChange={(e) => setFormData({ ...formData, weaponNumber: e.target.value })}
                    placeholder="GLK-..."
                    className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              {/* Row 6: Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  ملاحظات أمنية إضافية
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="أي تعليمات خاصة بالحراسة أو تصاريح مرافقة..."
                  className="w-full px-3.5 py-2.5 bg-[#1e293b] border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 border-t border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-[#1e293b] hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#c5a059] hover:bg-[#b08d4a] text-black font-bold rounded-xl text-xs transition cursor-pointer shadow-lg shadow-yellow-900/20"
                >
                  {editingPersonnel ? 'حفظ التعديلات' : 'إضافة العنصر وتثبيته'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
