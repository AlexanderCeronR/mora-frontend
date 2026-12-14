export default function Badge({ children, variant = 'default' }) {
    const variants = {
        default:  { bg: 'var(--bg-overlay)', color: 'var(--text-secondary)' },
        primary:  { bg: 'var(--color-primary-10)', color: 'var(--color-primary-light)' },
        accent:   { bg: 'var(--color-accent-10)', color: 'var(--color-accent-light)' },
        success:  { bg: 'var(--color-success-10)', color: 'var(--color-success)' },
        danger:   { bg: 'var(--color-danger-10)', color: 'var(--color-danger)' },
        warning:  { bg: 'var(--color-warning-10)', color: 'var(--color-warning)' },
        info:     { bg: 'var(--color-info-10)', color: 'var(--color-info)' },
    };

    const v = variants[variant] || variants.default;

    return (
        <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '3px 10px',
            whiteSpace: 'nowrap',
            borderRadius: 'var(--radius-full)',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-semibold)',
            letterSpacing: '0.4px',
            textTransform: 'uppercase',
            backgroundColor: v.bg,
            color: v.color,
            border: `1px solid color-mix(in srgb, ${v.color} 28%, transparent)`,
        }}>
            {children}
        </span>
    );
}