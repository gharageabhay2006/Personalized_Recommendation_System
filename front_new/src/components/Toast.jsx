import React, { useEffect } from 'react';
import { CheckCircle2, XCircle, Info, AlertCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'info', onClose, duration = 3000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const icons = {
    success: CheckCircle2,
    error: XCircle,
    info: Info,
    warning: AlertCircle,
  };

  const colors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  };

  const Icon = icons[type] || Info;

  return (
    <div className={`min-w-[300px] max-w-md p-4 rounded-lg border shadow-lg flex items-center gap-3 ${colors[type]}`}
      style={{
        animation: 'slideInRight 0.3s ease-out',
      }}>
      <Icon className={`h-5 w-5 shrink-0 ${
        type === 'success' ? 'text-green-600' :
        type === 'error' ? 'text-red-600' :
        type === 'warning' ? 'text-yellow-600' :
        'text-blue-600'
      }`} />
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        onClick={onClose}
        className="shrink-0 hover:opacity-70 transition-opacity"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default Toast;

