import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ThemeSwitch from '../ui/ThemeSwitch';
import {
    LayoutDashboard, UtensilsCrossed, Table2,
    ShoppingBag, CreditCard, Users, LogOut,
    ClipboardList, ChefHat
} from 'lucide-react';

const navItems = [
    { path: '/dashboard',  label: 'KPIs',  icon: LayoutDashboard, roles: ['ADMIN', 'CAJERO', 'SUPERVISOR'] },
    { path: '/supervisor', label: 'Supervisor', icon: ClipboardList,   roles: ['ADMIN', 'SUPERVISOR'] },
    { path: '/mesas',      label: 'Mesas',      icon: Table2,          roles: ['ADMIN', 'MESERO', 'CAJERO', 'SUPERVISOR'] },
    { path: '/menu',       label: 'Menú',       icon: UtensilsCrossed, roles: ['ADMIN', 'MESERO', 'CAJERO', 'SUPERVISOR'] },
    { path: '/pedidos',    label: 'Pedidos',    icon: ShoppingBag,     roles: ['ADMIN', 'MESERO', 'SUPERVISOR'] },
    { path: '/caja',       label: 'Caja',       icon: CreditCard,      roles: ['ADMIN', 'CAJERO'] },
    { path: '/usuarios',   label: 'Usuarios',   icon: Users,           roles: ['ADMIN'] },
    { path: '/cocina',     label: 'Cocina',     icon: ChefHat,         roles: ['ADMIN', 'COCINA', 'SUPERVISOR'] },
];

export default function Sidebar({ isMobile = false, abierto = true, onClose }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { usuario, logout } = useAuth();
    const { theme } = useTheme();

    const itemsFiltrados = navItems.filter(item =>
        item.roles.includes(usuario?.rol)
    );

    return (
        <aside style={{
            ...styles.sidebar,
            transform: isMobile && !abierto
                ? 'translateX(-100%)' : 'translateX(0)',
            transition: 'transform 0.28s var(--ease-out)',
            zIndex: isMobile ? 200 : 'var(--z-sidebar)',
        }}>
            {/* Logo */}
            <div
                style={styles.logo}
                role="button"
                tabIndex={0}
                aria-label="Ir al inicio"
                onClick={() => navigate('/')}
                onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate('/');
                    }
                }}>
                <div style={styles.logoIcon}>M</div>
                <div>
                    <p style={styles.logoName}>MORA</p>
                    <p style={styles.logoSub}>Restaurant Admin</p>
                </div>
            </div>

            {/* Nav */}
            <nav style={styles.nav} aria-label="Navegación principal">
                {itemsFiltrados.map(item => {
                    const Icon = item.icon;
                    const active = location.pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => {
                                navigate(item.path);
                                onClose?.();
                            }}
                            aria-current={active ? 'page' : undefined}
                            className={active ? 'ui-nav-item is-active' : 'ui-nav-item'}
                            style={{
                                ...styles.navItem,
                                ...(active ? styles.navItemActive : {})
                            }}>
                            <Icon size={18} strokeWidth={active ? 2.5 : 1.8} />
                            <span>{item.label}</span>
                            {active && <span style={styles.activeBar} aria-hidden="true" />}
                        </button>
                    );
                })}
            </nav>

            {/* Footer */}
            <div style={styles.sidebarFooter}>
                <div style={styles.userInfo}>
                    <div style={styles.userAvatar}>
                        {usuario?.nombre?.charAt(0).toUpperCase()}
                    </div>
                    <div style={styles.userDetails}>
                        <p style={styles.userName}>{usuario?.nombre}</p>
                        <p style={styles.userRole}>{usuario?.rol}</p>
                    </div>
                </div>

                <div style={styles.themeRow}>
                    <span style={styles.themeLabel}>
                        {theme === 'dark' ? 'Modo oscuro' : 'Modo claro'}
                    </span>
                    <ThemeSwitch />
                </div>

                <button
                    onClick={logout}
                    className="ui-logout"
                    style={styles.logoutBtn}>
                    <LogOut size={16} />
                    Cerrar sesión
                </button>
            </div>
        </aside>
    );
}

const styles = {
    sidebar: {
        width: '240px',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-surface)',
        boxShadow: 'var(--shadow-sm)',
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
    },
    logo: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        height: '68px',
        padding: '0 20px',
        borderBottom: '1px solid var(--border-subtle)',
        cursor: 'pointer',
    },
    logoIcon: {
        width: '36px',
        height: '36px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--gradient-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 'var(--font-bold)',
        fontSize: '18px',
        flexShrink: 0,
        boxShadow: 'var(--shadow-glow)',
    },
    logoName: {
        color: 'var(--text-primary)',
        fontWeight: 'var(--font-bold)',
        fontSize: 'var(--text-lg)',
        letterSpacing: '2px',
        margin: 0,
        lineHeight: 1.2,
    },
    logoSub: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-xs)',
        margin: 0,
        letterSpacing: '0.3px',
    },
    nav: {
        flex: 1,
        padding: '16px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        overflowY: 'auto',
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        minHeight: '42px',
        padding: '10px 12px',
        borderRadius: 'var(--radius-md)',
        border: 'none',
        // 'background' (no backgroundColor) para que coincida con navItemActive:
        // si se mezclan, React borra el fondo al salir de la sección activa.
        background: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-medium)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        textAlign: 'left',
        width: '100%',
        transition: 'background-color 160ms ease, color 160ms ease',
        position: 'relative',
    },
    navItemActive: {
        background: 'var(--sidebar-active-bg)',
        color: 'var(--text-primary)',
        fontWeight: 'var(--font-semibold)',
    },
    activeBar: {
        position: 'absolute',
        left: '-12px',
        top: '8px',
        bottom: '8px',
        width: '3px',
        borderRadius: '0 3px 3px 0',
        background: 'var(--gradient-primary)',
    },
    sidebarFooter: {
        padding: '16px 12px',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    userInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-subtle)',
    },
    userAvatar: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: 'var(--gradient-accent)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 'var(--font-bold)',
        fontSize: 'var(--text-sm)',
        flexShrink: 0,
    },
    userDetails: { overflow: 'hidden' },
    userName: {
        color: 'var(--text-primary)',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-medium)',
        margin: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    },
    userRole: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-semibold)',
        letterSpacing: '0.6px',
        margin: 0,
    },
    themeRow: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 4px',
    },
    themeLabel: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-secondary)',
        fontWeight: 'var(--font-medium)',
    },
    logoutBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        minHeight: '40px',
        padding: '8px 12px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-medium)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        width: '100%',
        transition: 'background-color 160ms ease, color 160ms ease, border-color 160ms ease',
    },
};