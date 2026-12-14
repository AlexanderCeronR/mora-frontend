import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Table2, ShoppingBag, CreditCard,
    BarChart2, Shield, QrCode,
    ArrowRight, Check, Sparkles,
    BellRing, Star, Flame, Palette, ChefHat, Clock,
    UserCog, ClipboardCheck, ConciergeBell, Wallet,
} from 'lucide-react';
import ThemeSwitch from '../components/ui/ThemeSwitch';
import './Landing.css';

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
        icon: UserCog,
        permisos: [
            'Gestión completa del sistema',
            'Crear y administrar usuarios',
            'KPIs de ventas y calificaciones',
            'Configurar mesas y menú',
        ],
    },
    {
        rol: 'SUPERVISOR',
        icon: ClipboardCheck,
        permisos: [
            'Asignar y reasignar pedidos',
            'Recibir llamados de clientes',
            'Gestionar calificaciones y PQRS',
            'Supervisar la cocina',
        ],
    },
    {
        rol: 'MESERO',
        icon: ConciergeBell,
        permisos: [
            'Gestionar sus pedidos asignados',
            'Recibir alertas cuando lo llaman',
            'Avanzar estados de pedidos',
            'Consultar el menú',
        ],
    },
    {
        rol: 'COCINA',
        icon: ChefHat,
        permisos: [
            'Ver la cola de preparación',
            'Iniciar la preparación',
            'Marcar pedidos como listos',
            'Notificar al mesero',
        ],
    },
    {
        rol: 'CAJERO',
        icon: Wallet,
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

// Retraso escalonado para la aparición al hacer scroll (tope de 400 ms)
const retraso = (i, paso = 60) => ({ '--ld-delay': `${Math.min(i * paso, 400)}ms` });

// Hace aparecer suavemente los elementos marcados con data-reveal
function useReveal() {
    const ref = useRef(null);

    useEffect(() => {
        const root = ref.current;
        if (!root) return undefined;
        const items = root.querySelectorAll('[data-reveal]');
        const sinMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if (sinMovimiento || !('IntersectionObserver' in window)) {
            items.forEach(el => el.classList.add('is-in'));
            return undefined;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        items.forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return ref;
}

export default function Landing() {
    const navigate = useNavigate();
    const pageRef = useReveal();

    return (
        <div className="ld" ref={pageRef}>

            {/* Navbar */}
            <nav className="ld-nav">
                <div className="ld-nav-inner">
                    <div className="ld-logo">
                        <div className="ld-logo-icon" aria-hidden="true">M</div>
                        <span className="ld-logo-text">MORA</span>
                    </div>
                    <div className="ld-nav-right">
                        <span className="ld-nav-sub">
                            Manager Of Restaurant Administration
                        </span>
                        <ThemeSwitch />
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="ld-btn ld-btn-primary ld-btn-sm">
                            Iniciar sesión
                            <ArrowRight size={14} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <header className="ld-hero">
                <div className="ld-hero-bg" aria-hidden="true">
                    <div className="ld-hero-grid" />
                    <div className="ld-orb ld-orb-a" />
                    <div className="ld-orb ld-orb-b" />
                </div>

                <div className="ld-hero-inner">
                    <div className="ld-badge ld-enter" style={retraso(0)}>
                        <Sparkles size={13} aria-hidden="true" />
                        Gestión integral para restaurantes
                    </div>

                    <h1 className="ld-hero-title ld-enter" style={retraso(1, 80)}>
                        Gestiona tu restaurante
                        <span className="ld-gradient-text">
                            {' '}con inteligencia
                        </span>
                    </h1>

                    <p className="ld-hero-desc ld-enter" style={retraso(2, 80)}>
                        MORA centraliza mesas, pedidos, cocina, caja y analítica
                        en una plataforma moderna. Tus clientes piden por QR,
                        llaman al mesero cuando lo necesitan y califican su
                        experiencia, todo desde su celular.
                    </p>

                    <div className="ld-hero-btns ld-enter" style={retraso(3, 80)}>
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="ld-btn ld-btn-primary ld-btn-lg">
                            Comenzar ahora
                            <ArrowRight size={16} aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={() => document.getElementById('features')
                                ?.scrollIntoView({ behavior: 'smooth' })}
                            className="ld-btn ld-btn-ghost ld-btn-lg">
                            Ver características
                        </button>
                    </div>

                    <div className="ld-stats ld-enter" style={retraso(4, 80)}>
                        {datos.map((c, i) => (
                            <div key={i} className="ld-stat">
                                <span className="ld-stat-num">{c.num}</span>
                                <span className="ld-stat-label">{c.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            <main>
                {/* Features */}
                <section id="features" className="ld-section">
                    <div className="ld-section-header" data-reveal>
                        <span className="ld-kicker" aria-hidden="true" />
                        <h2 className="ld-section-title">
                            Todo lo que necesita tu restaurante
                        </h2>
                        <p className="ld-section-desc">
                            Una plataforma completa para gestionar cada aspecto
                            de la operación diaria.
                        </p>
                    </div>

                    <div className="ld-features">
                        {features.map((f, i) => {
                            const Icon = f.icon;
                            const destacada = i < 2;
                            return (
                                <div
                                    key={i}
                                    data-reveal
                                    style={retraso(i % 4)}
                                    className={destacada ? 'ld-feature-wrap is-featured' : 'ld-feature-wrap'}>
                                    <article className="ld-card ld-feature">
                                        <div className="ld-feature-icon">
                                            <Icon size={destacada ? 22 : 20} aria-hidden="true" />
                                        </div>
                                        <h3 className="ld-feature-title">{f.titulo}</h3>
                                        <p className="ld-feature-desc">{f.desc}</p>
                                    </article>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Flujo */}
                <section className="ld-flow-section">
                    <div className="ld-flow-glow" aria-hidden="true" />
                    <div className="ld-flow-inner">
                        <div className="ld-section-header" data-reveal>
                            <span className="ld-kicker" aria-hidden="true" />
                            <h2 className="ld-section-title">¿Cómo funciona MORA?</h2>
                        </div>
                        <ol className="ld-flow">
                            {flujo.map((paso, i) => (
                                <li
                                    key={i}
                                    className="ld-flow-step"
                                    data-reveal
                                    style={retraso(i, 70)}>
                                    <span className="ld-flow-num">{paso.num}</span>
                                    <div className="ld-flow-text">
                                        <h3 className="ld-flow-title">{paso.titulo}</h3>
                                        <p className="ld-flow-desc">{paso.desc}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* Así se ve en acción */}
                <section className="ld-section">
                    <div className="ld-section-header" data-reveal>
                        <span className="ld-kicker" aria-hidden="true" />
                        <h2 className="ld-section-title">Así se ve en acción</h2>
                        <p className="ld-section-desc">
                            Atención más cercana para el cliente y más control
                            para tu equipo.
                        </p>
                    </div>

                    <div className="ld-show">

                        {/* Llamar al mesero */}
                        <div data-reveal style={retraso(0)}>
                            <article className="ld-card ld-show-card">
                                <div className="ld-mock" aria-hidden="true">
                                    <div className="ld-mock-call">
                                        <BellRing size={16} className="ld-ring" />
                                        Llamar al mesero
                                    </div>
                                    <div className="ld-mock-alert">
                                        <div className="ld-mock-alert-icon">
                                            <BellRing size={16} />
                                        </div>
                                        <div className="ld-mock-alert-body">
                                            <p className="ld-mock-alert-title">
                                                Mesa 4 te llama
                                            </p>
                                            <p className="ld-mock-alert-detail">
                                                Pide la cuenta · Ahora
                                            </p>
                                        </div>
                                        <span className="ld-mock-alert-btn">
                                            Atendido
                                        </span>
                                    </div>
                                </div>
                                <h3 className="ld-show-title">Llamar al mesero</h3>
                                <p className="ld-show-desc">
                                    Una vez hecho el pedido, el cliente pide ayuda
                                    cuando quiera: asistencia, la cuenta, agua o
                                    servilletas. El mesero recibe una alerta con un
                                    sonido suave en cualquier pantalla, y puede
                                    silenciarlo.
                                </p>
                            </article>
                        </div>

                        {/* Calificación */}
                        <div data-reveal style={retraso(1)}>
                            <article className="ld-card ld-show-card">
                                <div className="ld-mock" aria-hidden="true">
                                    <div className="ld-mock-stars">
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
                                    <div className="ld-mock-steps">
                                        <span className="ld-mock-step">Pendiente</span>
                                        <ArrowRight size={12} color="var(--text-muted)" />
                                        <span className="ld-mock-step">En gestión</span>
                                        <ArrowRight size={12} color="var(--text-muted)" />
                                        <span className="ld-mock-step is-ok">Resuelta</span>
                                    </div>
                                </div>
                                <h3 className="ld-show-title">Calificación y PQRS</h3>
                                <p className="ld-show-desc">
                                    Al pagar, el cliente puede calificar su
                                    experiencia sin sentirse presionado. Las
                                    calificaciones bajas abren una gestión con notas
                                    internas hasta quedar resueltas.
                                </p>
                            </article>
                        </div>

                        {/* KPIs */}
                        <div data-reveal style={retraso(2)}>
                            <article className="ld-card ld-show-card">
                                <div className="ld-mock" aria-hidden="true">
                                    <div className="ld-mock-heat">
                                        {calor.map((v, i) => (
                                            <div
                                                key={i}
                                                className="ld-mock-cell"
                                                style={{
                                                    backgroundColor:
                                                        `color-mix(in srgb, var(--color-primary-light) ${v}%, transparent)`,
                                                }} />
                                        ))}
                                    </div>
                                    <p className="ld-mock-legend">
                                        <Flame size={12} />
                                        Satisfacción por día y franja horaria
                                    </p>
                                </div>
                                <h3 className="ld-show-title">KPIs con mapa de calor</h3>
                                <p className="ld-show-desc">
                                    Ventas y satisfacción en un mismo lugar. El mapa
                                    de calor muestra cuándo y con qué mesero el
                                    servicio brilla o necesita atención.
                                </p>
                            </article>
                        </div>
                    </div>
                </section>

                {/* Roles */}
                <section className="ld-section">
                    <div className="ld-section-header" data-reveal>
                        <span className="ld-kicker" aria-hidden="true" />
                        <h2 className="ld-section-title">Roles del sistema</h2>
                        <p className="ld-section-desc">
                            Cada usuario tiene acceso solo a lo que necesita.
                        </p>
                    </div>
                    <div className="ld-roles">
                        {roles.map((r, i) => {
                            const Icon = r.icon;
                            return (
                                <div key={i} data-reveal style={retraso(i)}>
                                    <article className="ld-card ld-role">
                                        <div className="ld-role-head">
                                            <div className="ld-role-icon">
                                                <Icon size={18} aria-hidden="true" />
                                            </div>
                                            <span className="ld-role-badge">{r.rol}</span>
                                        </div>
                                        <ul className="ld-role-list">
                                            {r.permisos.map((p, j) => (
                                                <li key={j} className="ld-role-item">
                                                    <span className="ld-role-check" aria-hidden="true">
                                                        <Check size={12} strokeWidth={3} />
                                                    </span>
                                                    <span>{p}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </article>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Próximamente */}
                <section className="ld-section ld-soon" data-reveal>
                    <h2 className="ld-section-title">Próximamente</h2>
                    <p className="ld-section-desc">
                        MORA sigue creciendo. Esto es lo que viene.
                    </p>
                    <ul className="ld-soon-list">
                        {proximamente.map((p, i) => (
                            <li key={i} className="ld-soon-chip">
                                <Clock size={14} aria-hidden="true" />
                                {p}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* CTA */}
                <section className="ld-cta-wrap">
                    <div className="ld-cta" data-reveal>
                        <div className="ld-cta-pattern" aria-hidden="true" />
                        <div className="ld-cta-orb ld-cta-orb-1" aria-hidden="true" />
                        <div className="ld-cta-orb ld-cta-orb-2" aria-hidden="true" />
                        <div className="ld-cta-content">
                            <h2 className="ld-cta-title">
                                ¿Listo para modernizar tu restaurante?
                            </h2>
                            <p className="ld-cta-desc">
                                Empieza hoy y transforma la gestión de tu negocio.
                            </p>
                            <button
                                type="button"
                                onClick={() => navigate('/login')}
                                className="ld-btn ld-btn-cta ld-btn-lg">
                                Acceder a MORA
                                <ArrowRight size={16} aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="ld-footer">
                <div className="ld-logo">
                    <div className="ld-logo-icon ld-logo-icon-sm" aria-hidden="true">M</div>
                    <span className="ld-logo-text ld-logo-text-sm">MORA</span>
                </div>
                <p className="ld-footer-desc">
                    Manager Of Restaurant Administration
                </p>
                <p className="ld-footer-copy">
                    © 2026 — Desarrollado con Spring Boot + React
                </p>
            </footer>
        </div>
    );
}
