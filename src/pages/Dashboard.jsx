import { useSearchParams } from 'react-router-dom';
import { BarChart3, Star } from 'lucide-react';
import Ventas from './Ventas';
import { BarChart3, Star, Sliders } from 'lucide-react';
import KpisPersonalizados from './KpisPersonalizados';

export default function Dashboard() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
    const [params, setParams] = useSearchParams();

    const puedeVentas = ['ADMIN', 'CAJERO'].includes(usuario.rol);
    const puedeCalif = ['ADMIN', 'SUPERVISOR'].includes(usuario.rol);

    const porDefecto = puedeVentas ? 'ventas' : 'calificaciones';
    const vista = params.get('vista') || porDefecto;

    const puedePersonalizar = usuario.rol === 'ADMIN';

    const tabs = [
        puedeVentas && { id: 'ventas', label: 'Ventas', Icon: BarChart3 },
        puedeCalif && { id: 'calificaciones', label: 'Calificaciones', Icon: Star },
        puedePersonalizar && { id: 'personalizados', label: 'Personalizados', Icon: Sliders },
    ].filter(Boolean);

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-5)',
        }}>
            {tabs.length > 1 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {tabs.map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            onClick={() => setParams({ vista: id })}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '8px 16px',
                                borderRadius: 999,
                                border: '1px solid var(--border-default)',
                                background: vista === id
                                    ? 'var(--gradient-primary)'
                                    : 'transparent',
                                color: vista === id
                                    ? 'white' : 'var(--text-secondary)',
                                fontFamily: 'var(--font-sans)',
                                fontSize: 'var(--text-sm)',
                                cursor: 'pointer',
                            }}>
                            <Icon size={15} /> {label}
                        </button>
                    ))}
                </div>
            )}

            {vista === 'ventas' && puedeVentas && <Ventas />}
            {vista === 'calificaciones' && puedeCalif && (
                <p style={{ color: 'var(--text-muted)' }}>
                    Calificaciones: en construcción.
                </p>
            )}
            {vista === 'personalizados' && puedePersonalizar && <KpisPersonalizados />}
        </div>
    );
}