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

// Escala sobria: rojo -> ámbar -> verde
const ESCALA = ['#c0392b', '#d9822b', '#d4b02a', '#7fae3f', '#2f9e5b'];

const indiceEscala = (prom) =>
    Math.round(Math.max(0, Math.min(1, (prom - 1) / 4)) * (ESCALA.length - 1));

const colorCelda = (prom) => {
    if (prom == null) return 'transparent';
    return ESCALA[indiceEscala(prom)];
};

// Ámbar, amarillo y verde claro llevan texto oscuro para que se lea bien
const textoCelda = (prom) =>
    [1, 2, 3].includes(indiceEscala(prom)) ? '#1b1505' : '#ffffff';

const estrellas = (n) => (
    <span style={{ display: 'inline-flex', gap: 2 }}>
        {[1, 2, 3, 4, 5].map(i => (
            <Star key={i} size={13}
                fill={i <= n ? 'var(--color-warning)' : 'none'}
                color={i <= n ? 'var(--color-warning)' : 'var(--text-muted)'} />
        ))}
    </span>
);

function Celda({ dato }) {
    const vacio = dato?.promedio == null;
    return (
        <div
            title={vacio
                ? 'Sin datos'
                : `Promedio ${dato.promedio.toFixed(1)} · ${dato.conteo} calificación${dato.conteo !== 1 ? 'es' : ''}`}
            style={{
                width: '100%',
                minWidth: 56,
                height: 46,
                borderRadius: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1.1,
                /* la intensidad del color (no la del texto) indica el volumen de datos */
                background: vacio
                    ? 'transparent'
                    : `color-mix(in srgb, ${colorCelda(dato.promedio)} ${Math.round(70 + Math.min(1, dato.conteo / 5) * 30)}%, transparent)`,
                border: vacio
                    ? '1px dashed var(--border-default)'
                    : '1px solid transparent',
                color: vacio ? 'var(--text-disabled)' : textoCelda(dato.promedio),
                opacity: vacio ? 0.6 : 1,
                boxSizing: 'border-box',
            }}>
            {vacio ? '' : (
                <>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>
                        {dato.promedio.toFixed(1)}
                    </span>
                    <span style={{ fontSize: 10, opacity: 0.85 }}>
                        {dato.conteo} {dato.conteo === 1 ? 'voto' : 'votos'}
                    </span>
                </>
            )}
        </div>
    );
}

function Leyenda() {
    return (
        <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 11, color: 'var(--text-muted)', flexWrap: 'wrap',
        }}>
            <span>1</span>
            <div style={{
                width: 110, height: 8, borderRadius: 999,
                background: `linear-gradient(90deg, ${ESCALA.join(',')})`,
            }} />
            <span>5</span>
            <span style={{ marginLeft: 8 }}>· Opacidad = volumen de datos</span>
        </div>
    );
}

export default function Calificaciones() {
    const [resumen, setResumen] = useState(null);
    const [lista, setLista] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mapa, setMapa] = useState('DIA'); // DIA | MESERO
    const [filtros, setFiltros] = useState({
        puntuacion: '', estado: '', desde: '', hasta: '',
    });
    const [gestion, setGestion] = useState(null);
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
            await axiosClient.patch(
                `/calificaciones/${gestion.id}/gestion`, formGestion);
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
                                            className={mapa === id ? 'ui-chip is-active' : 'ui-chip'}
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
                            <div style={{ minWidth: 420 }}>
                                {mapa === 'DIA' ? (
                                    <table style={styles.tabla}>
                                        <thead>
                                            <tr>
                                                <th style={styles.thFila} />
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
                                                    <td style={styles.thFila}>{d}</td>
                                                    {FRANJAS.map(f => (
                                                        <td key={f.id} style={styles.tdWrap}>
                                                            <Celda dato={celdaDia(i + 1, f.id)} />
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <table style={styles.tabla}>
                                        <thead>
                                            <tr>
                                                <th style={styles.thFila} />
                                                {DIAS.map(d => (
                                                    <th key={d} style={styles.th}>{d}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {meseros.map(m => (
                                                <tr key={m}>
                                                    <td style={styles.thFila}>{m}</td>
                                                    {DIAS.map((d, i) => (
                                                        <td key={d} style={styles.tdWrap}>
                                                            <Celda dato={celdaMesero(m, i + 1)} />
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>

                        <Leyenda />
                        <p style={styles.nota}>
                            Con pocas calificaciones por celda, interpreta con cautela.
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
                    <Card>
                        <p style={styles.vacio}>
                            No hay calificaciones con esos filtros.
                        </p>
                    </Card>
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
                                style={{ alignSelf: 'flex-start' }}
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
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
        gap: 'var(--space-4)',
    },
    kpiCard: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' },
    kpiTop: { display: 'flex', alignItems: 'center', gap: 'var(--space-3)' },
    kpiIcon: {
        width: 36, height: 36, flexShrink: 0, borderRadius: 'var(--radius-md)',
        background: 'var(--gradient-primary)',
        boxShadow: 'var(--shadow-glow)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
    },
    kpiLabel: {
        fontSize: 'var(--text-sm)', fontWeight: 'var(--font-medium)',
        color: 'var(--text-secondary)', lineHeight: 1.3,
    },
    kpiValor: {
        margin: 0, fontSize: 'var(--text-3xl)', lineHeight: 1.1,
        fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.01em',
        fontWeight: 'var(--font-bold)', color: 'var(--text-primary)',
    },
    dosCol: {
        display: 'grid', gridTemplateColumns: '1fr 2fr',
        gap: 'var(--space-4)', alignItems: 'start',
    },
    card: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', minWidth: 0 },
    titulo: {
        margin: 0, fontSize: 'var(--text-lg)',
        fontWeight: 'var(--font-bold)', color: 'var(--text-primary)',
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
        minHeight: 32, padding: '5px 12px', borderRadius: 999,
        border: '1px solid var(--border-default)', background: 'var(--bg-surface)',
        color: 'var(--text-secondary)', fontSize: 'var(--text-xs)',
        fontFamily: 'var(--font-sans)', cursor: 'pointer',
    },
    toggleActivo: {
        background: 'var(--gradient-primary)', color: 'white',
        border: '1px solid transparent',
    },
    tabla: {
        borderCollapse: 'separate',
        borderSpacing: 6,
        width: '100%',
        tableLayout: 'fixed',
    },
    th: {
        fontSize: 12,
        color: 'var(--text-secondary)',
        fontWeight: 'var(--font-medium)',
        textAlign: 'center',
        padding: '0 2px 6px',
        whiteSpace: 'nowrap',
    },
    thFila: {
        fontSize: 12,
        color: 'var(--text-secondary)',
        fontWeight: 'var(--font-medium)',
        textAlign: 'right',
        padding: '0 10px 0 0',
        width: 90,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    tdWrap: { padding: 0 },
    filtros: { display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' },
    input: {
        minHeight: 40, padding: '9px 12px', borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)',
        fontSize: 'var(--text-sm)', fontFamily: 'var(--font-sans)',
        outline: 'none', boxSizing: 'border-box',
    },
    label: {
        display: 'block', fontSize: 'var(--text-sm)',
        color: 'var(--text-secondary)', marginBottom: 6,
    },
    lista: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' },
    item: { display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' },
    itemTop: {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'flex-start', gap: 8, flexWrap: 'wrap',
    },
    itemMeta: { margin: '4px 0 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },
    comentario: {
        margin: 0, padding: '10px 14px',
        fontSize: 'var(--text-sm)', lineHeight: 1.55,
        color: 'var(--text-primary)', fontStyle: 'italic',
        backgroundColor: 'var(--bg-elevated)',
        borderLeft: '3px solid var(--color-primary-light)',
        borderRadius: '0 var(--radius-md) var(--radius-md) 0',
    },
    nota: { margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },
    vacio: { margin: 0, textAlign: 'center', color: 'var(--text-muted)' },
};