import React from 'react';

export const Badge = ({ className = '', variant = 'default', children, ...props }) => {
  const variantClasses = {
    default: 'bg-rose-100 text-rose-800',
    secondary: 'bg-gray-100 text-gray-800',
    outline: 'border border-gray-300 bg-transparent',
  };

  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${variantClasses[variant] || variantClasses.default} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

