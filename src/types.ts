export interface Personnel {
  id: string;
  callSign: string; // النداء (مثل: الصقر-12 أو RD-101) - هذا ما يكتب على بطاقة NFC فقط
  fullName: string; // الاسم الرباعي
  unit: string; // الجهة التابع لها (السرية / الإدارة / الوحدة)
  rank: string; // الرتبة - الوصف الوظيفي
  phone: string; // رقم الهاتف
  bloodType: string; // فصيلة الدم (A+, O+, B+, etc.)
  isAllowed: boolean; // هل مسموح له بالدخول
  statusReason?: string; // سبب المنع أو نوع الإذن
  photoUrl: string; // الصورة الشخصية
  nationalId?: string; // الرقم الوطني / القيد
  weaponNumber?: string; // رقم السلاح المخصص
  notes?: string; // ملاحظات أمنية
  lastAccess?: string; // آخر عملية مسح
  createdAt: string;
  updatedAt: string;
}

export interface GateLog {
  id: string;
  personnelId?: string;
  personnelName: string;
  callSign: string;
  unit: string;
  rank: string;
  photoUrl?: string;
  status: 'allowed' | 'denied' | 'unknown';
  gateOfficer: string;
  gateName: string;
  direction: 'entry' | 'exit';
  timestamp: string;
  notes?: string;
}

export interface SyncSettings {
  googleSheetUrl: string;
  autoSync: boolean;
  lastSyncDate?: string;
  gateName: string;
  officerName: string;
  soundEnabled: boolean;
  voiceAlerts: boolean;
}
