import { X } from 'lucide-react';
import { useEffect } from 'react';

interface ReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReferenceModal({ isOpen, onClose }: ReferenceModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const imageSrc = `${normalizedBase}assets/aistudio/Order_8c75b66b.png`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reference-chart-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90dvh] rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <h2 id="reference-chart-title" className="text-sm font-semibold text-slate-900">
            Reference Order Chart (Order.png)
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reference chart"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 bg-slate-50 flex justify-center">
          <img
            src={imageSrc}
            alt="44 Thai consonants traditional order chart"
            referrerPolicy="no-referrer"
            className="max-w-full h-auto rounded-lg border border-slate-200"
          />
        </div>
      </div>
    </div>
  );
}
