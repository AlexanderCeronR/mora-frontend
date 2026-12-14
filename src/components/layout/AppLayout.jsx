import { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import useMediaQuery from '../../hooks/useMediaQuery';
import LlamadosAviso from './LlamadosAviso';

export default function AppLayout({ children }) {
    const isMobile = useMediaQuery('(max-width: 768px)');
    const [abierto, setAbierto] = useState(false);

    return (
        <div style={{ display: 'flex', minHeight: '100vh',
            backgroundColor: 'transparent' }}>
            <Sidebar isMobile={isMobile} abierto={abierto}
                onClose={() => setAbierto(false)} />

            {isMobile && abierto && (
                <div onClick={() => setAbierto(false)}
                    className="ui-overlay"
                    style={{ position: 'fixed', inset: 0, zIndex: 150,
                        backgroundColor: 'var(--overlay-bg)',
                        backdropFilter: 'blur(3px)',
                        WebkitBackdropFilter: 'blur(3px)' }} />
            )}

            <div style={{
                marginLeft: isMobile ? 0 : '240px',
                flex: 1, minWidth: 0,
                display: 'flex', flexDirection: 'column',
                minHeight: '100vh',
            }}>
                <Header
                    menuBtn={isMobile && (
                        <button onClick={() => setAbierto(true)}
                            aria-label="Abrir menú"
                            className="ui-icon-btn"
                            style={{ background: 'var(--bg-surface)',
                                border: '1px solid var(--border-default)',
                                borderRadius: 'var(--radius-md)',
                                color: 'var(--text-primary)',
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                                width: 40, height: 40, flexShrink: 0 }}>
                            <Menu size={22} />
                        </button>
                    )} />
                <main style={{ flex: 1, width: '100%',
                    maxWidth: '1480px', margin: '0 auto',
                    padding: isMobile ? 'var(--space-4)' : 'var(--space-8)' }}>
                    {children}
                </main>
            </div>
            <LlamadosAviso />
        </div>
    );
}