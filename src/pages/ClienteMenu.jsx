import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { showToast } from '../components/ui/Toast';
import ThemeSwitch from '../components/ui/ThemeSwitch';
import {
    ShoppingBag, Plus, Minus, CheckCircle, Clock,
    UtensilsCrossed, Salad, GlassWater, CakeSlice, Utensils,
    ChefHat, PackageCheck, Receipt, Hourglass, Star, BellRing, X
} from 'lucide-react';

const categorias = ['TODOS', 'PLATO FUERTE', 'ENTRADA', 'BEBIDA', 'POSTRE'];

const MOTIVOS = [
    { id: 'ASISTENCIA', label: 'Necesito ayuda' },
    { id: 'CUENTA', label: 'Quiero la cuenta' },
    { id: 'AGUA_SERVILLETAS', label: 'Agua o servilletas' },
    { id: 'OTRO', label: 'Otra solicitud' },
];

const categoriaIcon = {
    'PLATO FUERTE': UtensilsCrossed,
    'ENTRADA': Salad,
    'BEBIDA': GlassWater,
    'POSTRE': CakeSlice,
};

const estadoConfig = {
    PENDIENTE:      { label: 'Pendiente',      icon: Hourglass,    gradient: 'linear-gradient(135deg, #f59e0b, #E05454)' },
    EN_PREPARACION: { label: 'En preparación', icon: ChefHat,      gradient: 'linear-gradient(135deg, #3b82f6, #443199)' },
    LISTO:          { label: 'Listo',          icon: CheckCircle,  gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
    ENTREGADO:      { label: 'Entregado',      icon: PackageCheck, gradient: 'linear-gradient(135deg, #792CA2, #C13383)' },
    PAGADO:         { label: 'Pagado',         icon: Receipt,      gradient: 'linear-gradient(135deg, #443199, #792CA2)' },
};

export default function ClienteMenu() {
    const { mesaId } = useParams();
    const [productos, setProductos] = useState([]);
    const [carrito, setCarrito] = useState({});
    const [filtro, setFiltro] = useState('TODOS');
    const [vista, setVista] = useState('MENU');
    const [estadoPedido, setEstadoPedido] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enviando, setEnviando] = useState(false);

    const tokenKey = `mora_token_mesa_${mesaId}`;

    // Calificación
    const [estrellas, setEstrellas] = useState(0);
    const [comentario, setComentario] = useState('');
    const [enviandoCal, setEnviandoCal] = useState(false);
    const [calOculta, setCalOculta] = useState(() => {
        try { return localStorage.getItem(`${tokenKey}_cal`) === '1'; }
        catch { return false; }
    });

        // Llamado al mesero
    const [panelLlamado, setPanelLlamado] = useState(false);
    const [enviandoLlamado, setEnviandoLlamado] = useState(false);
    const habiaPendiente = useRef(false);

    const cargarEstado = useCallback(async (token) => {
        try {
            const res = await axiosClient.get(
                `/publico/pedido/${token}/estado`
            );
            setEstadoPedido(res.data);
        } catch {
            showToast('Error al cargar el estado', 'error');
        }
    }, []);

        // Avisa al cliente cuando el mesero atendió su llamado
    useEffect(() => {
        if (!estadoPedido) return;
        if (habiaPendiente.current && !estadoPedido.llamadoPendiente) {
            showToast('Tu mesero ya va en camino', 'success');
        }
        habiaPendiente.current = !!estadoPedido.llamadoPendiente;
    }, [estadoPedido]);

    const llamarMesero = async (motivo) => {
        setEnviandoLlamado(true);
        try {
            const token = localStorage.getItem(tokenKey);
            const res = await axiosClient.post(
                `/publico/pedido/${token}/llamar-mesero`,
                { motivo }
            );
            showToast(res.data.mensaje || 'Mesero avisado', 'success');
            setPanelLlamado(false);
            cargarEstado(token);
        } catch (err) {
            showToast(
                err.response?.data?.message || 'No se pudo avisar al mesero',
                'error'
            );
        } finally {
            setEnviandoLlamado(false);
        }
    };

    const cargarMenu = async () => {
        try {
            const res = await axiosClient.get('/publico/menu');
            setProductos(res.data);
        } catch {
            showToast('Error al cargar el menú', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarMenu();
        const token = localStorage.getItem(tokenKey);
        if (token) {
            setVista('ESTADO');
            cargarEstado(token);
        }
    }, [mesaId]);

    // Polling del estado cada 20 segundos
    useEffect(() => {
        if (vista !== 'ESTADO') return;
        const interval = setInterval(() => {
            const token = localStorage.getItem(tokenKey);
            if (token) cargarEstado(token);
        }, 20000);
        return () => clearInterval(interval);
    }, [vista, tokenKey, cargarEstado]);

    const agregarAlCarrito = (producto) => {
        setCarrito(prev => ({
            ...prev,
            [producto.id]: {
                ...producto,
                cantidad: (prev[producto.id]?.cantidad || 0) + 1,
            }
        }));
    };

    const quitarDelCarrito = (productoId) => {
        setCarrito(prev => {
            const nuevo = { ...prev };
            if (nuevo[productoId]?.cantidad > 1) {
                nuevo[productoId] = {
                    ...nuevo[productoId],
                    cantidad: nuevo[productoId].cantidad - 1,
                };
            } else {
                delete nuevo[productoId];
            }
            return nuevo;
        });
    };

    const totalCarrito = Object.values(carrito)
        .reduce((sum, p) => sum + (p.precio * p.cantidad), 0);

    const itemsCarrito = Object.values(carrito)
        .reduce((sum, p) => sum + p.cantidad, 0);

    const enviarPedido = async () => {
        setEnviando(true);
        try {
            const detalles = Object.values(carrito).map(p => ({
                productoId: p.id,
                cantidad: p.cantidad,
                notas: '',
            }));

            const res = await axiosClient.post(
                `/publico/mesa/${mesaId}/pedido`,
                detalles
            );

            localStorage.setItem(tokenKey, res.data.tokenCliente);
            // Pedido nuevo: reinicia la calificación
            try { localStorage.removeItem(`${tokenKey}_cal`); } catch {}
            setCalOculta(false);
            setEstrellas(0);
            setComentario('');

            setCarrito({});
            setVista('ESTADO');
            cargarEstado(res.data.tokenCliente);
            showToast('¡Pedido enviado!', 'success');
        } catch {
            showToast('Error al enviar el pedido', 'error');
        } finally {
            setEnviando(false);
        }
    };

    const enviarCalificacion = async () => {
        if (!estrellas) return;
        setEnviandoCal(true);
        try {
            const token = localStorage.getItem(tokenKey);
            await axiosClient.post(
                `/publico/pedido/${token}/calificacion`,
                { puntuacion: estrellas, comentario }
            );
            showToast('¡Gracias por tu opinión!', 'success');
            cargarEstado(token);
        } catch {
            showToast('No se pudo enviar la calificación', 'error');
        } finally {
            setEnviandoCal(false);
        }
    };

        const ocultarCalificacion = async () => {
        try { localStorage.setItem(`${tokenKey}_cal`, '1'); } catch {}
        setCalOculta(true);
        try {
            const token = localStorage.getItem(tokenKey);
            await axiosClient.post(
                `/publico/pedido/${token}/calificacion/omitir`
            );
        } catch {
            // silencioso: el cliente no debe notar el registro
        }
    };

    const productosFiltrados = productos.filter(p =>
        filtro === 'TODOS' || p.categoria === filtro
    );

    const renderIcono = (categoria, size) => {
        const Icon = categoriaIcon[categoria] || Utensils;
        return <Icon size={size} color="var(--color-secondary)" />;
    };

    if (loading) return (
        <div style={styles.loading}>
            <div style={styles.spinner} />
            <p style={{ color: 'var(--text-muted)', marginTop: '16px' }}>
                Cargando menú...
            </p>
        </div>
    );

    return (
        <div style={styles.page}>

            {/* Header */}
            <div style={styles.header}>
                <div style={styles.headerLogo}>
                    <div style={styles.logoIcon}>M</div>
                    <div>
                        <p style={styles.logoText}>MORA</p>
                        <p style={styles.mesaText}>Mesa {mesaId}</p>
                    </div>
                </div>
                <div style={styles.headerRight}>
                    <ThemeSwitch />
                    {vista === 'MENU' && itemsCarrito > 0 && (
                        <button
                            onClick={() => setVista('CONFIRMACION')}
                            style={styles.carritoBtn}>
                            <ShoppingBag size={16} />
                            Ver pedido
                            <span style={styles.carritoBadge}>
                                {itemsCarrito}
                            </span>
                        </button>
                    )}
                    {vista === 'ESTADO' && (
                        <button
                            onClick={() => {
                                setVista('MENU');
                                setCarrito({});
                            }}
                            style={styles.nuevoBtn}>
                            Nuevo pedido
                        </button>
                    )}
                </div>
            </div>

            {/* Vista MENU */}
            {vista === 'MENU' && (
                <div style={styles.content}>
                    <div style={styles.tabs}>
                        {categorias.map(cat => {
                            const Icon = categoriaIcon[cat];
                            return (
                                <button
                                    key={cat}
                                    onClick={() => setFiltro(cat)}
                                    style={{
                                        ...styles.tab,
                                        ...(filtro === cat
                                            ? styles.tabActive : {})
                                    }}>
                                    {Icon && <Icon size={14} />}
                                    {cat === 'TODOS'
                                        ? 'Todo'
                                        : cat.charAt(0) +
                                          cat.slice(1).toLowerCase()}
                                </button>
                            );
                        })}
                    </div>

                    <div style={styles.grid}>
                        {productosFiltrados.map(producto => {
                            const enCarrito = carrito[producto.id];
                            return (
                                <div key={producto.id}
                                    style={styles.productoCard}>
                                    <div style={styles.productoMedia}>
                                        {producto.imagenUrl ? (
                                            <img
                                                src={producto.imagenUrl}
                                                alt={producto.nombre}
                                                style={styles.productoImagen}
                                            />
                                        ) : (
                                            <div style={styles.iconoPlaceholder}>
                                                {renderIcono(producto.categoria, 26)}
                                            </div>
                                        )}
                                    </div>
                                    <div style={styles.productoInfo}>
                                        <p style={styles.productoNombre}>
                                            {producto.nombre}
                                        </p>
                                        {producto.descripcion && (
                                            <p style={styles.productoDesc}>
                                                {producto.descripcion}
                                            </p>
                                        )}
                                        <p style={styles.productoPrecio}>
                                            ${producto.precio?.toLocaleString()}
                                        </p>
                                    </div>
                                    <div style={styles.productoAccion}>
                                        {enCarrito ? (
                                            <div style={styles.cantidadControl}>
                                                <button
                                                    onClick={() =>
                                                        quitarDelCarrito(producto.id)}
                                                    style={styles.cantidadBtn}>
                                                    <Minus size={14} />
                                                </button>
                                                <span style={styles.cantidadNum}>
                                                    {enCarrito.cantidad}
                                                </span>
                                                <button
                                                    onClick={() =>
                                                        agregarAlCarrito(producto)}
                                                    style={styles.cantidadBtn}>
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() =>
                                                    agregarAlCarrito(producto)}
                                                style={styles.agregarBtn}>
                                                <Plus size={14} />
                                                Agregar
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {itemsCarrito > 0 && (
                        <div style={styles.carritoBar}>
                            <div>
                                <p style={styles.carritoItems}>
                                    {itemsCarrito} producto{itemsCarrito > 1 ? 's' : ''}
                                </p>
                                <p style={styles.carritoTotal}>
                                    ${totalCarrito.toLocaleString()}
                                </p>
                            </div>
                            <button
                                onClick={() => setVista('CONFIRMACION')}
                                style={styles.carritoConfirmarBtn}>
                                Ver pedido →
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Vista CONFIRMACION */}
            {vista === 'CONFIRMACION' && (
                <div style={styles.content}>
                    <h2 style={styles.seccionTitulo}>Tu pedido</h2>

                    <div style={styles.resumenList}>
                        {Object.values(carrito).map(p => (
                            <div key={p.id} style={styles.resumenItem}>
                                <div style={styles.resumenLeft}>
                                    <div style={styles.resumenIcono}>
                                        {p.imagenUrl ? (
                                            <img
                                                src={p.imagenUrl}
                                                alt={p.nombre}
                                                style={styles.resumenImagen}
                                            />
                                        ) : (
                                            renderIcono(p.categoria, 20)
                                        )}
                                    </div>
                                    <div>
                                        <p style={styles.resumenNombre}>
                                            {p.nombre}
                                        </p>
                                        <p style={styles.resumenPrecio}>
                                            ${p.precio?.toLocaleString()} c/u
                                        </p>
                                    </div>
                                </div>
                                <div style={styles.resumenRight}>
                                    <div style={styles.cantidadControl}>
                                        <button
                                            onClick={() => quitarDelCarrito(p.id)}
                                            style={styles.cantidadBtn}>
                                            <Minus size={14} />
                                        </button>
                                        <span style={styles.cantidadNum}>
                                            {p.cantidad}
                                        </span>
                                        <button
                                            onClick={() => agregarAlCarrito(p)}
                                            style={styles.cantidadBtn}>
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                    <p style={styles.resumenSubtotal}>
                                        ${(p.precio * p.cantidad).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={styles.totalWrap}>
                        <span style={styles.totalLabel}>Total</span>
                        <span style={styles.totalValor}>
                            ${totalCarrito.toLocaleString()}
                        </span>
                    </div>

                    <div style={styles.confirmBtns}>
                        <button
                            onClick={() => setVista('MENU')}
                            style={styles.volverBtn}>
                            ← Seguir eligiendo
                        </button>
                        <button
                            onClick={enviarPedido}
                            disabled={enviando}
                            style={{
                                ...styles.enviarBtn,
                                opacity: enviando ? 0.7 : 1,
                            }}>
                            {enviando ? 'Enviando...' : 'Confirmar pedido'}
                        </button>
                    </div>
                </div>
            )}

            {/* Vista ESTADO */}
            {vista === 'ESTADO' && (
                <div style={styles.content}>
                    <div style={styles.estadoWrap}>
                        {(() => {
                            const cfg = estadoConfig[estadoPedido?.estado]
                                || estadoConfig.PENDIENTE;
                            const EstadoIcon = cfg.icon;
                            return (
                                <div style={{
                                    ...styles.estadoIconWrap,
                                    background: cfg.gradient
                                }}>
                                    <EstadoIcon size={40} color="white" />
                                </div>
                            );
                        })()}
                        <h2 style={styles.estadoTitulo}>
                            {estadoConfig[estadoPedido?.estado]?.label ||
                                'Cargando...'}
                        </h2>
                        <p style={styles.estadoDesc}>
                            {estadoPedido?.estado === 'PENDIENTE' &&
                                'Tu pedido fue recibido. Un mesero será asignado pronto.'}
                            {estadoPedido?.estado === 'EN_PREPARACION' &&
                                'Tu pedido está siendo preparado en cocina.'}
                            {estadoPedido?.estado === 'LISTO' &&
                                '¡Tu pedido está listo! El mesero lo llevará a tu mesa.'}
                            {estadoPedido?.estado === 'ENTREGADO' &&
                                'Tu pedido fue entregado. ¡Buen provecho!'}
                            {estadoPedido?.estado === 'PAGADO' &&
                                'Tu pedido fue pagado. ¡Gracias por visitarnos!'}
                        </p>

                        {estadoPedido?.estadoAsignacion === 'ASIGNADO' &&
                            estadoPedido?.mesero && (
                            <div style={styles.meseroAsignado}>
                                <p style={styles.meseroLabel}>Tu mesero</p>
                                <p style={styles.meseroNombre}>
                                    {estadoPedido.mesero}
                                </p>
                            </div>
                        )}

                        {/* Barra de progreso */}
                        <div style={styles.progreso}>
                            {['PENDIENTE', 'EN_PREPARACION', 'LISTO', 'ENTREGADO']
                                .map((e, i) => {
                                    const estados = ['PENDIENTE', 'EN_PREPARACION',
                                        'LISTO', 'ENTREGADO', 'PAGADO'];
                                    const indiceActual =
                                        estados.indexOf(estadoPedido?.estado);
                                    const activo = i <= indiceActual;
                                    return (
                                        <div key={e} style={styles.progresoItem}>
                                            <div style={{
                                                ...styles.progresoDot,
                                                backgroundColor: activo
                                                    ? 'var(--color-primary)'
                                                    : 'var(--bg-overlay)',
                                                border: activo
                                                    ? '2px solid var(--color-primary)'
                                                    : '2px solid var(--border-default)',
                                            }}>
                                                {activo &&
                                                    <CheckCircle size={14} color="white" />}
                                            </div>
                                            <p style={{
                                                ...styles.progresoLabel,
                                                color: activo
                                                    ? 'var(--text-primary)'
                                                    : 'var(--text-muted)',
                                            }}>
                                                {estadoConfig[e]?.label}
                                            </p>
                                            {i < 3 && (
                                                <div style={{
                                                    ...styles.progresoLinea,
                                                    backgroundColor: i < indiceActual
                                                        ? 'var(--color-primary)'
                                                        : 'var(--border-default)',
                                                }} />
                                            )}
                                        </div>
                                    );
                                })}
                        </div>

                        {/* Detalles del pedido */}
                        <div style={styles.pedidoResumen}>
                            <p style={styles.pedidoResumenTitulo}>Tu pedido</p>
                            {estadoPedido?.detalles?.map((d, i) => (
                                <div key={i} style={styles.pedidoResumenItem}>
                                    <span style={styles.pedidoResumenNombre}>
                                        {d.cantidad}× {d.producto}
                                    </span>
                                    <span style={styles.pedidoResumenSubtotal}>
                                        ${d.subtotal?.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                            <div style={styles.pedidoResumenTotal}>
                                <span>Total</span>
                                <span style={{
                                    color: 'var(--cliente-price)',
                                    fontWeight: 'bold'
                                }}>
                                    ${estadoPedido?.total?.toLocaleString()}
                                </span>
                            </div>
                        </div>

                        {/* Calificación (opcional, solo pedidos pagados) */}
                        {estadoPedido?.estado === 'PAGADO' && !calOculta
                        && !estadoPedido?.calificacionOmitida && (
                            estadoPedido?.calificado ? (
                                <p style={styles.calGracias}>
                                    Gracias por calificarnos.
                                </p>
                            ) : (
                                <div style={styles.calCard}>
                                    <p style={styles.calTitulo}>
                                        ¿Cómo estuvo tu experiencia?
                                    </p>
                                    <div style={styles.calEstrellas}>
                                        {[1, 2, 3, 4, 5].map(n => (
                                            <button
                                                key={n}
                                                onClick={() => setEstrellas(n)}
                                                aria-label={`${n} estrellas`}
                                                style={styles.calEstrellaBtn}>
                                                <Star
                                                    size={30}
                                                    fill={n <= estrellas
                                                        ? 'var(--color-warning)'
                                                        : 'none'}
                                                    color={n <= estrellas
                                                        ? 'var(--color-warning)'
                                                        : 'var(--text-muted)'} />
                                            </button>
                                        ))}
                                    </div>

                                    {estrellas > 0 && (
                                        <>
                                            <textarea
                                                value={comentario}
                                                onChange={e =>
                                                    setComentario(e.target.value)}
                                                maxLength={500}
                                                rows={3}
                                                placeholder="Cuéntanos más (opcional)"
                                                style={styles.calTexto} />
                                            <button
                                                onClick={enviarCalificacion}
                                                disabled={enviandoCal}
                                                style={styles.calEnviar}>
                                                {enviandoCal
                                                    ? 'Enviando...' : 'Enviar'}
                                            </button>
                                        </>
                                    )}

                                    <button
                                        onClick={ocultarCalificacion}
                                        style={styles.calAhoraNo}>
                                        Ahora no
                                    </button>
                                </div>
                            )
                        )}

                        <div style={styles.pollingInfo}>
                            <Clock size={12} color="var(--text-muted)" />
                            <span style={styles.pollingTxt}>
                                Actualiza automáticamente cada 20 segundos
                            </span>
                        </div>
                    </div>
                </div>
            )}
                        {/* Llamar al mesero */}
            {vista === 'ESTADO' && estadoPedido?.puedeLlamar && (
                <>
                    {estadoPedido.llamadoPendiente ? (
                        <div style={styles.llamadoAviso}>
                            <BellRing size={16} />
                            Mesero avisado
                        </div>
                    ) : (
                        <button
                            onClick={() => setPanelLlamado(true)}
                            style={styles.llamadoFab}>
                            <BellRing size={18} />
                            Llamar al mesero
                        </button>
                    )}

                    {panelLlamado && (
                        <div style={styles.sheetFondo}
                            onClick={() => setPanelLlamado(false)}>
                            <div style={styles.sheet}
                                onClick={e => e.stopPropagation()}>
                                <div style={styles.sheetHeader}>
                                    <p style={styles.sheetTitulo}>
                                        ¿En qué podemos ayudarte?
                                    </p>
                                    <button
                                        onClick={() => setPanelLlamado(false)}
                                        aria-label="Cerrar"
                                        style={styles.sheetCerrar}>
                                        <X size={18} />
                                    </button>
                                </div>
                                {MOTIVOS.map(m => (
                                    <button
                                        key={m.id}
                                        disabled={enviandoLlamado}
                                        onClick={() => llamarMesero(m.id)}
                                        style={styles.sheetOpcion}>
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        backgroundColor: 'var(--bg-base)',
        fontFamily: "'Inter', sans-serif",
        color: 'var(--text-primary)',
    },
    loading: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: 'var(--bg-base)',
    },
    spinner: {
        width: '36px',
        height: '36px',
        border: '3px solid var(--cliente-chip)',
        borderTop: '3px solid var(--color-primary)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 20px',
        backgroundColor: 'var(--cliente-card)',
        borderBottom: '1px solid var(--border-subtle)',
        position: 'sticky',
        top: 0,
        zIndex: 10,
    },
    headerLogo: { display: 'flex', alignItems: 'center', gap: '10px' },
    headerRight: { display: 'flex', alignItems: 'center', gap: '10px' },
    logoIcon: {
        width: '34px',
        height: '34px',
        borderRadius: '8px',
        background: 'var(--cliente-brand)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 'bold',
        fontSize: '16px',
    },
    logoText: {
        color: 'var(--text-primary)',
        fontWeight: 'bold',
        fontSize: '16px',
        letterSpacing: '2px',
        margin: 0,
        lineHeight: 1.2,
    },
    mesaText: { color: 'var(--text-muted)', fontSize: '12px', margin: 0 },
    carritoBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 16px',
        borderRadius: '8px',
        border: 'none',
        background: 'var(--cliente-brand)',
        color: 'white',
        fontSize: '13px',
        fontWeight: '600',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
    },
    carritoBadge: {
        backgroundColor: 'var(--cliente-price)',
        color: 'var(--cliente-onbrand)',
        borderRadius: '50%',
        width: '18px',
        height: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '11px',
        fontWeight: 'bold',
    },
    nuevoBtn: {
        padding: '8px 16px',
        borderRadius: '8px',
        border: '1px solid var(--border-default)',
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: '13px',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
    },
    content: {
        padding: '20px',
        maxWidth: '600px',
        margin: '0 auto',
        paddingBottom: '100px',
    },
    tabs: {
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '12px',
        marginBottom: '16px',
        scrollbarWidth: 'none',
    },
    tab: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '7px 14px',
        borderRadius: '20px',
        border: '1px solid var(--border-default)',
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: '13px',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        flexShrink: 0,
    },
    tabActive: {
        background: 'var(--cliente-brand)',
        color: 'white',
        borderColor: 'transparent',
    },
    grid: { display: 'flex', flexDirection: 'column', gap: '12px' },
    productoCard: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '14px',
        backgroundColor: 'var(--cliente-card)',
        borderRadius: '12px',
        border: '1px solid var(--border-subtle)',
    },
    productoMedia: { flexShrink: 0 },
    productoImagen: {
        width: '64px',
        height: '64px',
        borderRadius: '10px',
        objectFit: 'cover',
        display: 'block',
    },
    iconoPlaceholder: {
        width: '64px',
        height: '64px',
        borderRadius: '10px',
        backgroundColor: 'var(--cliente-chip)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    productoInfo: { flex: 1, minWidth: 0 },
    productoNombre: {
        fontSize: '15px',
        fontWeight: '600',
        color: 'var(--text-primary)',
        margin: '0 0 2px 0',
    },
    productoDesc: {
        fontSize: '12px',
        color: 'var(--text-muted)',
        margin: '0 0 4px 0',
        lineHeight: 1.4,
    },
    productoPrecio: {
        fontSize: '15px',
        fontWeight: '700',
        color: 'var(--cliente-price)',
        margin: 0,
    },
    productoAccion: { flexShrink: 0 },
    agregarBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        padding: '7px 12px',
        borderRadius: '8px',
        border: 'none',
        background: 'var(--cliente-brand)',
        color: 'white',
        fontSize: '13px',
        fontWeight: '600',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
    },
    cantidadControl: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: 'var(--cliente-chip)',
        borderRadius: '8px',
        padding: '4px',
    },
    cantidadBtn: {
        width: '28px',
        height: '28px',
        borderRadius: '6px',
        border: 'none',
        background: 'var(--cliente-brand)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
    },
    cantidadNum: {
        fontSize: '15px',
        fontWeight: '700',
        color: 'var(--text-primary)',
        minWidth: '20px',
        textAlign: 'center',
    },
    carritoBar: {
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 40px)',
        maxWidth: '560px',
        backgroundColor: 'var(--cliente-card)',
        border: '1px solid var(--border-default)',
        borderRadius: '14px',
        padding: '14px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
        zIndex: 50,
    },
    carritoItems: { fontSize: '13px', color: 'var(--text-secondary)', margin: 0 },
    carritoTotal: {
        fontSize: '18px',
        fontWeight: '700',
        color: 'var(--text-primary)',
        margin: 0,
    },
    carritoConfirmarBtn: {
        padding: '10px 20px',
        borderRadius: '10px',
        border: 'none',
        background: 'var(--cliente-brand)',
        color: 'white',
        fontSize: '14px',
        fontWeight: '600',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
    },
    seccionTitulo: {
        fontSize: '20px',
        fontWeight: '700',
        color: 'var(--text-primary)',
        margin: '0 0 20px 0',
    },
    resumenList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginBottom: '20px',
    },
    resumenItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '14px',
        backgroundColor: 'var(--cliente-card)',
        borderRadius: '12px',
        border: '1px solid var(--border-subtle)',
        gap: '12px',
    },
    resumenLeft: { display: 'flex', alignItems: 'center', gap: '12px', flex: 1 },
    resumenIcono: {
        width: '44px',
        height: '44px',
        borderRadius: '8px',
        backgroundColor: 'var(--cliente-chip)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
    },
    resumenImagen: { width: '100%', height: '100%', objectFit: 'cover' },
    resumenNombre: {
        fontSize: '14px',
        fontWeight: '600',
        color: 'var(--text-primary)',
        margin: 0,
    },
    resumenPrecio: {
        fontSize: '12px',
        color: 'var(--text-muted)',
        margin: '2px 0 0 0',
    },
    resumenRight: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '6px',
    },
    resumenSubtotal: {
        fontSize: '14px',
        fontWeight: '700',
        color: 'var(--cliente-price)',
        margin: 0,
    },
    totalWrap: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px',
        backgroundColor: 'var(--cliente-card)',
        borderRadius: '12px',
        border: '1px solid var(--border-default)',
        marginBottom: '20px',
    },
    totalLabel: { fontSize: '16px', color: 'var(--text-secondary)' },
    totalValor: {
        fontSize: '24px',
        fontWeight: '700',
        color: 'var(--cliente-price)',
    },
    confirmBtns: { display: 'flex', flexDirection: 'column', gap: '10px' },
    volverBtn: {
        padding: '12px',
        borderRadius: '10px',
        border: '1px solid var(--border-default)',
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: '14px',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
    },
    enviarBtn: {
        padding: '14px',
        borderRadius: '10px',
        border: 'none',
        background: 'var(--cliente-brand)',
        color: 'white',
        fontSize: '15px',
        fontWeight: '700',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
    },
    estadoWrap: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        paddingTop: '20px',
        textAlign: 'center',
    },
    estadoIconWrap: {
        width: '88px',
        height: '88px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
    },
    estadoTitulo: {
        fontSize: '24px',
        fontWeight: '700',
        color: 'var(--text-primary)',
        margin: 0,
    },
    estadoDesc: {
        fontSize: '14px',
        color: 'var(--text-secondary)',
        lineHeight: 1.6,
        maxWidth: '280px',
        margin: 0,
    },
    meseroAsignado: {
        padding: '12px 24px',
        backgroundColor: 'var(--cliente-chip)',
        borderRadius: '12px',
        border: '1px solid var(--border-default)',
        textAlign: 'center',
    },
    meseroLabel: {
        fontSize: '11px',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        margin: '0 0 4px 0',
    },
    meseroNombre: {
        fontSize: '16px',
        fontWeight: '600',
        color: 'var(--text-primary)',
        margin: 0,
    },
    progreso: {
        display: 'flex',
        alignItems: 'flex-start',
        width: '100%',
        justifyContent: 'center',
    },
    progresoItem: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        position: 'relative',
        flex: 1,
    },
    progresoDot: {
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
        boxSizing: 'border-box',
    },
    progresoLinea: {
        position: 'absolute',
        top: '14px',
        left: '50%',
        width: '100%',
        height: '2px',
        zIndex: 0,
    },
    progresoLabel: {
        fontSize: '10px',
        textAlign: 'center',
        lineHeight: 1.3,
        margin: 0,
    },
    pedidoResumen: {
        width: '100%',
        backgroundColor: 'var(--cliente-card)',
        borderRadius: '12px',
        border: '1px solid var(--border-subtle)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        boxSizing: 'border-box',
    },
    pedidoResumenTitulo: {
        fontSize: '13px',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        margin: '0 0 4px 0',
    },
    pedidoResumenItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    pedidoResumenNombre: { fontSize: '13px', color: 'var(--text-secondary)' },
    pedidoResumenSubtotal: { fontSize: '13px', color: 'var(--text-muted)' },
    pedidoResumenTotal: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid var(--border-subtle)',
        paddingTop: '8px',
        marginTop: '4px',
        fontSize: '15px',
        fontWeight: '600',
        color: 'var(--text-secondary)',
    },
    calCard: {
        width: '100%',
        boxSizing: 'border-box',
        padding: '16px',
        borderRadius: '12px',
        border: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--cliente-card)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
    },
    calTitulo: {
        fontSize: '14px',
        fontWeight: '600',
        color: 'var(--text-primary)',
        margin: 0,
    },
    calEstrellas: { display: 'flex', gap: '4px' },
    calEstrellaBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '2px',
    },
    calTexto: {
        width: '100%',
        boxSizing: 'border-box',
        padding: '10px',
        borderRadius: '8px',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--cliente-chip)',
        color: 'var(--text-primary)',
        fontFamily: 'Inter, sans-serif',
        fontSize: '16px',
        resize: 'none',
    },
    calEnviar: {
        width: '100%',
        padding: '10px',
        borderRadius: '8px',
        border: 'none',
        background: 'var(--cliente-brand)',
        color: 'white',
        fontWeight: '600',
        cursor: 'pointer',
    },
    calAhoraNo: {
        background: 'none',
        border: 'none',
        color: 'var(--text-muted)',
        fontSize: '12px',
        cursor: 'pointer',
    },
    calGracias: { fontSize: '13px', color: 'var(--text-muted)', margin: 0 },
        llamadoFab: {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 18px',
        borderRadius: '28px',
        border: 'none',
        background: 'var(--cliente-brand)',
        color: 'white',
        fontSize: '14px',
        fontWeight: '600',
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
        zIndex: 40,
    },
    llamadoAviso: {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 18px',
        borderRadius: '28px',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--cliente-card)',
        color: 'var(--text-primary)',
        fontSize: '14px',
        fontWeight: '600',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
        zIndex: 40,
    },
    sheetFondo: {
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 60,
    },
    sheet: {
        width: '100%',
        maxWidth: '600px',
        boxSizing: 'border-box',
        backgroundColor: 'var(--cliente-card)',
        borderTopLeftRadius: '18px',
        borderTopRightRadius: '18px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    sheetHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '4px',
    },
    sheetTitulo: {
        fontSize: '16px',
        fontWeight: '700',
        color: 'var(--text-primary)',
        margin: 0,
    },
    sheetCerrar: {
        background: 'none',
        border: 'none',
        color: 'var(--text-muted)',
        cursor: 'pointer',
        padding: '4px',
    },
    sheetOpcion: {
        padding: '14px',
        borderRadius: '10px',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--cliente-chip)',
        color: 'var(--text-primary)',
        fontSize: '15px',
        fontFamily: 'Inter, sans-serif',
        textAlign: 'left',
        cursor: 'pointer',
    },
    pollingInfo: { display: 'flex', alignItems: 'center', gap: '6px' },
    pollingTxt: { fontSize: '11px', color: 'var(--text-disabled)' },
};