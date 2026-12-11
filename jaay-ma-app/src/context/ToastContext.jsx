import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        return {
            toast: () => {},
            success: () => {},
            error: () => {},
            info: () => {},
        };
    }
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const addToast = useCallback((message, type = 'success', options = {}) => {
        const id = Date.now() + Math.random();
        const duration = options.duration || 3500;
        const toastItem = {
            id,
            message,
            type,
            actionLabel: options.actionLabel,
            onAction: options.onAction,
        };

        setToasts((prev) => [...prev.slice(-3), toastItem]);

        setTimeout(() => {
            removeToast(id);
        }, duration);
    }, [removeToast]);

    const success = useCallback((msg, opts) => addToast(msg, 'success', opts), [addToast]);
    const error = useCallback((msg, opts) => addToast(msg, 'error', opts), [addToast]);
    const info = useCallback((msg, opts) => addToast(msg, 'info', opts), [addToast]);

    const iconMap = {
        success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
        error: <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />,
        info: <Info className="w-5 h-5 text-blue-500 shrink-0" />,
    };

    const borderMap = {
        success: 'border-emerald-200/80',
        error: 'border-red-200/80',
        info: 'border-blue-200/80',
    };

    return (
        <ToastContext.Provider value={{ toast: addToast, success, error, info }}>
            {children}

            <div className="fixed bottom-5 right-5 z-[120] flex flex-col gap-3 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {toasts.map((t) => (
                        <motion.div
                            key={t.id}
                            layout
                            initial={{ opacity: 0, y: 24, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.94 }}
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            className={`pointer-events-auto bg-white/95 backdrop-blur-xl border ${borderMap[t.type] || 'border-neutral-200'} shadow-2xl shadow-black/10 rounded-2xl px-4 py-3.5 flex items-center gap-3`}
                        >
                            {iconMap[t.type] || iconMap.info}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-neutral-900 leading-snug">
                                    {t.message}
                                </p>
                                {t.actionLabel && t.onAction && (
                                    <button
                                        onClick={() => {
                                            t.onAction();
                                            removeToast(t.id);
                                        }}
                                        className="mt-1 text-xs font-bold text-primary-600 hover:text-primary-700 underline underline-offset-2"
                                    >
                                        {t.actionLabel}
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={() => removeToast(t.id)}
                                className="p-1 rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
                                aria-label="Fermer la notification"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};
