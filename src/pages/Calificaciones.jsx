import { useState, useEffect, useCallback } from 'react';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { showToast } from '../components/ui/Toast';
import { Star, ThumbsUp, ThumbsDown, AlertCircle, BarChart3 } from 'lucide-react';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const FRANJAS = [
    { id: 'MANANA', label: 'Mañana' },
    { id: 'ALMUERZO', label: 'Almuerzo' },
    { id: 'TARDE', label: 'Tarde' },
    { id: 'NOCHE', label: 'Noche' },
];

const ESTADOS = {
    NO_APLICA: { label: 'Sin gestión', badge: 'default' },
    PENDIENTE: { label: 'Pendiente', badge: 'danger' },
    EN_GESTION: { label: 'En gestión', badge: 'warning' },
    RESUELTA: { label: 'Resuelta', badge: 'success' },
};

// Color de celda según promedio (1 a 5): rojo -> amarillo -> verde
const colorCelda = (prom) => {
    if (prom == null) return 'var(--bg-elevated)';
    const t = Math.max(0, Math.min(1, (prom - 1) / 4));
    const hue = t * 120;
    return `hsl(${hue}, 65%, 42%)`;
};

const estrellas = (n) => (
    <span style={{ display: 'inline-flex', gap: 2 }}>
        {[1, 2, 3, 4, 5].map(i => (
            <Star key={i} size={13}
                fill={i <= n ? 'var(--color-warning)' : 'none'}
                color={i <= n ? 'var(--color-warning)' : 'var(--text-muted)'} />
        ))}
    </span>
);

export default function Calificaciones() {
    const [resumen, setResumen] = useState(null);
    const [lista, setLista] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mapa, setMapa] = useState('DIA'); // DIA | MESERO
    const [filtros, setFiltros] = useState({
        puntuacion: '', estado: '', desde: '', hasta: '',
    });
    const [gestion, setGestion] = useState(null); // calificación abierta
    const [formGestion, setFormGestion] = useState({ estado: '', nota: '' });

    const cargar = useCallback(async () => {
        try {
            const params = {};
            Object.entries(filtros).forEach(([k, v]) => { if (v) params[k] = v; });
            const [r, l] = await Promise.all([
                axiosClient.get('/calificaciones/resumen'),
                axiosClient.get('/calificaciones', { params }),
            ]);
            setResumen(r.data);
            setLista(l.data);
        } catch {
            showToast('Error al cargar las calificaciones', 'error');
        } finally {
            setLoading(false);
        }
    }, [filtros]);

    useEffect(() => { cargar(); }, [cargar]);

    const abrirGestion = (c) => {
        setGestion(c);
        setFormGestion({
            estado: c.estadoGestion === 'NO_APLICA'
                ? 'EN_GESTION' : c.estadoGestion,
            nota: c.notaInterna || '',
        });
    };

    const guardarGestion = async () => {
        try {
            await axiosClient.patch(`/calificaciones/${gestion.id}/gestion`,
                formGestion);
            showToast('Seguimiento actualizado', 'success');
            setGestion(null);
            cargar();
        } catch {
            showToast('No se pudo guardar el seguimiento', 'error');
        }
    };

    if (loading) return (
        <div style={styles.centro}><div style={styles.spinner} /></div>
    );

    const total = resumen?.total || 0;
    const kpis = [
        { label: 'Promedio', valor: total ? `${resumen.promedio} / 5` : '—', Icon: Star },
        { label: 'Calificaciones', valor: total, Icon: BarChart3 },
        { label: 'Satisfechos (4-5)', valor: total ? `${resumen.porcentajeSatisfechos}%` : '—', Icon: ThumbsUp },
        { label: 'Insatisfechos (1-2)', valor: total ? `${resumen.porcentajeInsatisfechos}%` : '—', Icon: ThumbsDown },
        { label: 'Pendientes PQRS', valor: resumen?.pendientes || 0, Icon: AlertCircle },
    ];

    // Datos del mapa de calor
    const celdasDia = resumen?.mapaCalorDia || [];
    const celdaDia = (dia, franja) =>
        celdasDia.find(c => c.dia === dia && c.franja === franja);

    const celdasMesero = resumen?.mapaCalorMesero || [];
    const meseros = [...new Set(celdasMesero.map(c => c.mesero))];
    const celdaMesero = (mesero, dia) =>
        celdasMesero.find(c => c.mesero === mesero && c.dia === dia);

    const maxDist = Math.max(1, ...Object.values(resumen?.distribucion || {}));

    return (
        <div style={styles.container}>

            {/* KPIs */}
            <div style={styles.kpiGrid}>
                {kpis.map(({ label, valor, Icon }) => (
                    <Card key={label} style={styles.kpiCard}>
                        <div style={styles.kpiTop}>
                            <div style={styles.kpiIcon}>
                                <Icon size={16} color="white" />
                            </div>
                            <span style={styles.kpiLabel}>{label}</span>
                        </div>
                        <p style={styles.kpiValor}>{valor}</p>
                    </Card>
                ))}
            </div>

            {total === 0 && (
                <Card>
                    <p style={styles.vacio}>
                        Aún no hay calificaciones. Aparecerán aquí cuando los
                        clientes califiquen un pedido pagado.
                    </p>
                </Card>
            )}

            {total > 0 && (
                <div className="grid-2" style={styles.dosCol}>

                    {/* Distribución */}
                    <Card style={styles.card}>
                        <h3 style={styles.titulo}>Distribución</h3>
                        {[5, 4, 3, 2, 1].map(n => {
                            const cant = resumen.distribucion[String(n)] || 0;
                            return (
                                <div key={n} style={styles.distFila}>
                                    <span style={styles.distLabel}>{n} ★</span>
                                    <div style={styles.distBarra}>
                                        <div style={{
                                            ...styles.distRelleno,
                                            width: `${(cant / maxDist) * 100}%`,
                                        }} />
                                    </div>
                                    <span style={styles.distNum}>{cant}</span>
                                </div>
                            );
                        })}
                    </Card>

                    {/* Mapa de calor */}
                    <Card style={styles.card}>
                        <div style={styles.mapaHeader}>
                            <h3 style={styles.titulo}>Mapa de calor</h3>
                            <div style={styles.toggle}>
                                {[['DIA', 'Día × franja'], ['MESERO', 'Mesero × día']]
                                    .map(([id, label]) => (
                                        <button key={id} onClick={() => setMapa(id)}
                                            style={{
                                                ...styles.toggleBtn,
                                                ...(mapa === id
                                                    ? styles.toggleActivo : {}),
                                            }}>
                                            {label}
                                        </button>
                                    ))}
                            </div>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            {mapa === 'DIA' ? (
                                <table style={styles.tabla}>
                                    <thead>
                                        <tr>
                                            <th />
                                            {FRANJAS.map(f => (
                                                <th key={f.id} style={styles.th}>
                                                    {f.label}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {DIAS.map((d, i) => (
                                            <tr key={d}>
                                                <td style={styles.th}>{d}</td>
                                                {FRANJAS.map(f => {
                                                    const c = celdaDia(i + 1, f.id);
                                                    return (
                                                        <td key={f.id} style={styles.tdWrap}>
                                                            <div title={c?.conteo
                                                                ? `${c.conteo} calificaciones`
                                                                : 'Sin datos'}
                                                                style={{
                                                                    ...styles.celda,
                                                                    background: colorCelda(c?.promedio),
                                                                    color: c?.promedio == null
                                                                        ? 'var(--text-disabled)' : 'white',
                                                                }}>
                                                                {c?.promedio != null
                                                                    ? c.promedio.toFixed(1) : '·'}
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <table style={styles.tabla}>
                                    <thead>
                                        <tr>
                                            <th />
                                            {DIAS.map(d => (
                                                <th key={d} style={styles.th}>{d}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {meseros.map(m => (
                                            <tr key={m}>
                                                <td style={styles.th}>{m}</td>
                                                {DIAS.map((d, i) => {
                                                    const c = celdaMesero(m, i + 1);
                                                    return (
                                                        <td key={d} style={styles.tdWrap}>
                                                            <div title={c?.conteo
                                                                ? `${c.conteo} calificaciones`
                                                                : 'Sin datos'}
                                                                style={{
                                                                    ...styles.celda,
                                                                    background: colorCelda(c?.promedio),
                                                                    color: c?.promedio == null
                                                                        ? 'var(--text-disabled)' : 'white',
                                                                }}>
                                                                {c?.promedio != null
                                                                    ? c.promedio.toFixed(1) : '·'}
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                        <p style={styles.nota}>
                            Rojo = baja satisfacción, verde = alta. Con pocas
                            calificaciones por celda, interpreta con cautela.
                        </p>
                    </Card>
                </div>
            )}

            {/* Filtros */}
            <Card style={styles.filtros}>
                <select value={filtros.puntuacion}
                    onChange={e => setFiltros({ ...filtros, puntuacion: e.target.value })}
                    style={styles.input}>
                    <option value="">Todas las puntuaciones</option>
                    {[5, 4, 3, 2, 1].map(n => (
                        <option key={n} value={n}>{n} estrellas</option>
                    ))}
                </select>
                <select value={filtros.estado}
                    onChange={e => setFiltros({ ...filtros, estado: e.target.value })}
                    style={styles.input}>
                    <option value="">Todos los estados</option>
                    {Object.entries(ESTADOS).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                    ))}
                </select>
                <input type="date" value={filtros.desde}
                    onChange={e => setFiltros({ ...filtros, desde: e.target.value })}
                    style={styles.input} />
                <input type="date" value={filtros.hasta}
                    onChange={e => setFiltros({ ...filtros, hasta: e.target.value })}
                    style={styles.input} />
            </Card>

            {/* Listado */}
            <div style={styles.lista}>
                {lista.length === 0 && (
                    <Card><p style={styles.vacio}>No hay calificaciones con esos filtros.</p></Card>
                )}
                {lista.map(c => {
                    const est = ESTADOS[c.estadoGestion] || ESTADOS.NO_APLICA;
                    return (
                        <Card key={c.id} style={styles.item}>
                            <div style={styles.itemTop}>
                                <div>
                                    {estrellas(c.puntuacion)}
                                    <p style={styles.itemMeta}>
                                        Pedido #{c.pedidoId} · Mesa {c.mesa} · {c.mesero}
                                    </p>
                                    <p style={styles.itemMeta}>
                                        {new Date(c.fecha).toLocaleString('es-CO', {
                                            day: '2-digit', month: '2-digit',
                                            hour: '2-digit', minute: '2-digit',
                                        })}
                                    </p>
                                </div>
                                <Badge variant={est.badge}>{est.label}</Badge>
                            </div>

                            {c.comentario && (
                                <p style={styles.comentario}>“{c.comentario}”</p>
                            )}
                            {c.notaInterna && (
                                <p style={styles.nota}>
                                    Nota interna: {c.notaInterna}
                                    {c.gestionadoPor ? ` (${c.gestionadoPor})` : ''}
                                </p>
                            )}

                            <Button variant="ghost" size="sm"
                                onClick={() => abrirGestion(c)}>
                                {c.estadoGestion === 'NO_APLICA'
                                    ? 'Abrir seguimiento' : 'Gestionar'}
                            </Button>
                        </Card>
                    );
                })}
            </div>

            {/* Modal de gestión */}
            {gestion && (
                <Modal title={`Seguimiento — pedido #${gestion.pedidoId}`}
                    onClose={() => setGestion(null)}
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setGestion(null)}>
                                Cancelar
                            </Button>
                            <Button variant="primary" onClick={guardarGestion}>
                                Guardar
                            </Button>
                        </>
                    }>
                    <div>
                        <label style={styles.label}>Estado</label>
                        <select value={formGestion.estado}
                            onChange={e => setFormGestion({ ...formGestion, estado: e.target.value })}
                            style={{ ...styles.input, width: '100%' }}>
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="EN_GESTION">En gestión</option>
                            <option value="RESUELTA">Resuelta</option>
                            <option value="NO_APLICA">Sin gestión</option>
                        </select>
                    </div>
                    <div>
                        <label style={styles.label}>Nota interna</label>
                        <textarea value={formGestion.nota} rows={4} maxLength={500}
                            onChange={e => setFormGestion({ ...formGestion, nota: e.target.value })}
                            placeholder="Qué se hizo o se acordó con el caso..."
                            style={{ ...styles.input, width: '100%', resize: 'none' }} />
                    </div>
                </Modal>
            )}
        </div>
    );
}

const styles = {
    container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' },
    centro: { display: 'flex', justifyContent: 'center', padding: 60 },
    spinner: {
        width: 32, height: 32, borderRadius: '50%',
        border: '3px solid var(--border-default)',
        borderTop: '3px solid var(--color-primary)',
        animation: 'spin 0.8s linear infinite',
    },
    kpiGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 170px), 1fr))',
        gap: 'var(--space-4)',
    },
    kpiCard: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' },
    kpiTop: { display: 'flex', alignItems: 'center', gap: 'var(--space-3)' },
    kpiIcon: {
        width: 32, height: 32, borderRadius: 'var(--radius-md)',
        background: 'var(--gradient-primary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
    },
    kpiLabel: { fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },
    kpiValor: {
        margin: 0, fontSize: 'var(--text-2xl)',
        fontWeight: 'var(--font-bold)', color: 'var(--text-primary)',
    },
    dosCol: {
        display: 'grid', gridTemplateColumns: '1fr 2fr',
        gap: 'var(--space-4)', alignItems: 'start',
    },
    card: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', minWidth: 0 },
    titulo: {
        margin: 0, fontSize: 'var(--text-base)',
        fontWeight: 'var(--font-semibold)', color: 'var(--text-primary)',
    },
    distFila: { display: 'flex', alignItems: 'center', gap: 8 },
    distLabel: { width: 28, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' },
    distBarra: {
        flex: 1, height: 10, borderRadius: 999,
        backgroundColor: 'var(--bg-elevated)', overflow: 'hidden',
    },
    distRelleno: { height: '100%', background: 'var(--gradient-primary)', borderRadius: 999 },
    distNum: { width: 28, textAlign: 'right', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' },
    mapaHeader: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', gap: 8, flexWrap: 'wrap',
    },
    toggle: { display: 'flex', gap: 4 },
    toggleBtn: {
        padding: '5px 12px', borderRadius: 999,
        border: '1px solid var(--border-default)', background: 'transparent',
        color: 'var(--text-secondary)', fontSize: 'var(--text-xs)',
        fontFamily: 'var(--font-sans)', cursor: 'pointer',
    },
    toggleActivo: {
        background: 'var(--gradient-primary)', color: 'white',
        border: '1px solid transparent',
    },
    tabla: { borderCollapse: 'separate', borderSpacing: 3, width: '100%' },
    th: {
        fontSize: 'var(--text-xs)', color: 'var(--text-muted)',
        fontWeight: 'var(--font-medium)', textAlign: 'center',
        padding: '2px 4px', whiteSpace: 'nowrap',
    },
    tdWrap: { padding: 0 },
    celda: {
        minWidth: 44, height: 34, borderRadius: 6,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)',
    },
    filtros: { display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' },
    input: {
        padding: '9px 12px', borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)',
        fontSize: 'var(--text-sm)', fontFamily: 'var(--font-sans)',
        outline: 'none', boxSizing: 'border-box',
    },
    label: {
        display: 'block', fontSize: 'var(--text-sm)',
        color: 'var(--text-secondary)', marginBottom: 6,
    },
    lista: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' },
    item: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' },
    itemTop: { display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
    itemMeta: { margin: '2px 0 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },
    comentario: {
        margin: 0, fontSize: 'var(--text-sm)',
        color: 'var(--text-primary)', fontStyle: 'italic',
    },
    nota: { margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },
    vacio: { margin: 0, textAlign: 'center', color: 'var(--text-muted)' },
};