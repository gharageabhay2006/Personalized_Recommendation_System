import React, { useState, createContext, useContext } from 'react';
import { X } from 'lucide-react';

const DialogContext = createContext(null);

export const Dialog = ({ children, open: controlledOpen, onOpenChange }) => {
  const [internalOpen, setInternalOpen] = useState(false);
  
  // Use controlled open if provided, otherwise use internal state
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  
  const setIsOpen = React.useCallback((value) => {
    if (onOpenChange) {
      onOpenChange(value);
    } else {
      setInternalOpen(value);
    }
  }, [onOpenChange]);

  const contextValue = React.useMemo(() => ({ 
    open: isOpen, 
    setOpen: setIsOpen 
  }), [isOpen, setIsOpen]);

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
    </DialogContext.Provider>
  );
};

export const DialogTrigger = ({ asChild, children }) => {
  const context = useContext(DialogContext);
  
  if (!context) {
    console.error('DialogTrigger must be used within Dialog');
    return null;
  }
  
  const { setOpen } = context;
  
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onClick: (e) => {
        if (children.props.onClick) {
          children.props.onClick(e);
        }
        setOpen(true);
      },
    });
  }
  
  return (
    <div onClick={() => setOpen(true)} className="cursor-pointer">
      {children}
    </div>
  );
};

export const DialogContent = ({ className = '', children, onClose }) => {
  const context = useContext(DialogContext);
  
  if (!context) {
    console.error('DialogContent must be used within Dialog');
    return null;
  }
  
  const { open } = context;
  
  if (!open) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      const { setOpen } = context;
      setOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
      <div className={`relative z-[9999] w-full max-w-lg rounded-lg border bg-white p-4 sm:p-6 shadow-2xl max-h-[95vh] overflow-y-auto ${className}`}>
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
        {children}
      </div>
    </div>
  );
};

export const DialogHeader = ({ className = '', children }) => {
  return (
    <div className={`flex flex-col space-y-1.5 text-center sm:text-left ${className}`}>
      {children}
    </div>
  );
};

export const DialogTitle = ({ className = '', children, as: Component = 'h2' }) => {
  return (
    <Component className={`text-lg font-semibold leading-none tracking-tight ${className}`}>
      {children}
    </Component>
  );
};

