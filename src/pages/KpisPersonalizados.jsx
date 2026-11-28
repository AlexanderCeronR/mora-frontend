import Card from '../components/ui/Card';
import { Plus, Pencil, Trash2, Lock, Sparkles } from 'lucide-react';

const acciones = [
    { id: 'crear', label: 'Crear KPI', Icon: Plus },
    { id: 'modificar', label: 'Modificar KPI', Icon: Pencil },
    { id: 'eliminar', label: 'Eliminar KPI', Icon: Trash2 },
];

const ejemplos = [
    { nombre: 'Ticket promedio por mesa', desc: 'Ventas totales entre mesas atendidas.' },
    { nombre: 'Tiempo de preparación', desc: 'Minutos entre pedido y listo en cocina.' },
    { nombre: 'Ventas por mesero', desc: 'Total vendido por cada mesero en un periodo.' },
];

export default function KpisPersonalizados() {
    return (
        <div style={styles.container}>
            <Card style={styles.aviso}>
                <Sparkles size={20} color="var(--color-primary-light)" />
                <div>
                    <p style={styles.avisoTitulo}>Próximamente</p>
                    <p style={styles.avisoTexto}>
                        Podrás crear tus propios indicadores según lo que
                        necesite tu restaurante. Esta sección aún no está activa.
                    </p>
                </div>
            </Card>

            <div style={styles.acciones}>
                {acciones.map(({ id, label, Icon }) => (
                    <button key={id} disabled aria-disabled="true"
                        title="Disponible próximamente" style={styles.btn}>
                        <Icon size={15} />
                        {label}
                        <span style={styles.pronto}>
                            <Lock size={10} /> Pronto
                        </span>
                    </button>
                ))}
            </div>

            <h3 style={styles.subtitulo}>Ejemplos de lo que podrás medir</h3>
            <div style={styles.grid}>
                {ejemplos.map(e => (
                    <Card key={e.nombre} style={styles.ejemplo}>
                        <p style={styles.ejNombre}>{e.nombre}</p>
                        <p style={styles.ejDesc}>{e.desc}</p>
                        <p style={styles.ejValor}>—</p>
                    </Card>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' },
    aviso: { display: 'flex', alignItems: 'center', gap: 'var(--space-4)' },
    avisoTitulo: {
        margin: 0, fontWeight: 'var(--font-semibold)',
        color: 'var(--text-primary)',
    },
    avisoTexto: {
        margin: '2px 0 0 0', fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)',
    },
    acciones: { display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' },
    btn: {
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '9px 16px', borderRadius: 'var(--radius-md)',
        border: '1px dashed var(--border-default)',
        backgroundColor: 'transparent', color: 'var(--text-disabled)',
        fontSize: 'var(--text-sm)', fontFamily: 'var(--font-sans)',
        cursor: 'not-allowed', opacity: 0.8,
    },
    pronto: {
        display: 'inline-flex', alignItems: 'center', gap: 3,
        fontSize: 'var(--text-xs)', padding: '1px 8px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--bg-overlay)', color: 'var(--text-muted)',
    },
    subtitulo: {
        margin: 0, fontSize: 'var(--text-base)',
        color: 'var(--text-secondary)',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
        gap: 'var(--space-4)',
    },
    ejemplo: { opacity: 0.55, pointerEvents: 'none' },
    ejNombre: {
        margin: 0, fontWeight: 'var(--font-semibold)',
        color: 'var(--text-primary)',
    },
    ejDesc: {
        margin: '4px 0 12px 0', fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)',
    },
    ejValor: {
        margin: 0, fontSize: 'var(--text-3xl)',
        fontWeight: 'var(--font-bold)', color: 'var(--text-disabled)',
    },
};