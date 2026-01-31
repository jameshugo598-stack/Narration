
import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'error' | 'success' | 'info';
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose, duration = 5000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const bgColor = {
    error: 'bg-[#E60000]',
    success: 'bg-green-600',
    info: 'bg-blue-600'
  }[type];

  return (
    <div className={`fixed top-24 right-4 z-50 ${bgColor} text-white px-6 py-4 rounded-sm shadow-xl border border-white/20 min-w-[300px] max-w-md animate-in slide-in-from-right`}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-bold uppercase tracking-wider">{message}</p>
        <button
          onClick={onClose}
          className="text-white/80 hover:text-white transition-colors"
          aria-label="Close notification"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
