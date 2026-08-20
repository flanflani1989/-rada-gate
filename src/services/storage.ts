import * as XLSX from 'xlsx';
import { GateLog, Personnel, SyncSettings } from '../types';
import { INITIAL_PERSONNEL } from '../data/initialPersonnel';

const STORAGE_KEYS = {
  PERSONNEL: 'rada_personnel_db',
  LOGS: 'rada_gate_logs',
  SETTINGS: 'rada_system_settings',
  AUTH: 'rada_auth_session',
};

const DEFAULT_SETTINGS: SyncSettings = {
  googleSheetUrl: '',
  autoSync: false,
  gateName: 'البوابة الرئيسية - المقر العام',
  officerName: 'عنصر التأمين N126',
  soundEnabled: true,
  voiceAlerts: true,
};

export const getStoredPersonnel = (): Personnel[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PERSONNEL);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.PERSONNEL, JSON.stringify(INITIAL_PERSONNEL));
      return INITIAL_PERSONNEL;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading personnel:', e);
    return INITIAL_PERSONNEL;
  }
};

export const savePersonnel = (list: Personnel[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.PERSONNEL, JSON.stringify(list));
  } catch (e) {
    console.error('Error saving personnel:', e);
  }
};

export const addPersonnelItem = (item: Personnel): Personnel[] => {
  const current = getStoredPersonnel();
  const updated = [item, ...current.filter((p) => p.id !== item.id && p.callSign !== item.callSign)];
  savePersonnel(updated);
  return updated;
};

export const updatePersonnelItem = (item: Personnel): Personnel[] => {
  const current = getStoredPersonnel();
  const updated = current.map((p) => (p.id === item.id ? item : p));
  savePersonnel(updated);
  return updated;
};

export const deletePersonnelItem = (id: string): Personnel[] => {
  const current = getStoredPersonnel();
  const updated = current.filter((p) => p.id !== id);
  savePersonnel(updated);
  return updated;
};

export const getStoredLogs = (): GateLog[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.LOGS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error loading logs:', e);
    return [];
  }
};

export const addGateLog = (log: GateLog): GateLog[] => {
  const current = getStoredLogs();
  const updated = [log, ...current];
  try {
    // Keep max 500 logs locally
    const trimmed = updated.slice(0, 500);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(trimmed));
    return trimmed;
  } catch (e) {
    console.error('Error saving gate log:', e);
    return updated;
  }
};

export const clearGateLogs = (): void => {
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify([]));
};

export const getStoredSettings = (): SyncSettings => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: SyncSettings): void => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

/**
 * Export Personnel list to Excel workbook (.xlsx)
 */
export const exportPersonnelToExcel = (personnelList: Personnel[]) => {
  const exportData = personnelList.map((p, idx) => ({
    'ت': idx + 1,
    'النداء الأمني (المشفر)': p.callSign,
    'الاسم الكامل': p.fullName,
    'الجهة والسرية': p.unit,
    'الرتبة والوظيفة': p.rank,
    'رقم الهاتف': p.phone,
    'فصيلة الدم': p.bloodType,
    'حالة الدخول': p.isAllowed ? 'مسموح' : 'غير مسموح',
    'سبب المنع / ملاحظات الإذن': p.statusReason || '',
    'الرقم الوطني': p.nationalId || '',
    'رقم السلاح': p.weaponNumber || '',
    'رابط الصورة': p.photoUrl || '',
    'تاريخ التحديث': p.updatedAt,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'سجل عناصر الردع');

  const fileName = `سجل_عناصر_الردع_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

/**
 * Export Gate logs to Excel
 */
export const exportLogsToExcel = (logs: GateLog[]) => {
  const exportData = logs.map((l, idx) => ({
    'ت': idx + 1,
    'التوقيت والتاريخ': new Date(l.timestamp).toLocaleString('ar-LY', { dateStyle: 'short', timeStyle: 'medium' }),
    'النداء الأمني': l.callSign,
    'الاسم': l.personnelName,
    'الجهة': l.unit,
    'الرتبة': l.rank,
    'القرار': l.status === 'allowed' ? 'مسموح بالدخول' : l.status === 'denied' ? 'ممنوع من الدخول' : 'غير مسجل',
    'الاتجاه': l.direction === 'entry' ? 'دخول' : 'خروج',
    'البوابة': l.gateName,
    'عنصر التأمين': l.gateOfficer,
    'الملاحظات': l.notes || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'سجل البوابة الإلكترونية');

  const fileName = `سجل_البوابة_الإلكترونية_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

/**
 * Import Personnel from Excel or CSV file
 */
export const importPersonnelFromExcel = async (file: File): Promise<Personnel[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        if (!json || json.length === 0) {
          throw new Error('الملف فارغ أو التنسيق غير مدعوم');
        }

        const mappedPersonnel: Personnel[] = json.map((row: any, idx: number) => {
          // Flexible column recognition in Arabic and English
          const callSign =
            row['النداء'] ||
            row['النداء الأمني'] ||
            row['النداء الأمني (المشفر)'] ||
            row['الكود'] ||
            row['CallSign'] ||
            row['callSign'] ||
            `عنصر-${idx + 1}`;

          const fullName =
            row['الاسم'] ||
            row['الاسم الكامل'] ||
            row['الاسم الرباعي'] ||
            row['FullName'] ||
            row['fullName'] ||
            'بدون اسم';

          const unit =
            row['الجهة'] ||
            row['الجهة التابع لها'] ||
            row['السرية'] ||
            row['الوحدة'] ||
            row['Unit'] ||
            'إدارة الفرق الأمنية';

          const rank =
            row['الرتبة'] ||
            row['الرتبة - الوصف الوظيفي'] ||
            row['الوظيفة'] ||
            row['Rank'] ||
            'عنصر أمني';

          const phone = row['الهاتف'] || row['رقم الهاتف'] || row['Phone'] || '090-0000000';
          const bloodType = row['فصيلة الدم'] || row['BloodType'] || 'O+';

          const isAllowedRaw =
            row['حالة الدخول'] ||
            row['مسموح'] ||
            row['مسموح بالدخول'] ||
            row['IsAllowed'] ||
            row['isAllowed'];
          const isAllowed =
            isAllowedRaw === true ||
            isAllowedRaw === 'مسموح' ||
            isAllowedRaw === 'نعم' ||
            isAllowedRaw === 'yes' ||
            isAllowedRaw === '1' ||
            isAllowedRaw === 1;

          const statusReason = row['سبب المنع'] || row['ملاحظات الإذن'] || row['سبب المنع / ملاحظات الإذن'] || '';
          const nationalId = row['الرقم الوطني'] || row['NationalId'] || '';
          const weaponNumber = row['رقم السلاح'] || row['Weapon'] || '';
          const photoUrl =
            row['رابط الصورة'] ||
            row['الصورة'] ||
            row['PhotoUrl'] ||
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80';

          return {
            id: `imp-${Date.now()}-${idx}`,
            callSign: String(callSign).trim(),
            fullName: String(fullName).trim(),
            unit: String(unit).trim(),
            rank: String(rank).trim(),
            phone: String(phone).trim(),
            bloodType: String(bloodType).trim(),
            isAllowed: isAllowed,
            statusReason: statusReason ? String(statusReason).trim() : undefined,
            photoUrl: String(photoUrl).trim(),
            nationalId: nationalId ? String(nationalId).trim() : undefined,
            weaponNumber: weaponNumber ? String(weaponNumber).trim() : undefined,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        });

        resolve(mappedPersonnel);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};

/**
 * Fetch and Sync from a published Google Sheet CSV URL
 */
export const syncFromGoogleSheetCsv = async (csvUrl: string): Promise<Personnel[]> => {
  // Check if standard web link is given, format into export?format=csv
  let fetchUrl = csvUrl.trim();
  if (fetchUrl.includes('docs.google.com/spreadsheets/d/')) {
    const idMatch = fetchUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (idMatch && idMatch[1]) {
      const sheetId = idMatch[1];
      fetchUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
    }
  }

  const response = await fetch(fetchUrl);
  if (!response.ok) {
    throw new Error(`فشل الاتصال بقوقل شيت (رمز الحالة: ${response.status})`);
  }

  const csvText = await response.text();
  const workbook = XLSX.read(csvText, { type: 'string' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const json: any[] = XLSX.utils.sheet_to_json(worksheet);

  if (!json || json.length === 0) {
    throw new Error('جدول قوقل شيت لا يحتوي على أي صفوف بيانات');
  }

  const mapped: Personnel[] = json.map((row: any, idx: number) => {
    const callSign =
      row['النداء'] ||
      row['النداء الأمني'] ||
      row['النداء الأمني (المشفر)'] ||
      row['الكود'] ||
      row['CallSign'] ||
      `عنصر-${idx + 1}`;

    const fullName =
      row['الاسم'] ||
      row['الاسم الكامل'] ||
      row['الاسم الرباعي'] ||
      row['FullName'] ||
      'بدون اسم';

    const unit =
      row['الجهة'] ||
      row['الجهة التابع لها'] ||
      row['السرية'] ||
      row['الوحدة'] ||
      row['Unit'] ||
      'إدارة الفرق الأمنية';

    const rank =
      row['الرتبة'] ||
      row['الرتبة - الوصف الوظيفي'] ||
      row['الوظيفة'] ||
      row['Rank'] ||
      'عنصر أمني';

    const phone = row['الهاتف'] || row['رقم الهاتف'] || row['Phone'] || '090-0000000';
    const bloodType = row['فصيلة الدم'] || row['BloodType'] || 'O+';

    const isAllowedRaw =
      row['حالة الدخول'] ||
      row['مسموح'] ||
      row['مسموح بالدخول'] ||
      row['IsAllowed'];
    const isAllowed =
      isAllowedRaw === true ||
      isAllowedRaw === 'مسموح' ||
      isAllowedRaw === 'نعم' ||
      isAllowedRaw === 'yes' ||
      isAllowedRaw === '1' ||
      isAllowedRaw === 1;

    const statusReason = row['سبب المنع'] || row['ملاحظات الإذن'] || row['سبب المنع / ملاحظات الإذن'] || '';
    const nationalId = row['الرقم الوطني'] || row['NationalId'] || '';
    const weaponNumber = row['رقم السلاح'] || row['Weapon'] || '';
    const photoUrl =
      row['رابط الصورة'] ||
      row['الصورة'] ||
      row['PhotoUrl'] ||
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80';

    return {
      id: `gsheet-${idx}-${String(callSign).replace(/\s+/g, '-')}`,
      callSign: String(callSign).trim(),
      fullName: String(fullName).trim(),
      unit: String(unit).trim(),
      rank: String(rank).trim(),
      phone: String(phone).trim(),
      bloodType: String(bloodType).trim(),
      isAllowed: isAllowed,
      statusReason: statusReason ? String(statusReason).trim() : undefined,
      photoUrl: String(photoUrl).trim(),
      nationalId: nationalId ? String(nationalId).trim() : undefined,
      weaponNumber: weaponNumber ? String(weaponNumber).trim() : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });

  return mapped;
};
