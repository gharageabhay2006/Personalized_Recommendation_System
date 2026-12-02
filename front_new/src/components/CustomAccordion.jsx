import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const CustomAccordion = ({ title, children, value, expandedFilter, onToggle }) => {
  const isExpanded = expandedFilter === value;
  
  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => onToggle(isExpanded ? null : value)}
        className="w-full py-4 flex items-center justify-between text-left hover:text-rose-600 transition-colors"
      >
        <span className="font-medium">{title}</span>
        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-96 pb-4' : 'max-h-0'}`}>
        {children}
      </div>
    </div>
  );
};

export default CustomAccordion;

