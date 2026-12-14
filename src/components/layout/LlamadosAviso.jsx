import { useState, useEffect, useRef } from 'react';
import { BellRing, Volume2, VolumeX } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { showToast } from '../ui/Toast';

const MOTIVO_LABEL = {
    ASISTENCIA: 'Necesita ayuda',
    CUENTA: 'Pide la cuenta',
    AGUA_SERVILLETAS: 'Agua o servilletas',
    OTRO: 'Otra solicitud',
};

const MAX_VISIBLES = 3;
const SONIDO_KEY = 'mora_sonido_llamados';
const REPETIR_MS = 30000; // recordatorio mientras haya pendientes (0 = sin repetir)
const VOLUMEN = 0.12;     // suave; sube hasta 0.3 si lo quieres más fuerte

let audioCtx = null;
const obtenerCtx = () => {
    try {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
    } catch {
        return null;
    }
};

const tono = (ctx, freq, inicio, dur) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, inicio);
    gain.gain.exponentialRampToValueAtTime(VOLUMEN, inicio + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(inicio);
    osc.stop(inicio + dur + 0.05);
};

// Dos notas descendentes: "din-don"
const campana = () => {
    const ctx = obtenerCtx();
    if (ctx) {
        const t = ctx.currentTime;
        tono(ctx, 880, t, 0.35);
        tono(ctx, 660, t + 0.22, 0.5);
    }
    try { navigator.vibrate?.([150, 80, 150]); } catch {
        // sin vibración
    }
};

const leerSonido = () => {
    try { return localStorage.getItem(SONIDO_KEY) !== '0'; }
    catch { return true; }
};

const tiempoRelativo = (fecha) => {
    const mins = Math.floor((Date.now() - new Date(fecha).getTime()) / 60000);
    if (mins < 1) return 'Ahora';
    if (mins < 60) return `Hace ${mins}m`;
    return `Hace ${Math.floor(mins / 60)}h`;
};

export default function LlamadosAviso() {
    const [llamados, setLlamados] = useState([]);
    const [sonido, setSonido] = useState(leerSonido);
    const vistos = useRef(new Set());
    const sonidoRef = useRef(sonido);

    const usuario = (() => {
        try { return JSON.parse(localStorage.getItem('usuario') || '{}'); }
        catch { return {}; }
    })();
    const rol = usuario?.rol;
    const habilitado = ['ADMIN', 'SUPERVISOR', 'MESERO'].includes(rol);

    useEffect(() => { sonidoRef.current = sonido; }, [sonido]);

    // Los navegadores exigen un toque del usuario antes de permitir audio
    useEffect(() => {
        const desbloquear = () => obtenerCtx();
        window.addEventListener('pointerdown', desbloquear, { once: true });
        return () => window.removeEventListener('pointerdown', desbloquear);
    }, []);

    useEffect(() => {
        if (!habilitado) return;

        const revisar = async () => {
            try {
                const res = await axiosClient.get('/llamados/pendientes');
                const veTodos = ['ADMIN', 'SUPERVISOR'].includes(rol);
                const mios = res.data.filter(
                    l => veTodos || l.meseroId === usuario?.id
                );

                let hayNuevo = false;
                mios.forEach(l => {
                    if (vistos.current.has(l.id)) return;
                    vistos.current.add(l.id);
                    hayNuevo = true;
                });
                if (hayNuevo && sonidoRef.current) campana();

                setLlamados(mios);
            } catch {
                // silencioso
            }
        };

        revisar();
        const interval = setInterval(revisar, 10000);
        return () => clearInterval(interval);
    }, [habilitado, rol, usuario?.id]);

    // Recordatorio suave mientras haya llamados sin atender
    useEffect(() => {
        if (!REPETIR_MS || !sonido || llamados.length === 0) return;
        const interval = setInterval(campana, REPETIR_MS);
        return () => clearInterval(interval);
    }, [sonido, llamados.length]);

    const alternarSonido = () => {
        const nuevo = !sonido;
        setSonido(nuevo);
        try { localStorage.setItem(SONIDO_KEY, nuevo ? '1' : '0'); } catch {
            // sin almacenamiento
        }
        if (nuevo) campana(); // vista previa al activarlo
    };

    const atender = async (id) => {
        try {
            await axiosClient.patch(`/llamados/${id}/atender`);
            setLlamados(prev => prev.filter(l => l.id !== id));
            showToast('Llamado atendido', 'success');
        } catch {
            showToast('No se pudo marcar como atendido', 'error');
        }
    };

    if (!habilitado) return null;

    const visibles = llamados.slice(0, MAX_VISIBLES);
    const restantes = llamados.length - visibles.length;

    return (
        <>
            <button
                onClick={alternarSonido}
                className="ui-icon-btn"
                aria-label={sonido
                    ? 'Silenciar avisos de llamados'
                    : 'Activar sonido de avisos de llamados'}
                title={sonido ? 'Sonido activado' : 'Sonido silenciado'}
                style={styles.sonidoBtn}>
                {sonido
                    ? <Volume2 size={16} />
                    : <VolumeX size={16} />}
            </button>

            <div style={styles.pila}>

            {visibles.map(l => (
                <div key={l.id} style={styles.card} role="alert">
                    <div style={styles.icono}>
                        <BellRing size={18} color="#000" />
                    </div>
                    <div style={styles.info}>
                        <p style={styles.titulo}>Mesa {l.mesa} te llama</p>
                        <p style={styles.detalle}>
                            {MOTIVO_LABEL[l.motivo] || 'Solicitud'} ·{' '}
                            {tiempoRelativo(l.creadoEn)}
                            {l.mesero ? ` · ${l.mesero}` : ' · Sin mesero'}
                        </p>
                    </div>
                    <button onClick={() => atender(l.id)} style={styles.btn}>
                        Atendido
                    </button>
                </div>
            ))}
            {restantes > 0 && (
                <p style={styles.mas}>
                    +{restantes} llamado{restantes > 1 ? 's' : ''} más
                </p>
            )}
            </div>
        </>
    );
}

const styles = {
    pila: {
        position: 'fixed',
        top: '80px',
        right: '16px',
        width: 'min(360px, calc(100vw - 24px))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '8px',
        zIndex: 90,
        pointerEvents: 'none',
    },
    sonidoBtn: {
        /* fijo en la franja del encabezado, a la derecha */
        position: 'fixed',
        top: '16px',
        right: '16px',
        zIndex: 95,
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        border: '1px solid var(--border-default)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-secondary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-sm)',
    },
    card: {
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-warning)',
        backgroundColor: 'var(--bg-surface)',
        boxShadow: 'var(--shadow-xl)',
        animation: 'slideIn 260ms var(--ease-out)',
        pointerEvents: 'auto',
    },
    icono: {
        width: '34px',
        height: '34px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-warning)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    info: { flex: 1, minWidth: 0 },
    titulo: {
        margin: 0,
        fontSize: '14px',
        fontWeight: 600,
        color: 'var(--text-primary)',
    },
    detalle: {
        margin: '2px 0 0 0',
        fontSize: '12px',
        color: 'var(--text-muted)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btn: {
        padding: '7px 12px',
        borderRadius: '8px',
        border: 'none',
        background: 'var(--color-warning)',
        color: '#000',
        fontSize: '12px',
        fontWeight: 600,
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        flexShrink: 0,
    },
    mas: {
        margin: 0,
        alignSelf: 'center',
        fontSize: '12px',
        color: 'var(--text-muted)',
    },
};