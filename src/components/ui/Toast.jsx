import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle } from 'lucide-react';

let toastListeners = [];

export function showToast(message, type = 'success') {
    toastListeners.forEach(fn => fn({ message, type, id: Date.now() }));
}

export default function ToastContainer() {
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const listener = (toast) => {
            setToasts(prev => [...prev, toast]);
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== toast.id));
            }, 3500);
        };
        toastListeners.push(listener);
        return () => {
            toastListeners = toastListeners.filter(l => l !== listener);
        };
    }, []);

    const colors = {
        success: { color: 'var(--color-success)', bg: 'var(--color-success-10)', Icon: CheckCircle2 },
        error:   { color: 'var(--color-danger)',  bg: 'var(--color-danger-10)',  Icon: XCircle },
        info:    { color: 'var(--color-primary-light)', bg: 'var(--color-primary-10)', Icon: Info },
        warning: { color: 'var(--color-warning)', bg: 'var(--color-warning-10)', Icon: AlertTriangle },
    };

    return (
        <div
            aria-live="polite"
            style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                left: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                zIndex: 'var(--z-toast)',
                maxWidth: 'calc(100vw - 32px)',
            }}>
            {toasts.map(toast => {
                const c = colors[toast.type] || colors.success;
                const Icon = c.Icon;
                return (
                    <div
                        key={toast.id}
                        role={toast.type === 'error' ? 'alert' : 'status'}
                        style={{
                            position: 'relative',
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px 12px 18px',
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-default)',
                            borderRadius: 'var(--radius-lg)',
                            boxShadow: 'var(--shadow-xl)',
                            minWidth: 'min(300px, calc(100vw - 32px))',
                            maxWidth: '420px',
                            animation: 'slideIn 260ms var(--ease-out)',
                        }}>
                        <span style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: '4px',
                            backgroundColor: c.color,
                        }} />
                        <span style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            backgroundColor: c.bg,
                            color: c.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}>
                            <Icon size={17} />
                        </span>
                        <span style={{
                            color: 'var(--text-primary)',
                            fontSize: 'var(--text-sm)',
                            fontWeight: 'var(--font-medium)',
                            lineHeight: 1.45,
                        }}>
                            {toast.message}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}
