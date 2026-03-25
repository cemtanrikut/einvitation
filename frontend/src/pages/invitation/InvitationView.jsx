import { useParams, Link } from 'react-router-dom';
import { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { MapPin, Clock, Heart, Calendar, ChevronDown, Sparkles, Send } from 'lucide-react';
import { AppContext } from '../../App';
import { MOCK_INVITATIONS, getTemplateById, formatDateTR } from '../../data/mockData';
import api from '../../api/axios';

// Mock guest book
const MOCK_GUESTBOOK = [
    { name: 'Ayşe Yılmaz', date: '2 gün önce', message: 'Çok mutlu oldum, ömür boyu mutluluklar! 🎉' },
    { name: 'Mehmet Demir', date: '3 gün önce', message: 'Allah mesut etsin, harika bir çift!' },
    { name: 'Fatma Kaya', date: '5 gün önce', message: 'Canlarım benim, çok heyecanlıyım! 💕' },
];

// SVG Ornament component
function Ornament({ color = '#C9A76C', width = 200, style = {} }) {
    return (
        <svg width={width} height={width * 0.25} viewBox="0 0 200 50" style={style} fill="none">
            <path d="M100 5 C115 5 120 20 100 25 C80 20 85 5 100 5Z" fill={color} opacity="0.15" />
            <path d="M100 25 C115 25 120 40 100 45 C80 40 85 25 100 25Z" fill={color} opacity="0.15" />
            <path d="M5 25 Q50 10 100 25 Q150 10 195 25" stroke={color} strokeWidth="0.8" opacity="0.5" />
            <path d="M5 25 Q50 40 100 25 Q150 40 195 25" stroke={color} strokeWidth="0.8" opacity="0.5" />
            <circle cx="100" cy="25" r="3" fill={color} opacity="0.6" />
            <circle cx="50" cy="25" r="1.5" fill={color} opacity="0.4" />
            <circle cx="150" cy="25" r="1.5" fill={color} opacity="0.4" />
            <path d="M30 25 Q40 15 50 25 Q60 35 70 25" stroke={color} strokeWidth="0.5" opacity="0.3" />
            <path d="M130 25 Q140 15 150 25 Q160 35 170 25" stroke={color} strokeWidth="0.5" opacity="0.3" />
        </svg>
    );
}

// Floating particles
function FloatingParticles({ count = 20, color = '#C9A76C' }) {
    const particles = Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 1,
        duration: Math.random() * 10 + 15,
        delay: Math.random() * 5,
        opacity: Math.random() * 0.3 + 0.1,
    }));

    return (
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
            {particles.map((p) => (
                <motion.div
                    key={p.id}
                    animate={{
                        y: [0, -80, 0],
                        x: [0, Math.random() * 40 - 20, 0],
                        opacity: [p.opacity, p.opacity * 2, p.opacity],
                    }}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: 'easeInOut',
                    }}
                    style={{
                        position: 'absolute',
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        width: p.size,
                        height: p.size,
                        borderRadius: '50%',
                        background: color,
                    }}
                />
            ))}
        </div>
    );
}

// Countdown ring
function CountdownRing({ value, max, label, color = '#C9A76C', textColor = '#1A1A2E' }) {
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    const progress = (value / max) * circumference;

    return (
        <div style={{ textAlign: 'center' }}>
            <div style={{ position: 'relative', width: 96, height: 96 }}>
                <svg width="96" height="96" viewBox="0 0 96 96" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="48" cy="48" r={radius} fill="none" stroke={color} strokeWidth="1.5" opacity="0.15" />
                    <motion.circle
                        cx="48" cy="48" r={radius} fill="none"
                        stroke={color} strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        animate={{ strokeDashoffset: circumference - progress }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                    />
                </svg>
                <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                }}>
                    <span style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 28, fontWeight: 700, color: textColor,
                        lineHeight: 1,
                    }}>
                        {String(value).padStart(2, '0')}
                    </span>
                </div>
            </div>
            <span style={{
                display: 'block', marginTop: 8,
                fontSize: 10, letterSpacing: 3,
                textTransform: 'uppercase', color: textColor,
                opacity: 0.5, fontWeight: 600,
            }}>
                {label}
            </span>
        </div>
    );
}

// Section divider with ornament
function SectionDivider({ color = '#C9A76C' }) {
    return (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <Ornament color={color} width={160} />
        </div>
    );
}

export default function InvitationView() {
    const { slug } = useParams();
    const [phase, setPhase] = useState('intro'); // intro → reveal → open

    // Invitation State
    const [invitation, setInvitation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // RSVP State
    const [rsvpName, setRsvpName] = useState('');
    const [rsvpStatus, setRsvpStatus] = useState('');
    const [rsvpCount, setRsvpCount] = useState('');
    const [rsvpMessage, setRsvpMessage] = useState('');
    const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
    const [isSubmittingRsvp, setIsSubmittingRsvp] = useState(false);

    const [guestBook, setGuestBook] = useState(MOCK_GUESTBOOK);
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    const containerRef = useRef(null);

    useEffect(() => {
        const fetchInv = async () => {
            try {
                const res = await api.get(`/invitations/slug/${slug}`);
                setInvitation(res.data);
            } catch (err) {
                console.error(err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchInv();
    }, [slug]);

    const template = invitation ? getTemplateById(invitation.templateId) : null;

    // Countdown
    useEffect(() => {
        if (!invitation) return;
        const target = new Date(`${invitation.date}T${invitation.time}:00`);
        const tick = () => {
            const diff = target - new Date();
            if (diff <= 0) return setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            setCountdown({
                days: Math.floor(diff / 86400000),
                hours: Math.floor((diff / 3600000) % 24),
                minutes: Math.floor((diff / 60000) % 60),
                seconds: Math.floor((diff / 1000) % 60),
            });
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [invitation]);

    const handleRsvpSubmit = async (e) => {
        e.preventDefault();
        if (!rsvpName || !rsvpStatus) return;
        setIsSubmittingRsvp(true);
        try {
            await api.post(`/invitations/slug/${slug}/rsvp`, {
                name: rsvpName,
                status: rsvpStatus,
                guestCount: rsvpCount || "1",
                message: rsvpMessage
            });

            if (rsvpMessage) {
                setGuestBook((prev) => [{ name: rsvpName, date: 'Az önce', message: rsvpMessage }, ...prev]);
            }
            setRsvpSubmitted(true);
        } catch (err) {
            console.error("Failed to submit RSVP", err);
            alert("Bir hata oluştu. Lütfen tekrar deneyin.");
        } finally {
            setIsSubmittingRsvp(false);
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0e0a1a', color: '#C9A76C' }}>
                <Sparkles className="spin" size={32} />
            </div>
        );
    }

    if (!invitation || error) {
        return (
            <div style={{
                minHeight: '100vh', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(135deg, #1a1a2e 0%, #0e0a1a 100%)',
                color: '#fff', textAlign: 'center', padding: 40,
            }}>
                <Sparkles size={48} style={{ color: '#C9A76C', marginBottom: 24 }} />
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 12 }}>Davetiye Bulunamadı</h1>
                <p style={{ opacity: 0.6 }}>Bu adresle eşleşen bir davetiye bulunamadı.</p>
            </div>
        );
    }

    const t = template || {};
    const accent = t.accentColor || '#C9A76C';
    const secBg = t.sectionBg || '#FAFAF7';
    const secText = t.sectionText || '#1A1A2E';

    // ===========================================
    // PHASE 1: INTRO — GOLDEN GATE ANIMATION
    // ===========================================
    if (phase === 'intro') {
        return (
            <div style={{
                minHeight: '100vh',
                background: `linear-gradient(160deg, ${secBg}, #FFFFFF)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative', overflow: 'hidden',
            }}>
                <FloatingParticles count={30} color={accent} />

                <motion.div
                    initial={{ opacity: 0, y: 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                        position: 'relative', zIndex: 2, textAlign: 'center',
                        maxWidth: 500, width: '90%', padding: '0 20px',
                    }}
                >
                    {/* Decorative top ornament */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                    >
                        <Ornament color={accent} width={180} style={{ margin: '0 auto 32px' }} />
                    </motion.div>

                    {/* Couple names preview */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        style={{
                            fontFamily: 'var(--font-script)',
                            fontSize: 'clamp(36px, 8vw, 52px)',
                            color: accent,
                            fontWeight: 400,
                            lineHeight: 1.3,
                            marginBottom: 20,
                        }}
                    >
                        {invitation.brideName} & {invitation.groomName}
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.6 }}
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 16,
                            color: secText,
                            opacity: 0.6,
                            fontStyle: 'italic',
                            lineHeight: 1.8,
                            marginBottom: 40,
                        }}
                    >
                        Hayatımızın en mutlu gününe sizi de<br />davet etmekten büyük sevinç duyarız
                    </motion.p>

                    {/* Open button — unique pill shape with shimmer */}
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.1, duration: 0.6 }}
                        whileHover={{ scale: 1.06, boxShadow: `0 12px 40px ${accent}40` }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setPhase('open')}
                        style={{
                            position: 'relative', overflow: 'hidden',
                            padding: '18px 48px',
                            background: 'transparent',
                            border: `2px solid ${accent}`,
                            borderRadius: 50,
                            color: accent,
                            fontSize: 15, fontWeight: 600,
                            letterSpacing: 3, textTransform: 'uppercase',
                            cursor: 'pointer',
                            fontFamily: 'var(--font-display)',
                        }}
                    >
                        <span style={{ position: 'relative', zIndex: 1 }}>Davetiyeyi Görüntüle</span>
                        {/* Shimmer effect */}
                        <motion.div
                            animate={{ x: ['-100%', '200%'] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
                            style={{
                                position: 'absolute', top: 0, left: 0,
                                width: '50%', height: '100%',
                                background: `linear-gradient(90deg, transparent, ${accent}20, transparent)`,
                            }}
                        />
                    </motion.button>

                    {/* Bottom ornament */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.3, duration: 0.8 }}
                    >
                        <Ornament color={accent} width={180} style={{ margin: '40px auto 0', transform: 'rotate(180deg)' }} />
                    </motion.div>
                </motion.div>
            </div>
        );
    }

    // ===========================================
    // MAIN INVITATION
    // ===========================================
    return (
        <AnimatePresence>
            <motion.div
                ref={containerRef}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                style={{ minHeight: '100vh', overflow: 'hidden' }}
            >
                {/* =============================================
            HERO — Split design with image & text
            ============================================= */}
                <section style={{
                    minHeight: '100vh',
                    position: 'relative',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                }}>
                    {/* Background image with parallax feel */}
                    <div style={{
                        position: 'absolute', inset: 0,
                        backgroundImage: `url(${invitation.coverImage || t.bgImage})`,
                        backgroundSize: 'cover', backgroundPosition: 'center',
                        filter: 'brightness(0.7) saturate(1.1)',
                    }} />

                    {/* Gradient overlay — unique dual gradient */}
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: `
              linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0.7) 100%),
              radial-gradient(ellipse at 50% 30%, ${accent}15 0%, transparent 70%)
            `,
                    }} />

                    <FloatingParticles count={15} color={accent} />

                    <div style={{
                        position: 'relative', zIndex: 2,
                        textAlign: 'center', padding: '40px 24px',
                        maxWidth: 700,
                    }}>
                        {/* Small decorative text */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            style={{
                                fontSize: 12, letterSpacing: 6,
                                textTransform: 'uppercase', color: accent,
                                fontWeight: 500, marginBottom: 24,
                            }}
                        >
                            Düğünümüze Davetlisiniz
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                        >
                            <Ornament color={accent} width={140} style={{ margin: '0 auto 20px' }} />
                        </motion.div>

                        {/* Names — large script */}
                        <motion.h1
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5, duration: 1 }}
                            style={{
                                fontFamily: 'var(--font-script)',
                                fontSize: 'clamp(48px, 12vw, 80px)',
                                color: '#FFFFFF',
                                fontWeight: 400,
                                lineHeight: 1.1,
                                marginBottom: 8,
                                textShadow: `0 4px 30px rgba(0,0,0,0.4), 0 0 60px ${accent}30`,
                            }}
                        >
                            {invitation.brideName}
                        </motion.h1>

                        <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.8, type: 'spring', stiffness: 150 }}
                            style={{
                                width: 48, height: 48, margin: '8px auto',
                                borderRadius: '50%',
                                border: `1.5px solid ${accent}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}
                        >
                            <Heart size={18} style={{ color: accent }} fill={accent} />
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1, duration: 1 }}
                            style={{
                                fontFamily: 'var(--font-script)',
                                fontSize: 'clamp(48px, 12vw, 80px)',
                                color: '#FFFFFF',
                                fontWeight: 400,
                                lineHeight: 1.1,
                                textShadow: `0 4px 30px rgba(0,0,0,0.4), 0 0 60px ${accent}30`,
                            }}
                        >
                            {invitation.groomName}
                        </motion.h1>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.2, duration: 0.8 }}
                            style={{ marginTop: 20 }}
                        >
                            <Ornament color={accent} width={140} style={{ margin: '0 auto', transform: 'rotate(180deg)' }} />
                        </motion.div>

                        {/* Date */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.4 }}
                            style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: 18, letterSpacing: 4,
                                color: 'rgba(255,255,255,0.8)',
                                marginTop: 24,
                            }}
                        >
                            {formatDateTR(invitation.date)}
                        </motion.p>

                        {/* Scroll indicator */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            transition={{ delay: 2 }}
                            style={{ marginTop: 60, color: '#fff' }}
                        >
                            <motion.div animate={{ y: [0, 12, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                                <ChevronDown size={24} />
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* =============================================
            COUNTDOWN — Circular rings
            ============================================= */}
                <section style={{
                    background: secBg,
                    color: secText,
                    padding: 'clamp(60px, 10vw, 100px) 24px',
                    textAlign: 'center',
                    position: 'relative',
                }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <p style={{
                            fontSize: 11, letterSpacing: 5, textTransform: 'uppercase',
                            color: accent, fontWeight: 600, marginBottom: 8,
                        }}>
                            Geri Sayım
                        </p>
                        <h2 style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 'clamp(24px, 5vw, 36px)',
                            fontWeight: 300, marginBottom: 12,
                        }}>
                            Büyük Güne Kalan Süre
                        </h2>
                        <SectionDivider color={accent} />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        style={{
                            display: 'flex', justifyContent: 'center',
                            gap: 'clamp(20px, 5vw, 48px)', marginTop: 32,
                            flexWrap: 'wrap',
                        }}
                    >
                        <CountdownRing value={countdown.days} max={365} label="Gün" color={accent} textColor={secText} />
                        <CountdownRing value={countdown.hours} max={24} label="Saat" color={accent} textColor={secText} />
                        <CountdownRing value={countdown.minutes} max={60} label="Dakika" color={accent} textColor={secText} />
                        <CountdownRing value={countdown.seconds} max={60} label="Saniye" color={accent} textColor={secText} />
                    </motion.div>
                </section>

                {/* =============================================
            MESSAGE — Quote style
            ============================================= */}
                {invitation.message && (
                    <section style={{
                        background: `linear-gradient(180deg, ${secBg}, ${secBg}ee)`,
                        color: secText, padding: '60px 24px', textAlign: 'center',
                    }}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            style={{ maxWidth: 550, margin: '0 auto' }}
                        >
                            <Ornament color={accent} width={80} style={{ margin: '0 auto 20px' }} />
                            <p style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: 'clamp(16px, 3vw, 22px)',
                                fontStyle: 'italic', lineHeight: 2,
                                opacity: 0.8,
                            }}>
                                {invitation.message}
                            </p>
                            <Ornament color={accent} width={80} style={{ margin: '20px auto 0', transform: 'rotate(180deg)' }} />
                        </motion.div>
                    </section>
                )}

                {/* =============================================
            CEREMONY DETAILS — Timeline style (UNIQUE)
            ============================================= */}
                <section style={{
                    background: secBg,
                    color: secText,
                    padding: 'clamp(60px, 10vw, 100px) 24px',
                }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', marginBottom: 48 }}
                    >
                        <p style={{
                            fontSize: 11, letterSpacing: 5, textTransform: 'uppercase',
                            color: accent, fontWeight: 600, marginBottom: 8,
                        }}>
                            Tören Bilgileri
                        </p>
                        <h2 style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 'clamp(24px, 5vw, 36px)',
                            fontWeight: 300,
                        }}>
                            Nerede & Ne Zaman
                        </h2>
                        <SectionDivider color={accent} />
                    </motion.div>

                    {/* Timeline layout */}
                    <div style={{
                        maxWidth: 700, margin: '0 auto',
                        position: 'relative',
                        paddingLeft: 40,
                    }}>
                        {/* Vertical line */}
                        <div style={{
                            position: 'absolute', left: 12, top: 0, bottom: 0,
                            width: 2, background: `linear-gradient(180deg, ${accent}, ${accent}30)`,
                        }} />

                        {/* Nikah */}
                        {invitation.ceremonyVenue && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                style={{ position: 'relative', marginBottom: 48 }}
                            >
                                {/* Timeline dot */}
                                <div style={{
                                    position: 'absolute', left: -34, top: 6,
                                    width: 18, height: 18, borderRadius: '50%',
                                    background: secBg, border: `3px solid ${accent}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    <Heart size={8} fill={accent} color={accent} />
                                </div>

                                <div style={{
                                    background: t.cardBg || '#FFFFFF',
                                    border: `1px solid ${accent}30`,
                                    borderRadius: 16, padding: '28px 32px',
                                    boxShadow: `0 4px 20px ${accent}10`,
                                }}>
                                    <div style={{
                                        display: 'inline-block',
                                        background: `${accent}15`,
                                        padding: '4px 16px',
                                        borderRadius: 20,
                                        fontSize: 11, fontWeight: 700,
                                        letterSpacing: 4, color: accent,
                                        textTransform: 'uppercase',
                                        marginBottom: 16,
                                    }}>
                                        Nikah Töreni
                                    </div>
                                    <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8, fontSize: 15 }}>
                                        <Calendar size={15} color={accent} />
                                        {formatDateTR(invitation.date)}
                                    </p>
                                    <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12, fontSize: 15 }}>
                                        <Clock size={15} color={accent} />
                                        Saat {invitation.ceremonyTime}
                                    </p>
                                    <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600 }}>
                                        {invitation.ceremonyVenue}
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {/* Düğün */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            style={{ position: 'relative', marginBottom: 48 }}
                        >
                            <div style={{
                                position: 'absolute', left: -34, top: 6,
                                width: 18, height: 18, borderRadius: '50%',
                                background: accent,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                                <Sparkles size={8} color="#fff" />
                            </div>

                            <div style={{
                                background: t.cardBg || '#FFFFFF',
                                border: `1px solid ${accent}30`,
                                borderRadius: 16, padding: '28px 32px',
                                boxShadow: `0 4px 20px ${accent}10`,
                            }}>
                                <div style={{
                                    display: 'inline-block',
                                    background: accent,
                                    padding: '4px 16px',
                                    borderRadius: 20,
                                    fontSize: 11, fontWeight: 700,
                                    letterSpacing: 4, color: '#FFFFFF',
                                    textTransform: 'uppercase',
                                    marginBottom: 16,
                                }}>
                                    Düğün Töreni
                                </div>
                                <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8, fontSize: 15 }}>
                                    <Calendar size={15} color={accent} />
                                    {formatDateTR(invitation.date)}
                                </p>
                                <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12, fontSize: 15 }}>
                                    <Clock size={15} color={accent} />
                                    Saat {invitation.time}
                                </p>
                                <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, marginBottom: 6 }}>
                                    {invitation.venueName}
                                </p>
                                {invitation.venueAddress && (
                                    <p style={{ fontSize: 14, opacity: 0.6, marginBottom: 16 }}>{invitation.venueAddress}</p>
                                )}
                                <button
                                    onClick={() => {
                                        const q = encodeURIComponent(invitation.venueAddress || invitation.venueName);
                                        window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
                                    }}
                                    style={{
                                        display: 'inline-flex', alignItems: 'center', gap: 8,
                                        padding: '10px 24px',
                                        background: 'transparent',
                                        border: `1.5px solid ${accent}`,
                                        borderRadius: 50,
                                        color: accent, fontSize: 13, fontWeight: 600,
                                        cursor: 'pointer', letterSpacing: 1,
                                        transition: 'all 0.3s ease',
                                    }}
                                    onMouseEnter={(e) => { e.target.style.background = accent; e.target.style.color = '#fff'; }}
                                    onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = accent; }}
                                >
                                    <MapPin size={14} /> Yol Tarifi Al
                                </button>
                            </div>
                        </motion.div>

                        {/* Map */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            style={{ position: 'relative' }}
                        >
                            <div style={{
                                position: 'absolute', left: -34, top: 6,
                                width: 18, height: 18, borderRadius: '50%',
                                background: secBg, border: `3px solid ${accent}`,
                            }}>
                                <MapPin size={8} color={accent} style={{ margin: '2px' }} />
                            </div>

                            <div style={{
                                borderRadius: 16, overflow: 'hidden',
                                border: `1px solid ${accent}30`,
                                boxShadow: `0 4px 20px ${accent}10`,
                            }}>
                                <iframe
                                    title="Harita"
                                    width="100%" height="300"
                                    style={{ border: 0, display: 'block' }}
                                    loading="lazy"
                                    src={`https://www.google.com/maps?q=${encodeURIComponent(invitation.venueAddress || invitation.venueName)}&output=embed`}
                                />
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* =============================================
            RSVP — Elegant card design (UNIQUE)
            ============================================= */}
                {invitation.hasRsvp && (
                    <section style={{
                        background: `linear-gradient(180deg, ${secBg}, ${secBg}dd)`,
                        color: secText,
                        padding: 'clamp(60px, 10vw, 100px) 24px',
                    }}>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            style={{ textAlign: 'center', marginBottom: 40 }}
                        >
                            <p style={{
                                fontSize: 11, letterSpacing: 5, textTransform: 'uppercase',
                                color: accent, fontWeight: 600, marginBottom: 8,
                            }}>
                                Katılım & Hatıra
                            </p>
                            <h2 style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: 'clamp(24px, 5vw, 36px)',
                                fontWeight: 300,
                            }}>
                                Sizi de Aramızda Görmek İsteriz
                            </h2>
                            <SectionDivider color={accent} />
                        </motion.div>

                        {rsvpSubmitted ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                style={{ textAlign: 'center', padding: 40 }}
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 200 }}
                                    style={{
                                        width: 80, height: 80, margin: '0 auto 20px',
                                        borderRadius: '50%', background: `${accent}15`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}
                                >
                                    <Heart size={32} color={accent} fill={accent} />
                                </motion.div>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 400, marginBottom: 8 }}>
                                    {rsvpStatus === 'Katılacağım' ? 'Harika! Sizi Bekliyoruz!' : 'Teşekkür Ederiz'}
                                </h3>
                                <p style={{ opacity: 0.6, fontSize: 15 }}>
                                    {rsvpStatus === 'Katılacağım'
                                        ? 'Varlığınız bizim için çok değerli.'
                                        : 'Yanıtınız için teşekkür ederiz. Sizi çok özleyeceğiz.'}
                                </p>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                style={{
                                    maxWidth: 600, margin: '0 auto',
                                    background: t.cardBg || '#FFFFFF',
                                    borderRadius: 20, padding: 'clamp(28px, 4vw, 44px)',
                                    border: `1px solid ${accent}25`,
                                    boxShadow: `0 8px 40px ${accent}10`,
                                    position: 'relative', overflow: 'hidden',
                                }}
                            >
                                {/* Corner ornaments */}
                                <div style={{ position: 'absolute', top: 12, left: 12, opacity: 0.15, color: accent, fontSize: 20 }}>✿</div>
                                <div style={{ position: 'absolute', top: 12, right: 12, opacity: 0.15, color: accent, fontSize: 20, transform: 'scaleX(-1)' }}>✿</div>
                                <div style={{ position: 'absolute', bottom: 12, left: 12, opacity: 0.15, color: accent, fontSize: 20, transform: 'scaleY(-1)' }}>✿</div>
                                <div style={{ position: 'absolute', bottom: 12, right: 12, opacity: 0.15, color: accent, fontSize: 20, transform: 'scale(-1)' }}>✿</div>

                                <form onSubmit={handleRsvpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12, color: accent, fontWeight: 600, letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' }}>
                                            Ad Soyad
                                        </label>
                                        <input
                                            type="text" placeholder="Adınız Soyadınız"
                                            value={rsvpName} onChange={(e) => setRsvpName(e.target.value)}
                                            required
                                            style={{
                                                width: '100%', padding: '14px 16px',
                                                background: `${secBg}`, border: `1px solid ${accent}30`,
                                                borderRadius: 10, fontSize: 15, color: secText,
                                                outline: 'none', transition: 'border 0.3s',
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = accent}
                                            onBlur={(e) => e.target.style.borderColor = `${accent}30`}
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: 12, color: accent, fontWeight: 600, letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' }}>
                                                Katılım Durumu
                                            </label>
                                            <select
                                                value={rsvpStatus} onChange={(e) => setRsvpStatus(e.target.value)} required
                                                style={{
                                                    width: '100%', padding: '14px 16px',
                                                    background: secBg, border: `1px solid ${accent}30`,
                                                    borderRadius: 10, fontSize: 15,
                                                    color: rsvpStatus ? secText : '#999',
                                                    outline: 'none', cursor: 'pointer',
                                                }}
                                            >
                                                <option value="" disabled>Seçiniz</option>
                                                <option value="Katılacağım">Katılacağım ✓</option>
                                                <option value="Katılamayacağım">Katılamayacağım ✕</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: 12, color: accent, fontWeight: 600, letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' }}>
                                                Kişi Sayısı
                                            </label>
                                            <select
                                                value={rsvpCount} onChange={(e) => setRsvpCount(e.target.value)}
                                                style={{
                                                    width: '100%', padding: '14px 16px',
                                                    background: secBg, border: `1px solid ${accent}30`,
                                                    borderRadius: 10, fontSize: 15,
                                                    color: rsvpCount ? secText : '#999',
                                                    outline: 'none', cursor: 'pointer',
                                                }}
                                            >
                                                <option value="" disabled>Seçiniz</option>
                                                <option value="1">1 Kişi</option>
                                                <option value="2">2 Kişi</option>
                                                <option value="3">3 Kişi</option>
                                                <option value="4">4 Kişi</option>
                                                <option value="5+">5+ Kişi</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: 12, color: accent, fontWeight: 600, letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' }}>
                                            Hatıra Notu
                                        </label>
                                        <textarea
                                            placeholder="Çifte bir mesaj bırakın..."
                                            value={rsvpMessage} onChange={(e) => setRsvpMessage(e.target.value)}
                                            rows={3}
                                            style={{
                                                width: '100%', padding: '14px 16px',
                                                background: secBg, border: `1px solid ${accent}30`,
                                                borderRadius: 10, fontSize: 15, color: secText,
                                                outline: 'none', resize: 'vertical',
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = accent}
                                            onBlur={(e) => e.target.style.borderColor = `${accent}30`}
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={!rsvpName || !rsvpStatus}
                                        style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                            padding: '16px',
                                            background: (!rsvpName || !rsvpStatus) ? '#ccc' : accent,
                                            color: '#FFFFFF', border: 'none',
                                            borderRadius: 50, fontSize: 14, fontWeight: 700,
                                            letterSpacing: 3, textTransform: 'uppercase',
                                            cursor: (!rsvpName || !rsvpStatus) ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.3s',
                                        }}
                                    >
                                        <Send size={16} /> Gönder
                                    </button>
                                </form>
                            </motion.div>
                        )}

                        {/* Guest Book */}
                        {guestBook.length > 0 && (
                            <div style={{ maxWidth: 600, margin: '48px auto 0' }}>
                                <h3 style={{
                                    fontFamily: 'var(--font-script)',
                                    fontSize: 28, color: accent,
                                    textAlign: 'center', marginBottom: 24,
                                }}>
                                    Hatıra Defteri
                                </h3>
                                {guestBook.map((entry, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 10 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.05 }}
                                        style={{
                                            padding: '20px 24px',
                                            background: t.cardBg || '#FFFFFF',
                                            borderRadius: 12,
                                            marginBottom: 12,
                                            border: `1px solid ${accent}15`,
                                            boxShadow: `0 2px 8px ${accent}08`,
                                        }}
                                    >
                                        <div style={{
                                            display: 'flex', justifyContent: 'space-between',
                                            alignItems: 'center', marginBottom: 8,
                                        }}>
                                            <strong style={{ fontSize: 14, color: accent }}>{entry.name}</strong>
                                            <span style={{ fontSize: 11, opacity: 0.4 }}>{entry.date}</span>
                                        </div>
                                        <p style={{ fontSize: 14, opacity: 0.7, fontStyle: 'italic', lineHeight: 1.6 }}>
                                            {entry.message}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* =============================================
            FOOTER — Elegant close
            ============================================= */}
                <footer style={{
                    background: `linear-gradient(135deg, #1a1a2e 0%, #0e0a1a 100%)`,
                    color: '#FFFFFF',
                    padding: '60px 24px',
                    textAlign: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    <FloatingParticles count={10} color={accent} />
                    <div style={{ position: 'relative', zIndex: 2 }}>
                        <Ornament color={accent} width={120} style={{ margin: '0 auto 20px' }} />
                        <p style={{
                            fontFamily: 'var(--font-script)',
                            fontSize: 'clamp(24px, 5vw, 36px)',
                            color: accent,
                            marginBottom: 8,
                        }}>
                            {invitation.brideName} & {invitation.groomName}
                        </p>
                        <p style={{ fontSize: 14, opacity: 0.4, letterSpacing: 3 }}>{formatDateTR(invitation.date)}</p>
                        <Ornament color={accent} width={120} style={{ margin: '20px auto 0', transform: 'rotate(180deg)' }} />
                        <p style={{ fontSize: 11, opacity: 0.2, marginTop: 24, letterSpacing: 2 }}>
                            e-Davetiye ile oluşturuldu
                        </p>
                    </div>
                </footer>
            </motion.div>
        </AnimatePresence>
    );
}
