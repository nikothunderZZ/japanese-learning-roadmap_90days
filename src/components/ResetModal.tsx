import { useState, useMemo } from 'react';

interface ResetModalProps {
  completedDays: number;
  onConfirm: () => void;
  onCancel: () => void;
}

const COACH_QUOTES = [
  "Baru segini sudah mau balik ke garis start? Berdiri dan kerjakan tugasmu!",
  "N3 tidak datang ke orang yang hobi mengulang hari pertama!",
  "Alasanmu rajin sekali. Sekarang giliran kamu yang rajin!",
  "Tombol reset bukan pintu darurat. Balik belajar!",
  "Kamu pikir mulai ulang akan lebih mudah? Semua orang merasa begitu. Semua orang salah.",
  "90 hari bukan cuma angka. Ini komitmen. Kamu siap buang komitmenmu?",
  "Orang yang berhenti di tengah jalan tidak pernah tahu rasanya sampai.",
  "Reset tidak akan membuat kamu lebih siap. Yang membuatmu siap adalah melanjutkan."
];

const REQUIRED_TEXT = "Saya memilih menyerah dan menghapus semua progres saya";

export const ResetModal = ({ completedDays, onConfirm, onCancel }: ResetModalProps) => {
  const [input, setInput] = useState('');
  const quote = useMemo(() => COACH_QUOTES[Math.floor(Math.random() * COACH_QUOTES.length)], []);
  const isMatch = input === REQUIRED_TEXT;

  return (
    <div 
      className="fixed inset-0 z-[1000] flex items-center justify-center"
      style={{ background: 'var(--modal-overlay)' }}
      onClick={onCancel}
    >
      <div 
        className="relative p-6"
        style={{ 
          background: 'var(--modal-bg)',
          borderRadius: '16px',
          width: 'min(520px, 92vw)',
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '0px',
          boxShadow: '0 12px 40px var(--modal-shadow)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center" style={{ marginBottom: '20px', textWrap: 'balance' }}>
          <p className="text-xl font-black" style={{ marginBottom: '0', textWrap: 'balance', textAlign: 'center', color: 'var(--danger-strong)' }}>
            {quote}
          </p>
        </div>

        <div style={{ background: 'var(--danger-bg)', borderRadius: '8px', padding: '20px 24px', marginBottom: '20px' }}>
          <p className="text-base font-bold" style={{ marginBottom: '8px', color: 'var(--text-main)' }}>
            Yang akan hilang:
          </p>
          <ul style={{ margin: 0, paddingLeft: '20px', textAlign: 'left' }}>
            <li style={{ marginBottom: '6px' }}>{completedDays} hari selesai</li>
            <li style={{ marginBottom: '6px' }}>Semua progres tugas</li>
            <li>Tanggal mulai</li>
          </ul>
        </div>

        <label className="text-sm font-bold" style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
          Ketik kalimat berikut untuk melanjutkan:
        </label>
        <p className="text-xs italic" style={{ marginBottom: '20px', color: 'var(--text-muted)' }}>
          "{REQUIRED_TEXT}"
        </p>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoFocus
          autoComplete="off"
          onPaste={(e) => e.preventDefault()}
          className="w-full border-2 rounded-lg px-4 py-2 text-sm focus:outline-none"
          placeholder="Ketik di sini..."
          style={{ padding: '8px 12px', fontSize: '14px', marginBottom: '20px', borderColor: 'var(--border-muted)', background: 'var(--card-bg-solid)', color: 'var(--text-main)' }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button
            onClick={onCancel}
            className="font-bold rounded-xl transition-colors text-lg"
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
            Lanjut Belajar
          </button>
          <button
            onClick={onConfirm}
            disabled={!isMatch}
            className="font-bold text-sm transition-colors rounded-xl"
            style={{ 
              padding: '10px 20px', 
              width: '100%',
              whiteSpace: 'nowrap',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isMatch ? 'var(--danger-strong)' : 'var(--status-terkunci-bg)',
              color: isMatch ? 'var(--on-accent)' : 'var(--status-terkunci-text)',
            }}
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
};
