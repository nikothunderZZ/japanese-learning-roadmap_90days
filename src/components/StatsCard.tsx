import { motion } from 'framer-motion';
import { useState, useCallback } from 'react';
import type { CandleData, SaveData } from '../types';
import { CandlestickMini } from './CandlestickMini';
import { CandlestickModal } from './CandlestickModal';
import { ResetModal } from './ResetModal';
import { getBackupInfo, setBackupInfo, formatDate, localDateString } from '../utils/storage';
import { SeasonDecor } from '../season/SeasonDecor';

const APP_NAME = 'Roadmap Bahasa Jepang 90 Hari';
const APP_VERSION = 1;

interface ImportedBackup {
  appName: string;
  version: number;
  exportedAt: string;
  data: SaveData;
}

const CalendarIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
    <rect x="3" y="5" width="18" height="16" rx="2.5" stroke="var(--accent)" strokeWidth="1.5" fill="var(--accent)" fillOpacity="0.1" />
    <path d="M8 2v4M16 2v4" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="8" y="10" width="8" height="2.5" rx="1.25" fill="var(--accent)" fillOpacity="0.7" />
    <circle cx="15.5" cy="15.5" r="1.2" fill="var(--accent)" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const UploadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 9v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9" />
    <polyline points="17 14 12 19 7 14" />
    <line x1="12" y1="4" x2="12" y2="19" />
  </svg>
);

interface RestoreDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  importData: ImportedBackup;
  currentCompletedDays: number;
}

const RestoreDialog = ({ open, onConfirm, onCancel, importData, currentCompletedDays }: RestoreDialogProps) => {
  if (!open) return null;
  const { data, exportedAt } = importData;
  const startDate = data.start || '-';
  const dayCount = Object.keys(data.done || {}).length;
  const d = new Date(exportedAt);
  const day = d.getDate();
  const month = d.toLocaleString('id-ID', { month: 'short' });
  const year = d.getFullYear();
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center"
      style={{ background: 'var(--modal-overlay)' }}
      onClick={onCancel}
    >
      <div
        className="relative"
        style={{
          background: 'var(--modal-bg)',
          borderRadius: '16px',
          width: 'min(520px, 92vw)',
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          boxShadow: '0 12px 40px var(--modal-shadow)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center" style={{ marginBottom: '20px', textWrap: 'balance' }}>
          <p className="text-xl font-black" style={{ marginBottom: '0', textWrap: 'balance', textAlign: 'center', color: 'var(--danger-strong)' }}>
            Pulihkan cadangan?
          </p>
        </div>

        <div style={{ background: 'var(--danger-bg)', borderRadius: '8px', padding: '20px 24px' }}>
          <p className="text-base font-bold" style={{ marginBottom: '8px', color: 'var(--text-main)' }}>
            Isi cadangan:
          </p>
          <ul style={{ margin: 0, paddingLeft: '20px', textAlign: 'left' }}>
            <li style={{ marginBottom: '6px' }}>Tanggal mulai: {startDate}</li>
            <li style={{ marginBottom: '6px' }}>Hari tercatat: {dayCount}</li>
            <li style={{ marginBottom: '6px' }}>Hari selesai: {currentCompletedDays}</li>
            <li>Diekspor: {day} ${month} ${year}, ${hours}.${minutes}</li>
          </ul>
        </div>

        <p className="text-sm font-medium" style={{ marginBottom: '20px', textAlign: 'center', color: 'var(--danger-strong)' }}>
          Progres saat ini akan ditimpa oleh isi cadangan ini.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button
            onClick={onConfirm}
            className="font-bold rounded-xl transition-colors text-sm"
            style={{
              padding: '12px 24px',
              width: '100%',
              whiteSpace: 'nowrap',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger-strong)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--danger-strong)'; e.currentTarget.style.color = 'var(--on-accent)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--danger-bg)'; e.currentTarget.style.color = 'var(--danger-strong)'; }}
          >
            Pulihkan
          </button>
          <button
            onClick={onCancel}
            className="font-bold rounded-xl transition-colors text-sm"
            style={{
              padding: '12px 24px',
              width: '100%',
              whiteSpace: 'nowrap',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--accent)',
              color: 'var(--on-accent)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--accent-strong)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--accent)'; }}
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
};

interface ErrorDialogProps {
  open: boolean;
  message: string;
  onClose: () => void;
}

const ErrorDialog = ({ open, message, onClose }: ErrorDialogProps) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center"
      style={{ background: 'var(--modal-overlay)' }}
      onClick={onClose}
    >
      <div
        className="relative"
        style={{
          background: 'var(--modal-bg)',
          borderRadius: '12px',
          width: 'min(440px, 92vw)',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          boxShadow: '0 12px 40px var(--modal-shadow)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm font-medium" style={{ color: 'var(--danger-strong)' }}>{message}</p>
        <button
          onClick={onClose}
          className="font-bold rounded-xl text-sm px-4 py-2"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--on-accent)'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--accent-strong)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--accent)'; }}
        >
          Tutup
        </button>
      </div>
    </div>
  );
};

interface StatsCardProps {
  currentDay: number;
  completedDays: number;
  streak: number;
  totalPercentage: number;
  startDate: string;
  data: SaveData;
  onStartDateChange: (date: string) => void;
  onRestore: (data: SaveData) => void;
  onReset: () => void;
  candles: CandleData[];
}

export const StatsCard = ({
  currentDay,
  completedDays,
  streak,
  totalPercentage,
  startDate,
  data,
  onStartDateChange,
  onRestore,
  onReset,
  candles
}: StatsCardProps) => {
  const [showCandleModal, setShowCandleModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [importData, setImportData] = useState<ImportedBackup | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const today = localDateString();
  const hasStarted = startDate !== '';

  const backupInfo = getBackupInfo();

  let backupText = 'Belum pernah dicadangkan';
  let backupTextColor = 'var(--text-secondary)';

  if (backupInfo) {
    const lastExport = new Date(backupInfo.exportedAt).getTime();
    const now = Date.now();
    const daysDiff = (now - lastExport) / 86400000;
    const d = new Date(backupInfo.exportedAt);
    const day = d.getDate();
    const month = d.toLocaleString('id-ID', { month: 'short' });
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    backupText = `Cadangan terakhir: ${day} ${month} ${year}, ${hours}.${minutes}`;
    if (daysDiff > 7) {
      backupTextColor = '#f97316';
    }
  } else if (currentDay > 3) {
    backupTextColor = '#f97316';
  }

  const handleExport = useCallback(() => {
    const now = new Date();
    const dateStr = localDateString(now);
    const payload = {
      appName: APP_NAME,
      version: APP_VERSION,
      exportedAt: now.toISOString(),
      data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadmap-jepang-cadangan-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupInfo({ filename: a.download, exportedAt: now.toISOString() });
  }, [data]);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target?.result as string);
          if (
            typeof parsed !== 'object' ||
            parsed === null ||
            parsed.appName !== APP_NAME ||
            parsed.version !== APP_VERSION ||
            !parsed.data ||
            typeof parsed.data.start !== 'string' ||
            typeof parsed.data.done !== 'object' ||
            parsed.data.done === null ||
            Array.isArray(parsed.data.done)
          ) {
            setErrorMessage('File cadangan tidak valid: nama aplikasi, versi, atau bentuk data tidak cocok.');
            return;
          }
          setImportData(parsed);
          setErrorMessage(null);
          setShowRestoreModal(true);
        } catch {
          setErrorMessage('File cadangan tidak valid: tidak dapat dibaca sebagai JSON.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, []);

  const handleConfirmRestore = useCallback(() => {
    if (!importData) return;
    const previousData = { start: data.start, done: { ...data.done } };
    try {
      onRestore(importData.data);
    } catch {
      onRestore(previousData);
      setErrorMessage('Gagal memulihkan cadangan. Data dikembalikan ke kondisi sebelumnya.');
      return;
    }
    setImportData(null);
    setShowRestoreModal(false);
    setErrorMessage(null);
  }, [data, onRestore, importData]);

  return (
    <>
      <section className="w-full">
        <div className="stats-grid">
          <motion.div
            className="stat-card"
            whileHover={{ y: -2, boxShadow: '0 12px 32px var(--shadow-2)' }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-center">
              <div className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>Hari ke-</div>
              <div className="flex items-center justify-center gap-[12px] mt-2">
                <CalendarIcon />
                <div className="text-5xl font-black" style={{ color: 'var(--accent-strong)' }}>{currentDay}</div>
              </div>
            </div>
            <SeasonDecor seed="stats-day" />
          </motion.div>

          <motion.div
            className="stat-card"
            whileHover={{ y: -2, boxShadow: '0 12px 32px var(--shadow-2)' }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-center mb-3">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="text-5xl font-black" style={{ color: 'var(--accent-strong)' }}>{completedDays}/90</div>
                <span className="text-2xl self-end pb-1" aria-hidden="true" style={{ color: 'var(--accent-strong)', opacity: 0.7 }}>{totalPercentage.toFixed(1)}%</span>
              </div>
              <div className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>Hari selesai</div>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden mb-2" style={{ background: 'var(--duration-bg)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${totalPercentage}%` }}
                transition={{ delay: 0.3, duration: 0.8, ease: [0.2, 0.9, 0.3, 1] }}
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, var(--accent), var(--accent-strong))',
                  backgroundSize: '200% 100%',
                  animation: 'shimmer 2.4s linear infinite'
                }}
              />
            </div>
            {streak > 0 && (
              <div className="text-center">
                <span className="text-sm font-bold flex items-center justify-center gap-1" style={{ color: 'var(--danger)' }}>
                  <span aria-hidden="true">🔥</span>
                  {streak} hari
                </span>
              </div>
            )}
            <SeasonDecor seed="stats-done" />
          </motion.div>

          <motion.div 
            className="stat-card candle-card flex flex-col"
            onClick={() => setShowCandleModal(true)}
            whileHover={{ y: -2, boxShadow: '0 12px 32px var(--shadow-2)' }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-sm font-bold mb-2" style={{ color: 'var(--text-secondary)' }}>Candlestick 7 hari</div>
            <div className="flex-1 relative">
              <CandlestickMini candles={candles} currentDay={currentDay} />
            </div>
            <SeasonDecor seed="stats-candle" />
          </motion.div>
        </div>

        <div className="start-panel">
          {!hasStarted ? (
            <div className="flex flex-wrap gap-4 items-center justify-center w-full">
              <label className="flex items-center gap-3 text-base font-bold" style={{ color: 'var(--text-secondary)' }}>
                Pilih tanggal mulai:
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => onStartDateChange(e.target.value)}
                  className="border-2 rounded-xl font-normal focus:outline-none"
                  style={{
                    padding: '10px 18px',
                    minHeight: '44px',
                    borderColor: 'var(--accent)'
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-strong)'; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; }}
                />
              </label>
              <button
                onClick={() => onStartDateChange(startDate || today)}
                className="font-bold rounded-xl transition-colors"
                style={{
                  padding: '10px 28px',
                  minHeight: '44px',
                  whiteSpace: 'nowrap',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--on-accent)'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--accent-strong)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--accent)'; }}
              >
                Mulai Belajar
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between w-full gap-3">
                <div className="text-base font-bold flex flex-col gap-1" style={{ color: 'var(--text-secondary)' }}>
                  <div>Mulai sejak: <span style={{ color: 'var(--accent-strong)' }}>{formatDate(startDate, 1)}</span></div>
                  <div style={{ color: backupTextColor }}>{backupText}</div>
                </div>
                <div className="flex gap-2" style={{ flexWrap: 'nowrap' }}>
                  <button
                    onClick={handleExport}
                    className="font-bold rounded-xl border transition-colors text-sm"
                    style={{
                      padding: '8px 14px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: 'var(--card-bg-solid)',
                      color: 'var(--text-main)',
                      borderColor: 'var(--border-muted)'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--step-hover)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--card-bg-solid)'; }}
                  >
                    <DownloadIcon />
                    <span>Cadangkan</span>
                  </button>
                  <button
                    onClick={handleImport}
                    className="font-bold rounded-xl border transition-colors text-sm"
                    style={{
                      padding: '8px 14px',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: 'var(--card-bg-solid)',
                      color: 'var(--text-main)',
                      borderColor: 'var(--border-muted)'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--step-hover)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--card-bg-solid)'; }}
                  >
                    <UploadIcon />
                    <span>Pulihkan</span>
                  </button>
                  <button
                    onClick={() => setShowResetModal(true)}
                    className="font-bold rounded-xl transition-colors text-sm"
                    style={{
                      padding: '8px 16px',
                      whiteSpace: 'nowrap',
                      backgroundColor: 'var(--danger-bg)',
                      color: 'var(--danger-strong)'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--danger-strong)'; e.currentTarget.style.color = 'var(--on-accent)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--danger-bg)'; e.currentTarget.style.color = 'var(--danger-strong)'; }}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="time-budget-bar">
          <div className="time-budget-bar__inner">
            Tanpa speaking. Jatah 3 jam per hari: aksara 30 menit, chunk 45 menit, listening 60 menit, reading 30 menit, dan catatan 15 menit.
            <SeasonDecor seed="time-budget" />
          </div>
        </div>
      </section>

      {showCandleModal && (
        <CandlestickModal 
          candles={candles}
          currentDay={currentDay}
          onClose={() => setShowCandleModal(false)}
        />
      )}

      {showResetModal && (
        <ResetModal
          completedDays={completedDays}
          onConfirm={() => {
            onReset();
            setShowResetModal(false);
          }}
          onCancel={() => setShowResetModal(false)}
        />
      )}

      {showRestoreModal && importData && (
        <RestoreDialog
          open={showRestoreModal}
          onConfirm={handleConfirmRestore}
          onCancel={() => {
            setShowRestoreModal(false);
            setImportData(null);
            setErrorMessage(null);
          }}
          importData={importData}
          currentCompletedDays={completedDays}
        />
      )}

      <ErrorDialog
        open={!!errorMessage}
        message={errorMessage || ''}
        onClose={() => setErrorMessage(null)}
      />
    </>
  );
};