import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import { ChevronDown } from 'lucide-react';

const SelectContext = createContext(null);

export const Select = ({ children, value: controlledValue, onValueChange, disabled }) => {
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(controlledValue || '');
  
  // Sync internal value when controlled value changes
  useEffect(() => {
    if (controlledValue !== undefined) {
      setInternalValue(controlledValue);
    }
  }, [controlledValue]);
  
  // Use controlled value if provided, otherwise use internal state
  const selectedValue = controlledValue !== undefined ? controlledValue : internalValue;

  const handleValueChange = (newValue) => {
    console.log('Select handleValueChange called with:', newValue); // Debug log
    setInternalValue(newValue);
    setOpen(false);
    if (onValueChange) {
      onValueChange(newValue);
    } else {
      console.warn('Select onValueChange callback is not provided');
    }
  };

  return (
    <SelectContext.Provider value={{ open, setOpen, selectedValue, handleValueChange, disabled }}>
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  );
};

export const SelectTrigger = ({ className = '', children }) => {
  const context = useContext(SelectContext);
  const triggerRef = useRef(null);

  if (!context) {
    console.error('SelectTrigger must be used within Select');
    return null;
  }

  const { open, setOpen, selectedValue } = context;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (triggerRef.current && !triggerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, setOpen]);

  // Get the label for selected value from SelectValue
  const displayLabel = React.Children.toArray(children).find(
    child => child.type?.name === 'SelectValue'
  )?.props?.children || selectedValue || 'Select...';

  return (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => setOpen(!open)}
      disabled={context?.disabled}
      className={`flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
      <ChevronDown className={`h-4 w-4 opacity-50 transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
  );
};

export const SelectValue = ({ placeholder }) => {
  const context = useContext(SelectContext);
  
  if (!context) {
    return <span>{placeholder}</span>;
  }
  
  const { selectedValue } = context;
  
  // If no value selected, show placeholder
  if (!selectedValue) {
    return <span className="text-gray-500">{placeholder}</span>;
  }
  
  // Map value to label
  const valueToLabel = {
    'male': 'Male',
    'female': 'Female',
    'other': 'Other',
  };
  
  const displayLabel = valueToLabel[selectedValue.toLowerCase()] || selectedValue;
  
  return <span>{displayLabel}</span>;
};

export const SelectContent = ({ className = '', children }) => {
  const context = useContext(SelectContext);

  if (!context) {
    return null;
  }

  const { open } = context;

  if (!open) return null;

  return (
    <div className="absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-white p-1 shadow-md">
      <div className={className}>
        {children}
      </div>
    </div>
  );
};

export const SelectItem = ({ className = '', value, children }) => {
  const context = useContext(SelectContext);

  if (!context) {
    return null;
  }

  const { handleValueChange, selectedValue, disabled } = context;

  const isSelected = selectedValue === value;

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('SelectItem clicked with value:', value); // Debug log
    if (!disabled && handleValueChange) {
      handleValueChange(value);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none ${
        isSelected ? 'bg-rose-50 text-rose-600' : 'hover:bg-gray-100'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
      {isSelected && <span className="ml-auto text-rose-600">✓</span>}
    </div>
  );
};

