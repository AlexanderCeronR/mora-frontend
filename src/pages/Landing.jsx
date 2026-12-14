import { useNavigate } from 'react-router-dom';
import {
    Table2, ShoppingBag, CreditCard,
    BarChart2, Shield, QrCode,
    ArrowRight, Check, Sparkles,
    BellRing, Star, Flame, Palette, ChefHat, Clock
} from 'lucide-react';
import ThemeSwitch from '../components/ui/ThemeSwitch';

const features = [
    {
        icon: QrCode,
        titulo: 'Pedidos por QR',
        desc: 'El cliente escanea el código de su mesa, ve el menú con fotos, pide y sigue el estado de su pedido sin descargar nada.',
    },
    {
        icon: BellRing,
        titulo: 'Llamar al mesero',
        desc: 'Desde su panel, el cliente pide ayuda en cualquier momento. El mesero recibe una alerta con sonido en cualquier pantalla.',
    },
    {
        icon: ShoppingBag,
        titulo: 'Pedidos Inteligentes',
        desc: 'Asignación automática de meseros, reasignación manual y seguimiento de estados hasta la entrega.',
    },
    {
        icon: ChefHat,
        titulo: 'Cocina en tiempo real',
        desc: 'Cola de preparación para cocina, con aviso al mesero apenas el pedido está listo.',
    },
    {
        icon: Table2,
        titulo: 'Mesas que se liberan solas',
        desc: 'Control del estado de cada mesa. Al registrar el pago, la mesa vuelve a quedar libre automáticamente.',
    },
    {
        icon: CreditCard,
        titulo: 'Caja y Facturas',
        desc: 'Pagos en efectivo, tarjeta o transferencia, con historial y factura en PDF.',
    },
    {
        icon: Star,
        titulo: 'Calificación y PQRS',
        desc: 'El cliente califica su experiencia de forma opcional. Las notas bajas abren una gestión que el equipo resuelve.',
    },
    {
        icon: BarChart2,
        titulo: 'KPIs de ventas y servicio',
        desc: 'Gráficas de ventas y de satisfacción, con mapa de calor por día, franja horaria y mesero.',
    },
    {
        icon: Palette,
        titulo: 'Modo claro y oscuro',
        desc: 'Interfaz adaptable a celular, tableta y computador, con tema claro u oscuro a tu gusto.',
    },
    {
        icon: Shield,
        titulo: 'Roles y Seguridad',
        desc: 'Acceso por roles con autenticación JWT y sesiones con expiración.',
    },
];

const roles = [
    {
        rol: 'ADMIN',
        permisos: [
            'Gestión completa del sistema',
            'Crear y administrar usuarios',
            'KPIs de ventas y calificaciones',
            'Configurar mesas y menú',
        ],
    },
    {
        rol: 'SUPERVISOR',
        permisos: [
            'Asignar y reasignar pedidos',
            'Recibir llamados de clientes',
            'Gestionar calificaciones y PQRS',
            'Supervisar la cocina',
        ],
    },
    {
        rol: 'MESERO',
        permisos: [
            'Gestionar sus pedidos asignados',
            'Recibir alertas cuando lo llaman',
            'Avanzar estados de pedidos',
            'Consultar el menú',
        ],
    },
    {
        rol: 'COCINA',
        permisos: [
            'Ver la cola de preparación',
            'Iniciar la preparación',
            'Marcar pedidos como listos',
            'Notificar al mesero',
        ],
    },
    {
        rol: 'CAJERO',
        permisos: [
            'Ver pedidos entregados',
            'Registrar pagos',
            'Descargar facturas',
            'Consultar KPIs de ventas',
        ],
    },
];

const flujo = [
    { num: '01', titulo: 'Mesa', desc: 'El cliente escanea el QR' },
    { num: '02', titulo: 'Pedido', desc: 'Elige y confirma sus productos' },
    { num: '03', titulo: 'Asignación', desc: 'Se asigna un mesero' },
    { num: '04', titulo: 'Cocina', desc: 'Se prepara y se avisa al mesero' },
    { num: '05', titulo: 'Cobro', desc: 'Se registra el pago y la mesa se libera' },
    { num: '06', titulo: 'Opinión', desc: 'El cliente califica su experiencia' },
];

const datos = [
    { num: '5', label: 'Roles de usuario' },
    { num: '5', label: 'Estados de pedido' },
    { num: '3', label: 'Métodos de pago' },
    { num: '2', label: 'Temas visuales' },
];

const proximamente = [
    'KPIs personalizados con IA',
    'Facturación electrónica',
    'Bot de WhatsApp',
];

// Intensidades del mapa de calor de ejemplo (7 días × 4 franjas)
const calor = [
    18, 30, 22, 26, 34, 62, 48,
    52, 70, 58, 64, 76, 92, 84,
    28, 40, 34, 38, 50, 74, 66,
    44, 58, 50, 56, 82, 100, 90,
];

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div style={styles.page}>

            {/* Navbar */}
            <nav className="land-nav" style={styles.nav}>
                <div style={styles.navLogo}>
                    <div style={styles.navLogoIcon}>M</div>
                    <span style={styles.navLogoText}>MORA</span>
                </div>
                <div style={styles.navRight}>
                    <span className="land-sub" style={styles.navSub}>
                        Manager Of Restaurant Administration
                    </span>
                    <ThemeSwitch />
                    <button
                        onClick={() => navigate('/login')}
                        style={styles.navBtn}>
                        Iniciar sesión
                        <ArrowRight size={14} />
                    </button>
                </div>
            </nav>

            {/* Hero */}
            <section className="land-hero" style={styles.hero}>
                <div style={styles.heroBadge}>
                    <Sparkles size={13} />
                    Gestión integral para restaurantes
                </div>

                <h1 style={styles.heroTitle}>
                    Gestiona tu restaurante
                    <span style={styles.heroTitleGradient}>
                        {' '}con inteligencia
                    </span>
                </h1>

                <p style={styles.heroDesc}>
                    MORA centraliza mesas, pedidos, cocina, caja y analítica
                    en una plataforma moderna. Tus clientes piden por QR,
                    llaman al mesero cuando lo necesitan y califican su
                    experiencia, todo desde su celular.
                </p>

                <div style={styles.heroBtns}>
                    <button
                        onClick={() => navigate('/login')}
                        style={styles.heroBtnPrimary}>
                        Comenzar ahora
                        <ArrowRight size={16} />
                    </button>
                    <button
                        onClick={() => document.getElementById('features')
                            ?.scrollIntoView({ behavior: 'smooth' })}
                        style={styles.heroBtnGhost}>
                        Ver características
                    </button>
                </div>

                <div className="land-contadores" style={styles.contadores}>
                    {datos.map((c, i) => (
                        <div key={i} style={styles.contador}>
                            <span style={styles.contadorNum}>{c.num}</span>
                            <span style={styles.contadorLabel}>{c.label}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section
                id="features"
                className="land-section"
                style={styles.section}>
                <div style={styles.sectionHeader}>
                    <h2 style={styles.sectionTitle}>
                        Todo lo que necesita tu restaurante
                    </h2>
                    <p style={styles.sectionDesc}>
                        Una plataforma completa para gestionar cada aspecto
                        de la operación diaria.
                    </p>
                </div>

                <div style={styles.featuresGrid}>
                    {features.map((f, i) => {
                        const Icon = f.icon;
                        return (
                            <div key={i} style={styles.featureCard}>
                                <div style={styles.featureIcon}>
                                    <Icon size={20} color="var(--color-primary-light)" />
                                </div>
                                <h3 style={styles.featureTitulo}>
                                    {f.titulo}
                                </h3>
                                <p style={styles.featureDesc}>{f.desc}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Flujo */}
            <section className="land-section" style={styles.flujoSection}>
                <h2 style={styles.sectionTitle}>¿Cómo funciona MORA?</h2>
                <div className="land-flujo" style={styles.flujoGrid}>
                    {flujo.map((paso, i) => (
                        <div key={i} style={styles.flujoItem}>
                            <div style={styles.flujoPaso}>
                                <span style={styles.flujoNum}>{paso.num}</span>
                                <h4 style={styles.flujoTitulo}>{paso.titulo}</h4>
                                <p style={styles.flujoDesc}>{paso.desc}</p>
                            </div>
                            {i < flujo.length - 1 && (
                                <ArrowRight
                                    size={20}
                                    color="var(--color-primary)"
                                    style={styles.flujoArrow} />
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* Así se ve en acción */}
            <section className="land-section" style={styles.section}>
                <div style={styles.sectionHeader}>
                    <h2 style={styles.sectionTitle}>Así se ve en acción</h2>
                    <p style={styles.sectionDesc}>
                        Atención más cercana para el cliente y más control
                        para tu equipo.
                    </p>
                </div>

                <div style={styles.showGrid}>

                    {/* Llamar al mesero */}
                    <div style={styles.showCard}>
                        <div style={styles.mock}>
                            <div style={styles.mockLlamarBtn}>
                                <BellRing size={16} />
                                Llamar al mesero
                            </div>
                            <div style={styles.mockAlerta}>
                                <div style={styles.mockAlertaIcono}>
                                    <BellRing size={16} color="#000" />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={styles.mockAlertaTitulo}>
                                        Mesa 4 te llama
                                    </p>
                                    <p style={styles.mockAlertaDetalle}>
                                        Pide la cuenta · Ahora
                                    </p>
                                </div>
                                <span style={styles.mockAlertaBtn}>
                                    Atendido
                                </span>
                            </div>
                        </div>
                        <h3 style={styles.showTitulo}>Llamar al mesero</h3>
                        <p style={styles.showDesc}>
                            Una vez hecho el pedido, el cliente pide ayuda
                            cuando quiera: asistencia, la cuenta, agua o
                            servilletas. El mesero recibe una alerta con un
                            sonido suave en cualquier pantalla, y puede
                            silenciarlo.
                        </p>
                    </div>

                    {/* Calificación */}
                    <div style={styles.showCard}>
                        <div style={styles.mock}>
                            <div style={styles.mockEstrellas}>
                                {[1, 2, 3, 4, 5].map(n => (
                                    <Star
                                        key={n}
                                        size={28}
                                        fill={n <= 4
                                            ? 'var(--color-warning)'
                                            : 'none'}
                                        color={n <= 4
                                            ? 'var(--color-warning)'
                                            : 'var(--text-muted)'} />
                                ))}
                            </div>
                            <div style={styles.mockPasos}>
                                <span style={styles.mockPaso}>Pendiente</span>
                                <ArrowRight size={12} color="var(--text-muted)" />
                                <span style={styles.mockPaso}>En gestión</span>
                                <ArrowRight size={12} color="var(--text-muted)" />
                                <span style={styles.mockPasoOk}>Resuelta</span>
                            </div>
                        </div>
                        <h3 style={styles.showTitulo}>Calificación y PQRS</h3>
                        <p style={styles.showDesc}>
                            Al pagar, el cliente puede calificar su
                            experiencia sin sentirse presionado. Las
                            calificaciones bajas abren una gestión con notas
                            internas hasta quedar resueltas.
                        </p>
                    </div>

                    {/* KPIs */}
                    <div style={styles.showCard}>
                        <div style={styles.mock}>
                            <div style={styles.mockCalor}>
                                {calor.map((v, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            ...styles.mockCelda,
                                            backgroundColor:
                                                `color-mix(in srgb, var(--color-primary) ${v}%, transparent)`,
                                        }} />
                                ))}
                            </div>
                            <p style={styles.mockLeyenda}>
                                <Flame size={12} />
                                Satisfacción por día y franja horaria
                            </p>
                        </div>
                        <h3 style={styles.showTitulo}>KPIs con mapa de calor</h3>
                        <p style={styles.showDesc}>
                            Ventas y satisfacción en un mismo lugar. El mapa
                            de calor muestra cuándo y con qué mesero el
                            servicio brilla o necesita atención.
                        </p>
                    </div>
                </div>
            </section>

            {/* Roles */}
            <section className="land-section" style={styles.rolesSection}>
                <div style={styles.sectionHeader}>
                    <h2 style={styles.sectionTitle}>Roles del sistema</h2>
                    <p style={styles.sectionDesc}>
                        Cada usuario tiene acceso solo a lo que necesita.
                    </p>
                </div>
                <div style={styles.rolesGrid}>
                    {roles.map((r, i) => (
                        <div key={i} style={styles.rolCard}>
                            <div style={styles.rolBadge}>{r.rol}</div>
                            <div style={styles.rolPermisos}>
                                {r.permisos.map((p, j) => (
                                    <div key={j} style={styles.rolPermiso}>
                                        <Check
                                            size={14}
                                            color="var(--color-primary-light)" />
                                        <span style={styles.rolPermisoTxt}>
                                            {p}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Próximamente */}
            <section className="land-section" style={styles.proxSection}>
                <h2 style={styles.sectionTitle}>Próximamente</h2>
                <p style={styles.sectionDesc}>
                    MORA sigue creciendo. Esto es lo que viene.
                </p>
                <div style={styles.proxLista}>
                    {proximamente.map((p, i) => (
                        <span key={i} style={styles.proxChip}>
                            <Clock size={14} />
                            {p}
                        </span>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="land-section" style={styles.cta}>
                <div style={styles.ctaContent}>
                    <h2 style={styles.ctaTitle}>
                        ¿Listo para modernizar tu restaurante?
                    </h2>
                    <p style={styles.ctaDesc}>
                        Empieza hoy y transforma la gestión de tu negocio.
                    </p>
                    <button
                        onClick={() => navigate('/login')}
                        style={styles.ctaBtn}>
                        Acceder a MORA
                        <ArrowRight size={16} />
                    </button>
                </div>
                <div style={styles.ctaDecor1} />
                <div style={styles.ctaDecor2} />
            </section>

            {/* Footer */}
            <footer style={styles.footer}>
                <div style={styles.footerLogo}>
                    <div style={styles.footerLogoIcon}>M</div>
                    <span style={styles.footerLogoText}>MORA</span>
                </div>
                <p style={styles.footerDesc}>
                    Manager Of Restaurant Administration
                </p>
                <p style={styles.footerCopy}>
                    © 2026 — Desarrollado con Spring Boot + React
                </p>
            </footer>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        backgroundColor: 'var(--bg-base)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-sans)',
    },
    nav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 60px',
        borderBottom: '1px solid var(--border-subtle)',
        position: 'sticky',
        top: 0,
        backgroundColor: 'var(--nav-bg)',
        backdropFilter: 'blur(12px)',
        zIndex: 100,
    },
    navLogo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    navLogoIcon: {
        width: '32px',
        height: '32px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--gradient-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 'var(--font-bold)',
        fontSize: '16px',
    },
    navLogoText: {
        color: 'var(--text-primary)',
        fontWeight: 'var(--font-bold)',
        fontSize: 'var(--text-lg)',
        letterSpacing: '2px',
    },
    navRight: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
    },
    navSub: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-sm)',
    },
    navBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '9px 20px',
        borderRadius: 'var(--radius-md)',
        border: 'none',
        background: 'var(--gradient-primary)',
        color: 'white',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-semibold)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-glow)',
        whiteSpace: 'nowrap',
    },
    hero: {
        textAlign: 'center',
        padding: '100px 60px 80px',
        maxWidth: '800px',
        margin: '0 auto',
    },
    heroBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 16px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--color-primary-10)',
        border: '1px solid var(--border-subtle)',
        color: 'var(--color-primary-light)',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-medium)',
        marginBottom: '28px',
    },
    heroTitle: {
        fontSize: 'clamp(32px, 7vw, 52px)',
        fontWeight: 'var(--font-bold)',
        lineHeight: 1.1,
        margin: '0 0 20px 0',
        color: 'var(--text-primary)',
    },
    heroTitleGradient: {
        background: 'var(--gradient-full)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    heroDesc: {
        fontSize: 'var(--text-lg)',
        color: 'var(--text-secondary)',
        lineHeight: 1.7,
        marginBottom: '40px',
    },
    heroBtns: {
        display: 'flex',
        gap: '16px',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginBottom: '64px',
    },
    heroBtnPrimary: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '14px 32px',
        borderRadius: 'var(--radius-md)',
        border: 'none',
        background: 'var(--gradient-primary)',
        color: 'white',
        fontSize: 'var(--text-base)',
        fontWeight: 'var(--font-semibold)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-glow)',
    },
    heroBtnGhost: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '14px 32px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-default)',
        backgroundColor: 'transparent',
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-base)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
    },
    contadores: {
        display: 'flex',
        justifyContent: 'center',
        gap: '60px',
        padding: '32px 48px',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-subtle)',
        flexWrap: 'wrap',
    },
    contador: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
    },
    contadorNum: {
        fontSize: 'var(--text-3xl)',
        fontWeight: 'var(--font-bold)',
        background: 'var(--gradient-accent)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    contadorLabel: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)',
    },
    section: {
        padding: '80px 60px',
        maxWidth: '1100px',
        margin: '0 auto',
    },
    sectionHeader: {
        textAlign: 'center',
        marginBottom: '48px',
    },
    sectionTitle: {
        fontSize: 'var(--text-3xl)',
        fontWeight: 'var(--font-bold)',
        color: 'var(--text-primary)',
        margin: '0 0 12px 0',
    },
    sectionDesc: {
        fontSize: 'var(--text-base)',
        color: 'var(--text-secondary)',
        maxWidth: '520px',
        margin: '0 auto',
        lineHeight: 1.6,
    },
    featuresGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
        gap: '20px',
    },
    featureCard: {
        padding: '28px',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        transition: 'all var(--transition-base)',
    },
    featureIcon: {
        width: '44px',
        height: '44px',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--color-primary-10)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    featureTitulo: {
        fontSize: 'var(--text-base)',
        fontWeight: 'var(--font-semibold)',
        color: 'var(--text-primary)',
        margin: 0,
    },
    featureDesc: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-secondary)',
        lineHeight: 1.6,
        margin: 0,
    },
    flujoSection: {
        padding: '80px 60px',
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
        textAlign: 'center',
    },
    flujoGrid: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        maxWidth: '1000px',
        margin: '48px auto 0',
    },
    flujoItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    flujoPaso: {
        padding: '20px',
        backgroundColor: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-default)',
        width: '140px',
        textAlign: 'center',
    },
    flujoNum: {
        display: 'block',
        fontSize: 'var(--text-2xl)',
        fontWeight: 'var(--font-bold)',
        background: 'var(--gradient-primary)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        marginBottom: '8px',
    },
    flujoTitulo: {
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-semibold)',
        color: 'var(--text-primary)',
        margin: '0 0 4px 0',
    },
    flujoDesc: {
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
        margin: 0,
        lineHeight: 1.4,
    },
    flujoArrow: {
        flexShrink: 0,
        opacity: 0.5,
    },

    /* Así se ve en acción */
    showGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '20px',
    },
    showCard: {
        padding: '20px',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },
    mock: {
        minHeight: '170px',
        padding: '18px',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-default)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '14px',
        overflow: 'hidden',
    },
    showTitulo: {
        fontSize: 'var(--text-base)',
        fontWeight: 'var(--font-semibold)',
        color: 'var(--text-primary)',
        margin: '4px 0 0 0',
    },
    showDesc: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-secondary)',
        lineHeight: 1.6,
        margin: 0,
    },
    mockLlamarBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 18px',
        borderRadius: '24px',
        background: 'var(--gradient-primary)',
        color: 'white',
        fontSize: '13px',
        fontWeight: 600,
    },
    mockAlerta: {
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: '12px',
        border: '1px solid var(--color-warning)',
        backgroundColor: 'var(--bg-surface)',
    },
    mockAlertaIcono: {
        width: '30px',
        height: '30px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-warning)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    mockAlertaTitulo: {
        margin: 0,
        fontSize: '13px',
        fontWeight: 600,
        color: 'var(--text-primary)',
    },
    mockAlertaDetalle: {
        margin: '2px 0 0 0',
        fontSize: '11px',
        color: 'var(--text-muted)',
    },
    mockAlertaBtn: {
        padding: '5px 10px',
        borderRadius: '8px',
        backgroundColor: 'var(--color-warning)',
        color: '#000',
        fontSize: '11px',
        fontWeight: 600,
        flexShrink: 0,
    },
    mockEstrellas: {
        display: 'flex',
        gap: '4px',
    },
    mockPasos: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    mockPaso: {
        padding: '4px 10px',
        borderRadius: '999px',
        border: '1px solid var(--border-default)',
        color: 'var(--text-secondary)',
        fontSize: '11px',
    },
    mockPasoOk: {
        padding: '4px 10px',
        borderRadius: '999px',
        background: 'var(--gradient-primary)',
        color: 'white',
        fontSize: '11px',
        fontWeight: 600,
    },
    mockCalor: {
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '4px',
    },
    mockCelda: {
        height: '22px',
        borderRadius: '4px',
    },
    mockLeyenda: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        margin: 0,
        fontSize: '11px',
        color: 'var(--text-muted)',
    },

    rolesSection: {
        padding: '80px 60px',
        maxWidth: '1100px',
        margin: '0 auto',
    },
    rolesGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
        gap: '20px',
    },
    rolCard: {
        padding: '28px',
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)',
        borderTop: '3px solid var(--color-primary)',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    rolBadge: {
        display: 'inline-flex',
        padding: '6px 16px',
        borderRadius: 'var(--radius-full)',
        background: 'var(--gradient-primary)',
        color: 'white',
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-bold)',
        letterSpacing: '1px',
        alignSelf: 'flex-start',
    },
    rolPermisos: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    rolPermiso: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    rolPermisoTxt: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-secondary)',
    },

    /* Próximamente */
    proxSection: {
        padding: '20px 60px 80px',
        maxWidth: '800px',
        margin: '0 auto',
        textAlign: 'center',
    },
    proxLista: {
        display: 'flex',
        justifyContent: 'center',
        gap: '12px',
        flexWrap: 'wrap',
        marginTop: '28px',
    },
    proxChip: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 18px',
        borderRadius: 'var(--radius-full)',
        border: '1px dashed var(--border-strong)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-secondary)',
        fontSize: 'var(--text-sm)',
    },

    cta: {
        position: 'relative',
        textAlign: 'center',
        padding: '80px 60px',
        background: 'var(--gradient-full)',
        overflow: 'hidden',
    },
    ctaContent: {
        position: 'relative',
        zIndex: 2,
    },
    ctaTitle: {
        fontSize: 'var(--text-3xl)',
        fontWeight: 'var(--font-bold)',
        color: 'white',
        margin: '0 0 12px 0',
    },
    ctaDesc: {
        fontSize: 'var(--text-base)',
        color: 'rgba(255,255,255,0.75)',
        marginBottom: '32px',
    },
    ctaBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '14px 32px',
        borderRadius: 'var(--radius-md)',
        border: 'none',
        backgroundColor: 'var(--cta-bg)',
        color: 'var(--cta-text)',
        fontSize: 'var(--text-base)',
        fontWeight: 'var(--font-bold)',
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-lg)',
    },
    ctaDecor1: {
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        backgroundColor: 'rgba(255,255,255,0.06)',
        top: '-80px',
        right: '-60px',
    },
    ctaDecor2: {
        position: 'absolute',
        width: '200px',
        height: '200px',
        borderRadius: '50%',
        backgroundColor: 'rgba(255,255,255,0.06)',
        bottom: '-60px',
        left: '-40px',
    },
    footer: {
        padding: '40px 24px',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        textAlign: 'center',
    },
    footerLogo: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    footerLogoIcon: {
        width: '28px',
        height: '28px',
        borderRadius: 'var(--radius-sm)',
        background: 'var(--gradient-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 'var(--font-bold)',
        fontSize: '14px',
    },
    footerLogoText: {
        color: 'var(--text-primary)',
        fontWeight: 'var(--font-bold)',
        letterSpacing: '2px',
        fontSize: 'var(--text-base)',
    },
    footerDesc: {
        color: 'var(--text-muted)',
        fontSize: 'var(--text-sm)',
        margin: 0,
    },
    footerCopy: {
        color: 'var(--text-disabled)',
        fontSize: 'var(--text-xs)',
        margin: 0,
    },
};