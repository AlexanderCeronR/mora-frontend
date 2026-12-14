import { useState, useEffect, useRef } from 'react';
import { BellRing } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { showToast } from '../ui/Toast';

const MOTIVO_LABEL = {
    ASISTENCIA: 'Necesita ayuda',
    CUENTA: 'Pide la cuenta',
    AGUA_SERVILLETAS: 'Agua o servilletas',
    OTRO: 'Otra solicitud',
};

const MAX_VISIBLES = 3;

const avisoSonoro = () => {
    try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.value = 0.08;
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
        setTimeout(() => ctx.close(), 400);
    } catch {
        // sin audio disponible
    }
    try { navigator.vibrate?.(200); } catch {
        // sin vibración
    }
};

const tiempoRelativo = (fecha) => {
    const mins = Math.floor((Date.now() - new Date(fecha).getTime()) / 60000);
    if (mins < 1) return 'Ahora';
    if (mins < 60) return `Hace ${mins}m`;
    return `Hace ${Math.floor(mins / 60)}h`;
};

export default function LlamadosAviso() {
    const [llamados, setLlamados] = useState([]);
    const vistos = useRef(new Set());

    const usuario = (() => {
        try { return JSON.parse(localStorage.getItem('usuario') || '{}'); }
        catch { return {}; }
    })();
    const rol = usuario?.rol;
    const habilitado = ['ADMIN', 'SUPERVISOR', 'MESERO'].includes(rol);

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
                if (hayNuevo) avisoSonoro();

                setLlamados(mios);
            } catch {
                // silencioso
            }
        };

        revisar();
        const interval = setInterval(revisar, 10000);
        return () => clearInterval(interval);
    }, [habilitado, rol, usuario?.id]);

    const atender = async (id) => {
        try {
            await axiosClient.patch(`/llamados/${id}/atender`);
            setLlamados(prev => prev.filter(l => l.id !== id));
            showToast('Llamado atendido', 'success');
        } catch {
            showToast('No se pudo marcar como atendido', 'error');
        }
    };

    if (!habilitado || llamados.length === 0) return null;

    const visibles = llamados.slice(0, MAX_VISIBLES);
    const restantes = llamados.length - visibles.length;

    return (
        <div style={styles.pila} role="alert" aria-live="assertive">
            {visibles.map(l => (
                <div key={l.id} style={styles.card}>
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
                <p style={styles.mas}>+{restantes} llamado{restantes > 1 ? 's' : ''} más</p>
            )}
        </div>
    );
}

const styles = {
    pila: {
        position: 'fixed',
        top: '72px',
        right: '12px',
        width: 'min(360px, calc(100vw - 24px))',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 90,
    },
    card: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: '12px',
        border: '1px solid var(--color-warning)',
        backgroundColor: 'var(--bg-elevated)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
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
        fontFamily: 'Inter, sans-serif',
        cursor: 'pointer',
        flexShrink: 0,
    },
    mas: {
        margin: 0,
        textAlign: 'center',
        fontSize: '12px',
        color: 'var(--text-muted)',
    },
};