import { useLocation } from 'react-router-dom';

const titulos = {
    '/dashboard':  { titulo: 'KPIs',  sub: 'Ventas y Satisfacción' },
    '/mesas':      { titulo: 'Mesas',      sub: 'Estado del salón' },
    '/menu':       { titulo: 'Menú',       sub: 'Productos y categorías' },
    '/pedidos':    { titulo: 'Pedidos',    sub: 'Gestión de órdenes' },
    '/caja':       { titulo: 'Caja',       sub: 'Pagos y facturación' },
    '/usuarios':   { titulo: 'Usuarios',   sub: 'Gestión del equipo' },
    '/supervisor': { titulo: 'Supervisor', sub: 'Asignación y actividad' },
    '/cocina':     { titulo: 'Cocina',     sub: 'Cola de preparación' },
};

export default function Header({ menuBtn }) {
    const location = useLocation();
    const info = titulos[location.pathname] || { titulo: 'MORA', sub: '' };

    return (
        <header style={styles.header}>
            <div style={styles.left}>
                {menuBtn}
                <div>
                    <h1 style={styles.titulo}>{info.titulo}</h1>
                    {info.sub && <p style={styles.sub}>{info.sub}</p>}
                </div>
            </div>
            <div className="hide-mobile" style={styles.right}>
                <div style={styles.pill}>
                    <div style={styles.dot} />
                    Sistema activo
                </div>
            </div>
        </header>
    );
}

const styles = {
    header: {
        height: '68px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        /* a la derecha queda espacio para el botón de sonido de los llamados */
        padding: '0 64px 0 var(--space-6)',
        borderBottom: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--header-bg)',
        backdropFilter: 'blur(14px) saturate(140%)',
        WebkitBackdropFilter: 'blur(14px) saturate(140%)',
        position: 'sticky',
        top: 0,
        zIndex: 80,
    },
    left: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    titulo: {
        fontSize: 'var(--text-xl)',
        fontWeight: 'var(--font-bold)',
        letterSpacing: '-0.01em',
        color: 'var(--text-primary)',
        margin: 0,
        lineHeight: 1.2,
    },
    sub: {
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
        margin: 0,
    },
    right: {
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
    },
    pill: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 12px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-success-10)',
        border: '1px solid color-mix(in srgb, var(--color-success) 30%, transparent)',
        color: 'var(--color-success)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-medium)',
    },
    dot: {
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-success)',
        boxShadow: '0 0 0 3px var(--color-success-10)',
        animation: 'pulse 2s infinite',
    },
};