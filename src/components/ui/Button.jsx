export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    disabled = false,
    onClick,
    type = 'button',
    fullWidth = false,
    style: extraStyle = {}
}) {
    const base = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontFamily: 'var(--font-sans)',
        fontWeight: 'var(--font-semibold)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid transparent',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all var(--transition-fast)',
        width: fullWidth ? '100%' : 'auto',
        opacity: disabled ? 0.5 : 1,
        textDecoration: 'none',
        whiteSpace: 'nowrap',
    };

    const sizes = {
        sm: { padding: '7px 14px', fontSize: 'var(--text-sm)', minHeight: '34px' },
        md: { padding: '10px 20px', fontSize: 'var(--text-base)', minHeight: '42px' },
        lg: { padding: '14px 28px', fontSize: 'var(--text-lg)', minHeight: '50px' },
    };

    const variants = {
        primary: {
            background: 'var(--gradient-primary)',
            color: 'white',
            boxShadow: 'var(--shadow-glow), inset 0 1px 0 rgba(255,255,255,0.16)',
        },
        accent: {
            background: 'var(--gradient-accent)',
            color: 'white',
            boxShadow: 'var(--shadow-glow-accent), inset 0 1px 0 rgba(255,255,255,0.16)',
        },
        danger: {
            background: 'var(--gradient-danger)',
            color: 'white',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
        },
        ghost: {
            background: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-default)',
        },
        subtle: {
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-default)',
        },
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`ui-btn ui-btn--${variant}`}
            style={{
                ...base,
                ...sizes[size],
                ...variants[variant],
                ...extraStyle
            }}>
            {children}
        </button>
    );
}