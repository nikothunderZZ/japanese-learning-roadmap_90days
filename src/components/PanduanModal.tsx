import { useEffect, useRef } from 'react';
import type { Panduan } from '../panduan';

interface PanduanModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: Panduan;
  title: string;
}

export const InfoIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--accent)"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const PanduanModal = ({
  isOpen,
  onClose,
  data,
  title
}: PanduanModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = 'hidden';
      modalRef.current?.focus();
    } else {
      document.body.style.overflow = '';
      previousActiveElement.current?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="panduan-modal-overlay"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="panduan-title"
    >
      <div
        ref={modalRef}
        className="panduan-modal"
        tabIndex={-1}
        style={{ borderLeftColor: 'var(--accent)' }}
      >
        <div className="panduan-modal-header">
          <h2 id="panduan-title" className="panduan-modal-title">{title}</h2>
          <button
            className="panduan-modal-close"
            onClick={onClose}
            aria-label="Tutup panduan"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="panduan-modal-content">
          <section className="panduan-section">
            <h3 className="panduan-section-title">Maksud</h3>
            <p className="panduan-text">{data.maksud}</p>
          </section>

          <section className="panduan-section">
            <h3 className="panduan-section-title">Cara</h3>
            <ol className="panduan-steps">
              {data.cara.map((step, i) => (
                <li key={i} className="panduan-step">
                  {step}
                </li>
              ))}
            </ol>
          </section>

          <section className="panduan-section">
            <h3 className="panduan-section-title">Contoh</h3>
            <p className="panduan-text">{data.contoh}</p>
          </section>

          <section className="panduan-section">
            <h3 className="panduan-section-title">Kalau bingung</h3>
            <p className="panduan-text">{data.bingung}</p>
          </section>
        </div>
      </div>
    </div>
  );
};
