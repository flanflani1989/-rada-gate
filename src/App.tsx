/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LoginView } from './components/LoginView';
import { GateScannerView } from './components/GateScannerView';
import { PersonnelManagementView } from './components/PersonnelManagementView';
import { NfcProgrammerView } from './components/NfcProgrammerView';
import { GateLogsView } from './components/GateLogsView';
import { SyncAndBackupView } from './components/SyncAndBackupView';
import { Personnel, GateLog, SyncSettings } from './types';
import {
  getStoredPersonnel,
  savePersonnel,
  getStoredLogs,
  getStoredSettings,
  saveSettings,
} from './services/storage';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('rada_auth_active') === 'true';
  });
  const [currentTab, setCurrentTab] = useState<'scanner' | 'personnel' | 'nfc' | 'logs' | 'sync'>('scanner');
  const [personnelList, setPersonnelList] = useState<Personnel[]>([]);
  const [gateLogs, setGateLogs] = useState<GateLog[]>([]);
  const [settings, setSettings] = useState<SyncSettings>(getStoredSettings());
  const [selectedPersonnelForNfc, setSelectedPersonnelForNfc] = useState<Personnel | null>(null);

  // Load initial data
  useEffect(() => {
    setPersonnelList(getStoredPersonnel());
    setGateLogs(getStoredLogs());
    setSettings(getStoredSettings());
  }, []);

  const handleLoginSuccess = (officerId: string) => {
    localStorage.setItem('rada_auth_active', 'true');
    localStorage.setItem('rada_officer_id', officerId);
    const updatedSettings = {
      ...settings,
      officerName: `عنصر التأمين ${officerId}`,
    };
    saveSettings(updatedSettings);
    setSettings(updatedSettings);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('rada_auth_active');
    setIsAuthenticated(false);
  };

  const handleAddPersonnel = (newPersonnel: Personnel) => {
    const updated = [newPersonnel, ...personnelList];
    setPersonnelList(updated);
    savePersonnel(updated);
  };

  const handleUpdatePersonnel = (updatedPersonnel: Personnel) => {
    const updated = personnelList.map((p) =>
      p.id === updatedPersonnel.id ? updatedPersonnel : p
    );
    setPersonnelList(updated);
    savePersonnel(updated);
  };

  const handleDeletePersonnel = (id: string) => {
    const updated = personnelList.filter((p) => p.id !== id);
    setPersonnelList(updated);
    savePersonnel(updated);
  };

  const handleNewLogAdded = (log: GateLog) => {
    setGateLogs((prev) => [log, ...prev]);
  };

  const handleClearLogs = () => {
    setGateLogs([]);
  };

  const handleUpdateSettings = (newSettings: SyncSettings) => {
    setSettings(newSettings);
  };

  const handleSelectForNfcProgramming = (p: Personnel) => {
    setSelectedPersonnelForNfc(p);
    setCurrentTab('nfc');
  };

  const handleBulkUpdatePersonnel = (newList: Personnel[]) => {
    setPersonnelList(newList);
    savePersonnel(newList);
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0e17] text-slate-100 flex flex-col selection:bg-[#c5a059] selection:text-black">
      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onLogout={handleLogout}
        settings={settings}
        personnelCount={personnelList.length}
        logsCount={gateLogs.length}
      />

      {/* Main Screen Content */}
      <main className="flex-1 pb-16">
        {currentTab === 'scanner' && (
          <GateScannerView
            personnelList={personnelList}
            settings={settings}
            onNewLogAdded={handleNewLogAdded}
            onNavigateToPersonnel={() => setCurrentTab('personnel')}
          />
        )}

        {currentTab === 'personnel' && (
          <PersonnelManagementView
            personnelList={personnelList}
            onAddPersonnel={handleAddPersonnel}
            onUpdatePersonnel={handleUpdatePersonnel}
            onDeletePersonnel={handleDeletePersonnel}
            onSelectForNfcProgramming={handleSelectForNfcProgramming}
          />
        )}

        {currentTab === 'nfc' && (
          <NfcProgrammerView
            personnelList={personnelList}
            selectedPersonnel={selectedPersonnelForNfc}
            onSelectPersonnel={(p) => setSelectedPersonnelForNfc(p)}
          />
        )}

        {currentTab === 'logs' && (
          <GateLogsView logs={gateLogs} onClearLogs={handleClearLogs} />
        )}

        {currentTab === 'sync' && (
          <SyncAndBackupView
            personnelList={personnelList}
            settings={settings}
            onUpdatePersonnelList={handleBulkUpdatePersonnel}
            onUpdateSettings={handleUpdateSettings}
          />
        )}
      </main>

      {/* Bottom Military Footer */}
      <footer className="bg-[#070a10] border-t border-slate-900/80 py-3.5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-400">جهاز الردع لمكافحة الإرهاب والجريمة المنظمة • إدارة الفرق الأمنية</span>
          <span className="font-mono text-[11px] text-[#c5a059]/80">منظومة البوابة الإلكترونية المشفرة NFC v2.4</span>
        </div>
      </footer>
    </div>
  );
}

