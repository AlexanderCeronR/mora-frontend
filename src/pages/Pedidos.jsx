import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import { showToast } from '../components/ui/Toast';
import {
    Plus, ShoppingBag, Clock, ChevronRight, Search, ArrowUpDown, BellRing
} from 'lucide-react';
import Confirm from '../components/ui/Confirm';
import useConfirm from '../hooks/useConfirm';
import PageTransition from '../components/ui/PageTransition';

const estadoConfig = {
    PENDIENTE:      { badge: 'warning', label: 'Pendiente',      siguiente: 'EN_PREPARACION' },
    EN_PREPARACION: { badge: 'info',    label: 'En preparación', siguiente: 'LISTO' },
    LISTO:          { badge: 'primary', label: 'Listo',          siguiente: 'ENTREGADO' },
    ENTREGADO:      { badge: 'success', label: 'Entregado',      siguiente: null },
    PAGADO:         { badge: 'default', label: 'Pagado',         siguiente: null },
};

// Color de la franja superior de cada tarjeta según el estado
const ACENTO = {
    warning: 'var(--color-warning)',
    info:    'var(--color-info)',
    primary: 'var(--color-primary-light)',
    success: 'var(--color-success)',
    default: 'var(--border-strong)',
};

const NOTIF_KEY = 'mora_notif_listos';
const PAGINA = 30;

const MOTIVO_LABEL = {
    ASISTENCIA: 'Necesita ayuda',
    CUENTA: 'Pide la cuenta',
    AGUA_SERVILLETAS: 'Agua o servilletas',
    OTRO: 'Otra solicitud',
};

const leerNotificados = () => {
    try {
        return JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]');
    } catch {
        return [];
    }
};

export default function Pedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [mesas, setMesas] = useState([]);
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState('TODOS');
    const [busqueda, setBusqueda] = useState('');
    const [orden, setOrden] = useState('RECIENTES'); // RECIENTES | ANTIGUOS
    const [visibles, setVisibles] = useState(PAGINA);
    const [llamados, setLlamados] = useState([]);
    const avisados = useRef(new Set());
    const [modalCrear, setModalCrear] = useState(false);
    const { confirm, config } = useConfirm();
    const [nuevoPedido, setNuevoPedido] = useState({
        mesaId: '', detalles: []
    });
    const [detalleTemp, setDetalleTemp] = useState({
        productoId: '', cantidad: 1, notas: ''
    });

    const navigate = useNavigate();
    const [usuario] = useState(() =>
        JSON.parse(localStorage.getItem('usuario') || '{}'));

    const estados = ['TODOS', 'PENDIENTE', 'EN_PREPARACION',
        'LISTO', 'ENTREGADO', 'PAGADO'];

    const puedeCrear = ['ADMIN', 'MESERO', 'SUPERVISOR']
        .includes(usuario?.rol);

    const puedeVerLlamados = ['ADMIN', 'MESERO', 'SUPERVISOR']
        .includes(usuario?.rol);

    useEffect(() => { cargarDatos(); }, []);

    // Reinicia la paginación al cambiar filtros
    useEffect(() => { setVisibles(PAGINA); }, [filtro, busqueda, orden]);

    // Avisa cuando un pedido propio pasa a LISTO
    useEffect(() => {
        const revisar = async () => {
            try {
                const res = await axiosClient.get('/cocina/pedidos/listos');
                const veTodos = ['ADMIN', 'SUPERVISOR'].includes(usuario?.rol);
                const notificados = leerNotificados();
                let cambio = false;

                res.data.forEach(p => {
                    if (!veTodos && p.mesero !== usuario?.nombre) return;
                    if (notificados.includes(p.id)) return;
                    showToast(
                        `Pedido #${p.id} (Mesa ${p.mesa}) está listo`,
                        'success'
                    );
                    notificados.push(p.id);
                    cambio = true;
                });
                    // Llamados de clientes: ADMIN y SUPERVISOR ven todos, MESERO solo los suyos
    useEffect(() => {
        if (!puedeVerLlamados) return;
        const revisar = async () => {
            try {
                const res = await axiosClient.get('/llamados/pendientes');
                const veTodos = ['ADMIN', 'SUPERVISOR'].includes(usuario?.rol);
                setLlamados(res.data.filter(
                    l => veTodos || l.meseroId === usuario?.id
                ));
            } catch {
                // silencioso
            }
        };
        revisar();
        const interval = setInterval(revisar, 10000);
        return () => clearInterval(interval);
    }, [puedeVerLlamados, usuario?.rol, usuario?.id]);

                if (cambio) {
                    localStorage.setItem(
                        NOTIF_KEY,
                        JSON.stringify(notificados.slice(-200))
                    );
                }
            } catch {
                // silencioso
            }
        };
        const interval = setInterval(revisar, 15000);
        return () => clearInterval(interval);
    }, [usuario?.rol, usuario?.nombre]);

    const cargarDatos = async () => {
        try {
            const [pedidosRes, mesasRes, productosRes] = await Promise.all([
                axiosClient.get('/pedidos'),
                axiosClient.get('/mesas'),
                axiosClient.get('/productos/disponibles'),
            ]);
            setPedidos(pedidosRes.data);
            setMesas(mesasRes.data);
            setProductos(productosRes.data);
        } catch {
            showToast('Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    const cambiarEstado = async (id, estado) => {
        try {
            await axiosClient.patch(`/pedidos/${id}/estado?estado=${estado}`);
            showToast(
                `Pedido actualizado a ${estado.replace('_', ' ')}`,
                'success'
            );
            cargarDatos();
        } catch {
            showToast('Error al cambiar estado', 'error');
        }
    };

    const cancelarPedido = async (id) => {
        const ok = await confirm({
            titulo: '¿Cancelar pedido?',
            mensaje: 'El pedido se eliminará y la mesa quedará libre.',
            variante: 'danger'
        });
        if (!ok) return;
        try {
            await axiosClient.delete(`/pedidos/${id}`);
            showToast('Pedido cancelado', 'warning');
            cargarDatos();
        } catch {
            showToast('No se puede cancelar un pedido pagado', 'error');
        }
    };

    const atenderLlamado = async (id) => {
        try {
            await axiosClient.patch(`/llamados/${id}/atender`);
            setLlamados(prev => prev.filter(l => l.id !== id));
            showToast('Llamado atendido', 'success');
        } catch {
            showToast('No se pudo marcar como atendido', 'error');
        }
    };

    const agregarDetalle = () => {
        if (!detalleTemp.productoId) {
            showToast('Selecciona un producto', 'warning');
            return;
        }
        const producto = productos.find(
            p => p.id === parseInt(detalleTemp.productoId));
        setNuevoPedido({
            ...nuevoPedido,
            detalles: [...nuevoPedido.detalles, {
                productoId: parseInt(detalleTemp.productoId),
                cantidad: parseInt(detalleTemp.cantidad) || 1,
                notas: detalleTemp.notas,
                nombreProducto: producto?.nombre,
                precio: producto?.precio,
            }]
        });
        setDetalleTemp({ productoId: '', cantidad: 1, notas: '' });
    };

    const quitarDetalle = (index) => {
        setNuevoPedido({
            ...nuevoPedido,
            detalles: nuevoPedido.detalles.filter((_, i) => i !== index)
        });
    };

    const cerrarModal = () => {
        setModalCrear(false);
        setNuevoPedido({ mesaId: '', detalles: [] });
    };

    const crearPedido = async () => {
        if (!nuevoPedido.mesaId || nuevoPedido.detalles.length === 0) {
            showToast('Selecciona una mesa y agrega productos', 'warning');
            return;
        }
        try {
            await axiosClient.post('/pedidos', {
                mesaId: parseInt(nuevoPedido.mesaId),
                meseroId: usuario.id,
                detalles: nuevoPedido.detalles.map(d => ({
                    productoId: d.productoId,
                    cantidad: d.cantidad,
                    notas: d.notas,
                }))
            });
            showToast('Pedido creado correctamente', 'success');
            cerrarModal();
            cargarDatos();
        } catch {
            showToast('Error — verifica que la mesa esté libre', 'error');
        }
    };

    // Filtro por estado + búsqueda por número + orden
    const pedidosFiltrados = pedidos
        .filter(p => filtro === 'TODOS' || p.estado === filtro)
        .filter(p => {
            const q = busqueda.trim().replace('#', '');
            return q === '' || String(p.id).includes(q);
        })
        .sort((a, b) => orden === 'RECIENTES' ? b.id - a.id : a.id - b.id);

    const pedidosMostrados = pedidosFiltrados.slice(0, visibles);

    const conteo = (estado) =>
        pedidos.filter(p => p.estado === estado).length;

    const tiempoRelativo = (fecha) => {
        const diff = Date.now() - new Date(fecha).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Ahora';
        if (mins < 60) return `Hace ${mins}m`;
        return `Hace ${Math.floor(mins / 60)}h`;
    };

    if (loading) return (
        <div style={styles.loading}>
            <div style={styles.spinner} />
        </div>
    );

    return (
        <PageTransition>
            <div style={styles.container}>

                {/* Filtros de estado + botón */}
                <div className="stack-mobile" style={styles.topBar}>
                    <div style={styles.filtros}>
                        {estados.map(e => (
                            <button
                                key={e}
                                onClick={() => setFiltro(e)}
                                style={{
                                    ...styles.filtroBtn,
                                    ...(filtro === e
                                        ? styles.filtroBtnActive : {})
                                }}
                                className={filtro === e ? 'ui-chip is-active' : 'ui-chip'}>
                                {e === 'TODOS'
                                    ? 'Todos' : e.replace('_', ' ')}
                                {e !== 'TODOS' && (
                                    <span style={{
                                        ...styles.filtroBadge,
                                        backgroundColor: filtro === e
                                            ? 'rgba(255,255,255,0.2)'
                                            : 'var(--bg-overlay)'
                                    }}>
                                        {conteo(e)}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {puedeCrear && (
                        <Button
                            onClick={() => setModalCrear(true)}
                            variant="primary"
                            size="sm">
                            <Plus size={15} />
                            Nuevo Pedido
                        </Button>
                    )}
                </div>

                {/* Búsqueda y orden */}
                <div className="stack-mobile" style={styles.herramientas}>
                    <div className="full-mobile" style={styles.searchWrap}>
                        <Search
                            size={15}
                            color="var(--text-muted)"
                            style={styles.searchIcon} />
                        <input
                            value={busqueda}
                            onChange={e => setBusqueda(e.target.value)}
                            inputMode="numeric"
                            placeholder="Buscar pedido por número..."
                            style={styles.searchInput}
                        />
                    </div>

                    <div style={styles.ordenWrap}>
                        <ArrowUpDown size={14} color="var(--text-muted)" />
                        <select
                            value={orden}
                            onChange={e => setOrden(e.target.value)}
                            style={styles.ordenSelect}>
                            <option value="RECIENTES">
                                Más recientes primero
                            </option>
                            <option value="ANTIGUOS">
                                Más antiguos primero
                            </option>
                        </select>
                    </div>

                    <span style={styles.resultados}>
                        {pedidosFiltrados.length} pedido
                        {pedidosFiltrados.length !== 1 ? 's' : ''}
                    </span>
                </div>

                {/* Grid de pedidos */}
                <div style={styles.grid}>
                    {pedidosMostrados.map(pedido => {
                        const cfg = estadoConfig[pedido.estado]
                            || estadoConfig.PENDIENTE;
                            const llamado = llamados.find(
                            l => l.pedidoId === pedido.id);
                        return (
                            <Card key={pedido.id} style={{
                                ...styles.pedidoCard,
                                borderTop: `3px solid ${ACENTO[cfg.badge] || 'var(--border-default)'}`,
                            }}>

                                <div style={styles.pedidoHeader}>
                                    <div style={styles.pedidoIdWrap}>
                                        <ShoppingBag
                                            size={14}
                                            color="var(--color-primary-light)" />
                                        <span style={styles.pedidoId}>
                                            Pedido #{pedido.id}
                                        </span>
                                        <span style={styles.mesaTag}>
                                            Mesa {pedido.mesaNumero}
                                        </span>
                                    </div>
                                    <Badge variant={cfg.badge}>
                                        {cfg.label}
                                    </Badge>
                                </div>

                            {llamado && (
                                    <div style={styles.llamadoBanner}>
                                        <span style={styles.llamadoTxt}>
                                            <BellRing size={14} />
                                            {MOTIVO_LABEL[llamado.motivo]}
                                        </span>
                                        <button
                                            onClick={() =>
                                                atenderLlamado(llamado.id)}
                                            style={styles.llamadoBtn}>
                                            Atendido
                                        </button>
                                    </div>
                                )}

                                <div style={styles.pedidoMeta}>
                                    <span style={styles.meseroNombre}>
                                        {pedido.meseroNombre}
                                    </span>
                                    <div style={styles.tiempoWrap}>
                                        <Clock size={12}
                                            color="var(--text-muted)" />
                                        <span style={styles.tiempo}>
                                            {tiempoRelativo(pedido.fechaCreacion)}
                                        </span>
                                    </div>
                                </div>

                                <div style={styles.detalles}>
                                    {pedido.detalles?.slice(0, 3).map(d => (
                                        <div key={d.id} style={styles.detalleRow}>
                                            <span style={styles.detalleNombre}>
                                                {d.cantidad}× {d.productoNombre}
                                            </span>
                                            <span style={styles.detalleValor}>
                                                ${d.subtotal?.toLocaleString()}
                                            </span>
                                        </div>
                                    ))}
                                    {pedido.detalles?.length > 3 && (
                                        <span style={styles.masItems}>
                                            +{pedido.detalles.length - 3} más
                                        </span>
                                    )}
                                </div>

                                <div style={styles.totalRow}>
                                    <span style={styles.totalLabel}>Total</span>
                                    <span style={styles.totalValor}>
                                        ${pedido.total?.toLocaleString()}
                                    </span>
                                </div>

                                <div style={styles.acciones}>
                                    {cfg.siguiente && (
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            fullWidth
                                            onClick={() => cambiarEstado(
                                                pedido.id, cfg.siguiente
                                            )}>
                                            {cfg.siguiente.replace('_', ' ')}
                                            <ChevronRight size={14} />
                                        </Button>
                                    )}
                                    {pedido.estado === 'ENTREGADO' && (
                                        <Button
                                            variant="accent"
                                            size="sm"
                                            fullWidth
                                            onClick={() => navigate('/caja')}>
                                            Ir a Caja
                                        </Button>
                                    )}
                                    {pedido.estado !== 'PAGADO' && (
                                        <button
                                            onClick={() =>
                                                cancelarPedido(pedido.id)}
                                            className="ui-soft-btn"
                                            style={styles.cancelarBtn}>
                                            Cancelar
                                        </button>
                                    )}
                                </div>
                            </Card>
                        );
                    })}

                    {pedidosFiltrados.length === 0 && (
                        <div style={styles.vacio}>
                            <ShoppingBag size={40}
                                color="var(--text-disabled)" />
                            <p style={{
                                color: 'var(--text-muted)',
                                marginTop: '12px'
                            }}>
                                No hay pedidos
                                {busqueda ? ` con el número "${busqueda}"` : ''}
                                {filtro !== 'TODOS'
                                    ? ` en estado ${filtro.replace('_', ' ')}`
                                    : ''}
                            </p>
                        </div>
                    )}
                </div>

                {/* Cargar más */}
                {pedidosFiltrados.length > visibles && (
                    <button
                        onClick={() => setVisibles(v => v + PAGINA)}
                        style={styles.masBtn}>
                        Cargar más ({pedidosFiltrados.length - visibles} restantes)
                    </button>
                )}

                {/* Modal crear pedido */}
                {modalCrear && (
                    <Modal
                        title="Nuevo Pedido"
                        onClose={cerrarModal}
                        footer={
                            <>
                                <Button variant="ghost" onClick={cerrarModal}>
                                    Cancelar
                                </Button>
                                <Button variant="primary" onClick={crearPedido}>
                                    Crear Pedido
                                </Button>
                            </>
                        }>

                        <Select
                            label="Mesa"
                            value={nuevoPedido.mesaId}
                            onChange={e => setNuevoPedido({
                                ...nuevoPedido, mesaId: e.target.value
                            })}
                            options={mesas
                                .filter(m => m.estado === 'LIBRE')
                                .map(m => ({
                                    value: m.id,
                                    label: `Mesa ${m.numero} — ${m.capacidad} personas`
                                }))}
                            placeholder="Selecciona una mesa libre"
                        />

                        <div style={styles.agregarWrap}>
                            <Select
                                label="Producto"
                                value={detalleTemp.productoId}
                                onChange={e => setDetalleTemp({
                                    ...detalleTemp, productoId: e.target.value
                                })}
                                options={productos.map(p => ({
                                    value: p.id,
                                    label: `${p.nombre} — $${p.precio?.toLocaleString()}`
                                }))}
                                placeholder="Selecciona un producto"
                            />
                            <div style={styles.cantidadNotas}>
                                <div style={{ flex: '0 0 80px' }}>
                                    <label style={styles.miniLabel}>
                                        Cantidad
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={detalleTemp.cantidad}
                                        onChange={e => setDetalleTemp({
                                            ...detalleTemp,
                                            cantidad: e.target.value
                                        })}
                                        style={styles.miniInput}
                                    />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <label style={styles.miniLabel}>
                                        Notas
                                    </label>
                                    <input
                                        type="text"
                                        value={detalleTemp.notas}
                                        onChange={e => setDetalleTemp({
                                            ...detalleTemp,
                                            notas: e.target.value
                                        })}
                                        placeholder="sin cebolla..."
                                        style={styles.miniInput}
                                    />
                                </div>
                            </div>
                            <button
                                onClick={agregarDetalle}
                                style={styles.agregarBtn}>
                                + Agregar al pedido
                            </button>
                        </div>

                        {nuevoPedido.detalles.length > 0 && (
                            <div style={styles.detallesList}>
                                <p style={styles.detallesListTitle}>
                                    Productos agregados
                                </p>
                                {nuevoPedido.detalles.map((d, i) => (
                                    <div key={i} style={styles.detallesListItem}>
                                        <span style={{
                                            color: 'var(--text-secondary)',
                                            fontSize: 'var(--text-sm)'
                                        }}>
                                            {d.cantidad}× {d.nombreProducto}
                                            {d.notas && (
                                                <span style={{
                                                    color: 'var(--text-muted)',
                                                    fontSize: 'var(--text-xs)'
                                                }}>
                                                    {' '}({d.notas})
                                                </span>
                                            )}
                                        </span>
                                        <button
                                            onClick={() => quitarDetalle(i)}
                                            aria-label="Quitar producto"
                                            style={styles.quitarBtn}>
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Modal>
                )}
            </div>
            {config && <Confirm {...config} />}
        </PageTransition>
    );
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-5)',
    },
    loading: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '300px',
    },
    spinner: {
        width: '32px',
        height: '32px',
        border: '3px solid var(--border-default)',
        borderTop: '3px solid var(--color-primary)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
    },
    topBar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 'var(--space-3)',
    },
    filtros: {
        display: 'flex',
        gap: 'var(--space-2)',
        flexWrap: 'wrap',
    },
    filtroBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        minHeight: '36px',
        padding: '7px 14px',
        borderRadius: 'var(--radius-full)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-medium)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
    },
    filtroBtnActive: {
        background: 'var(--gradient-primary)',
        color: 'white',
        border: '1px solid transparent',
    },
    filtroBadge: {
        padding: '1px 7px',
        borderRadius: 'var(--radius-full)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-semibold)',
    },
    herramientas: {
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        flexWrap: 'wrap',
    },
    searchWrap: {
        position: 'relative',
        flex: '1 1 220px',
        maxWidth: '320px',
    },
    searchIcon: {
        position: 'absolute',
        left: '12px',
        top: '50%',
        transform: 'translateY(-50%)',
        pointerEvents: 'none',
    },
    searchInput: {
        width: '100%',
        minHeight: '40px',
        padding: '9px 14px 9px 36px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-primary)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-sans)',
        outline: 'none',
    },
    ordenWrap: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        minHeight: '40px',
        padding: '0 12px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-surface)',
    },
    ordenSelect: {
        padding: '9px 0',
        border: 'none',
        background: 'transparent',
        color: 'var(--text-primary)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-sans)',
        outline: 'none',
        cursor: 'pointer',
    },
    resultados: {
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
    },
    masBtn: {
        alignSelf: 'center',
        padding: '10px 24px',
        borderRadius: 'var(--radius-full)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns:
            'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
        gap: 'var(--space-4)',
    },
    pedidoCard: {
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
    },
    pedidoHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 'var(--space-2)',
        flexWrap: 'wrap',
    },
    pedidoIdWrap: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
    },
    pedidoId: {
        fontSize: 'var(--text-lg)',
        fontWeight: 'var(--font-bold)',
        color: 'var(--text-primary)',
    },
    mesaTag: {
        fontSize: 'var(--text-xs)',
        color: 'var(--color-primary-light)',
        backgroundColor: 'var(--color-primary-10)',
        fontWeight: 'var(--font-semibold)',
        padding: '2px 8px',
        borderRadius: 'var(--radius-full)',
    },
        llamadoBanner: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 'var(--space-2)',
        padding: '8px 12px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-warning)',
        backgroundColor:
            'color-mix(in srgb, var(--color-warning) 12%, transparent)',
    },
    llamadoTxt: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-semibold)',
        color: 'var(--text-primary)',
    },
    llamadoBtn: {
        padding: '5px 12px',
        borderRadius: 'var(--radius-md)',
        border: 'none',
        background: 'var(--color-warning)',
        color: '#000',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-semibold)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
    },
    pedidoMeta: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    meseroNombre: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)',
    },
    tiempoWrap: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
    },
    tiempo: {
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
    },
    detalles: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: 'var(--space-3)',
    },
    detalleRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 'var(--space-2)',
    },
    detalleNombre: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-secondary)',
    },
    detalleValor: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)',
        flexShrink: 0,
    },
    masItems: {
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
        fontStyle: 'italic',
    },
    totalRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: 'var(--space-3)',
    },
    totalLabel: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)',
    },
    totalValor: {
        fontSize: 'var(--text-xl)',
        fontWeight: 'var(--font-bold)',
        background: 'var(--gradient-accent)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    acciones: {
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
    },
    cancelarBtn: {
        minHeight: '34px',
        padding: '7px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid color-mix(in srgb, var(--color-danger) 30%, transparent)',
        backgroundColor: 'transparent',
        color: 'var(--color-danger-light)',
        fontWeight: 'var(--font-medium)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        width: '100%',
    },
    vacio: {
        gridColumn: '1 / -1',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 'var(--space-12)',
    },
    agregarWrap: {
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
        padding: 'var(--space-4)',
        backgroundColor: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)',
    },
    cantidadNotas: {
        display: 'flex',
        gap: 'var(--space-3)',
    },
    miniLabel: {
        display: 'block',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-medium)',
        color: 'var(--text-secondary)',
        marginBottom: '6px',
    },
    miniInput: {
        width: '100%',
        padding: '9px 12px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-primary)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-sans)',
        outline: 'none',
    },
    agregarBtn: {
        padding: '9px',
        borderRadius: 'var(--radius-md)',
        border: '1px dashed var(--border-strong)',
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
    },
    detallesList: {
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        padding: 'var(--space-3)',
        backgroundColor: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-md)',
    },
    detallesListTitle: {
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        margin: 0,
        marginBottom: 'var(--space-1)',
    },
    detallesListItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    quitarBtn: {
        background: 'none',
        border: 'none',
        color: 'var(--text-muted)',
        cursor: 'pointer',
        fontSize: '14px',
        padding: '2px 6px',
    },
};