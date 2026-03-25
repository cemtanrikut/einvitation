import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, ArrowRight, Check, Upload, Copy, ExternalLink,
} from 'lucide-react';
import { AppContext } from '../../App';
import { TEMPLATES, generateSlug } from '../../data/mockData';

const STEPS = [
    { number: 1, label: 'Çift Bilgileri' },
    { number: 2, label: 'Şablon Seçimi' },
    { number: 3, label: 'Kişiselleştirme' },
    { number: 4, label: 'Önizle & Yayınla' },
];

const initialForm = {
    brideName: '',
    groomName: '',
    date: '',
    time: '',
    venueName: '',
    venueAddress: '',
    ceremonyVenue: '',
    ceremonyTime: '',
    templateId: '',
    message: '',
    hasRsvp: true,
    slug: '',
    coverImage: '',
};

export default function CreateInvitation() {
    const { addInvitation, addToast } = useContext(AppContext);
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [form, setForm] = useState(initialForm);
    const [published, setPublished] = useState(null);

    const updateForm = (key, value) => {
        setForm((prev) => {
            const updated = { ...prev, [key]: value };
            // Auto-generate slug when names change
            if (key === 'brideName' || key === 'groomName') {
                const bride = key === 'brideName' ? value : prev.brideName;
                const groom = key === 'groomName' ? value : prev.groomName;
                if (bride && groom) {
                    updated.slug = generateSlug(bride, groom);
                }
            }
            return updated;
        });
    };

    const canProceed = () => {
        if (step === 1) return form.brideName && form.groomName && form.date && form.time && form.venueName;
        if (step === 2) return form.templateId;
        if (step === 3) return true;
        return true;
    };

    const handleNext = () => {
        if (step < 4) setStep(step + 1);
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    const handlePublish = async () => {
        try {
            const newInv = await addInvitation(form);
            setPublished(newInv);
            addToast('Davetiye başarıyla yayınlandı! 🎉', 'success');
        } catch (err) {
            console.error(err);
        }
    };

    const handleCopyUrl = () => {
        const url = `${window.location.origin}/davetiye/${form.slug}`;
        navigator.clipboard.writeText(url);
        addToast('Link kopyalandı!', 'success');
    };

    const selectedTemplate = TEMPLATES.find((t) => t.id === form.templateId);

    // If published, show success
    if (published) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '80px 40px',
                    textAlign: 'center',
                }}
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    style={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: 'rgba(74, 222, 128, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 24,
                    }}
                >
                    <Check size={40} style={{ color: 'var(--success)' }} />
                </motion.div>
                <h2
                    style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 32,
                        fontWeight: 600,
                        marginBottom: 8,
                    }}
                >
                    Davetiye Yayınlandı! 🎉
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                    {form.brideName} & {form.groomName} düğün davetiyesi hazır.
                </p>

                <div className="url-display" style={{ maxWidth: 500, width: '100%' }}>
                    <code>{window.location.origin}/davetiye/{form.slug}</code>
                    <button className="btn btn-primary btn-sm" onClick={handleCopyUrl}>
                        <Copy size={16} /> Kopyala
                    </button>
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
                    <button
                        className="btn btn-secondary"
                        onClick={() => navigate('/panel/davetiyeler')}
                    >
                        Davetiyeler
                    </button>
                    <button
                        className="btn btn-outline"
                        onClick={() => window.open(`/davetiye/${form.slug}`, '_blank')}
                    >
                        <ExternalLink size={16} /> Önizle
                    </button>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
        >
            <div className="page-header">
                <h1>Yeni Davetiye Oluştur</h1>
                <p>4 kolay adımda düğün davetiyenizi oluşturun.</p>
            </div>

            <div className="wizard-container">
                {/* Progress */}
                <div className="wizard-progress">
                    {STEPS.map((s) => (
                        <div
                            key={s.number}
                            className={`wizard-step ${step === s.number ? 'active' : ''} ${step > s.number ? 'completed' : ''}`}
                        >
                            <div className="wizard-step-number">
                                {step > s.number ? <Check size={16} /> : s.number}
                            </div>
                            <span className="wizard-step-label">{s.label}</span>
                        </div>
                    ))}
                </div>

                {/* Content */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        className="wizard-content"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        {step === 1 && (
                            <StepCoupleInfo form={form} updateForm={updateForm} />
                        )}
                        {step === 2 && (
                            <StepTemplateSelect form={form} updateForm={updateForm} />
                        )}
                        {step === 3 && (
                            <StepCustomize form={form} updateForm={updateForm} />
                        )}
                        {step === 4 && (
                            <StepPreview form={form} selectedTemplate={selectedTemplate} />
                        )}

                        {/* Footer */}
                        <div className="wizard-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={handleBack}
                                disabled={step === 1}
                                style={{ opacity: step === 1 ? 0.4 : 1 }}
                            >
                                <ArrowLeft size={18} />
                                Geri
                            </button>

                            {step < 4 ? (
                                <button
                                    className="btn btn-primary"
                                    onClick={handleNext}
                                    disabled={!canProceed()}
                                    style={{ opacity: !canProceed() ? 0.5 : 1 }}
                                >
                                    İleri
                                    <ArrowRight size={18} />
                                </button>
                            ) : (
                                <button
                                    className="btn btn-primary btn-lg"
                                    onClick={handlePublish}
                                >
                                    <Check size={18} />
                                    Yayınla
                                </button>
                            )}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

// =====================
// Step 1: Couple Info
// =====================
function StepCoupleInfo({ form, updateForm }) {
    const [dateInput, setDateInput] = useState(() => {
        if (!form.date) return '';
        const parts = form.date.split('-');
        if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
        return form.date;
    });

    const handleDateChange = (e) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 8) val = val.slice(0, 8);
        if (val.length > 4) val = val.slice(0, 2) + '/' + val.slice(2, 4) + '/' + val.slice(4);
        else if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2);

        setDateInput(val);

        if (val.length === 10) {
            const [d, m, y] = val.split('/');
            // Update the actual form state with backend-expected YYYY-MM-DD format
            updateForm('date', `${y}-${m}-${d}`);
        } else {
            // Keep actual date empty until format is fully strictly DD/MM/YYYY
            updateForm('date', '');
        }
    };

    return (
        <>
            <h2>Çift Bilgileri</h2>
            <p className="subtitle">Gelin ve damat bilgilerini girin.</p>

            <div className="wizard-form-grid">
                <div className="form-group">
                    <label>Gelin Adı *</label>
                    <input
                        className="form-input"
                        placeholder="Örn: Elif"
                        value={form.brideName}
                        onChange={(e) => updateForm('brideName', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Damat Adı *</label>
                    <input
                        className="form-input"
                        placeholder="Örn: Ahmet"
                        value={form.groomName}
                        onChange={(e) => updateForm('groomName', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Düğün Tarihi *</label>
                    <input
                        className="form-input"
                        type="text"
                        placeholder="GG/AA/YYYY (Örn: 15/06/2026)"
                        value={dateInput}
                        onChange={handleDateChange}
                        maxLength={10}
                    />
                </div>
                <div className="form-group">
                    <label>Düğün Saati *</label>
                    <input
                        className="form-input"
                        type="time"
                        value={form.time}
                        onChange={(e) => updateForm('time', e.target.value)}
                    />
                </div>
                <div className="form-group full-width">
                    <label>Düğün Mekanı *</label>
                    <input
                        className="form-input"
                        placeholder="Örn: Çırağan Sarayı"
                        value={form.venueName}
                        onChange={(e) => updateForm('venueName', e.target.value)}
                    />
                </div>
                <div className="form-group full-width">
                    <label>Mekan Adresi</label>
                    <input
                        className="form-input"
                        placeholder="Örn: Çırağan Cad. No:32, Beşiktaş, İstanbul"
                        value={form.venueAddress}
                        onChange={(e) => updateForm('venueAddress', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Nikah Mekanı (İsteğe bağlı)</label>
                    <input
                        className="form-input"
                        placeholder="Örn: Beşiktaş Evlendirme Dairesi"
                        value={form.ceremonyVenue}
                        onChange={(e) => updateForm('ceremonyVenue', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Nikah Saati (İsteğe bağlı)</label>
                    <input
                        className="form-input"
                        type="time"
                        value={form.ceremonyTime}
                        onChange={(e) => updateForm('ceremonyTime', e.target.value)}
                    />
                </div>
            </div>
        </>
    );
}

// =====================
// Step 2: Template Selection
// =====================
function StepTemplateSelect({ form, updateForm }) {
    return (
        <>
            <h2>Şablon Seçin</h2>
            <p className="subtitle">Davetiyeniz için bir tasarım şablonu seçin.</p>

            <div className="templates-grid">
                {TEMPLATES.map((template) => (
                    <motion.div
                        key={template.id}
                        className={`template-card ${form.templateId === template.id ? 'selected' : ''}`}
                        onClick={() => updateForm('templateId', template.id)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <div className="template-card-preview">
                            <div className={`template-preview ${template.previewClass}`}>
                                <span className="floral-decor top-left">✿</span>
                                <div className="preview-names">
                                    {form.brideName || 'Gelin'} & {form.groomName || 'Damat'}
                                </div>
                                <div className="preview-date">
                                    {form.date || '00 Ay 0000'}
                                </div>
                                <span className="floral-decor bottom-right">✿</span>
                            </div>
                        </div>
                        <div className="template-card-info">
                            <h3>{template.name}</h3>
                            <p>{template.description}</p>
                            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                                {template.colors.map((color, i) => (
                                    <div
                                        key={i}
                                        className="color-swatch"
                                        style={{
                                            backgroundColor: color,
                                            width: 20,
                                            height: 20,
                                            borderRadius: 4,
                                            border: '1px solid rgba(255,255,255,0.1)',
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </>
    );
}

const STOCK_PHOTOS = [
    '/images/classic-elegant-bg.png',
    '/images/botanical-garden-bg.png',
    '/images/modern-minimalist-bg.png',
    '/images/romantic-rose-bg.png',
    '/images/royal-navy-bg.png',
    'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=1000',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=1000',
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&q=80&w=1000'
];

// =====================
// Step 3: Customization
// =====================
function StepCustomize({ form, updateForm }) {
    const [unsplashQuery, setUnsplashQuery] = useState('wedding');
    const [unsplashPhotos, setUnsplashPhotos] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const searchUnsplash = async () => {
            const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;

            if (!accessKey) {
                setUnsplashPhotos([
                    'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=1000',
                    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=1000',
                    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&q=80&w=1000',
                    '/images/classic-elegant-bg.png',
                    '/images/botanical-garden-bg.png'
                ]);
                return;
            }

            setIsSearching(true);
            try {
                const res = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(unsplashQuery || 'wedding')}&per_page=12&orientation=landscape`, {
                    headers: { Authorization: `Client-ID ${accessKey}` }
                });
                const data = await res.json();
                if (data.results) {
                    setUnsplashPhotos(data.results.map(img => img.urls.regular));
                }
            } catch (err) {
                console.error('Unsplash error:', err);
                setUnsplashPhotos(STOCK_PHOTOS.filter(url => url.includes('unsplash')));
            } finally {
                setIsSearching(false);
            }
        };

        const debounce = setTimeout(() => {
            searchUnsplash();
        }, 500);

        return () => clearTimeout(debounce);
    }, [unsplashQuery]);

    return (
        <>
            <h2>Kişiselleştirin</h2>
            <p className="subtitle">Davetiyenizi özelleştirin.</p>

            {/* Message */}
            <div className="customization-section">
                <h3>Davetiye Mesajı</h3>
                <div className="form-group">
                    <textarea
                        className="form-input"
                        placeholder="Hayatımızın en güzel gününde yanımızda olmanızı diliyoruz..."
                        value={form.message}
                        onChange={(e) => updateForm('message', e.target.value)}
                        rows={4}
                    />
                </div>
            </div>

            {/* Photo Upload & Unsplash */}
            <div className="customization-section">
                <h3>Kapak Fotoğrafı</h3>
                {import.meta.env.VITE_UNSPLASH_ACCESS_KEY && (
                    <div style={{ marginBottom: 16 }}>
                        <input
                            type="text"
                            placeholder="Unsplash'te Fotoğraf Ara... (Örn: wedding beach)"
                            value={unsplashQuery}
                            onChange={(e) => setUnsplashQuery(e.target.value)}
                            style={{
                                width: '100%', padding: '12px 16px', borderRadius: 8,
                                border: '1px solid rgba(255,255,255,0.1)',
                                background: 'rgba(0,0,0,0.2)', color: 'white',
                                outline: 'none', transition: 'border 0.2s'
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                        />
                    </div>
                )}

                <div style={{ display: 'flex', gap: 12, marginBottom: 20, overflowX: 'auto', paddingBottom: 8 }}>
                    {isSearching ? (
                        <p style={{ opacity: 0.5, fontSize: 13, padding: '20px 0' }}>Aranıyor...</p>
                    ) : (
                        unsplashPhotos.map((url, i) => (
                            <img
                                key={i}
                                src={url}
                                alt="Stock"
                                onClick={() => updateForm('coverImage', url)}
                                style={{
                                    flex: '0 0 auto', width: 90, height: 90, objectFit: 'cover', borderRadius: 8, cursor: 'pointer',
                                    border: form.coverImage === url ? '3px solid var(--primary-color)' : '1px solid transparent',
                                    opacity: form.coverImage === url ? 1 : 0.7,
                                    transition: 'all 0.2s'
                                }}
                            />
                        ))
                    )}
                </div>
                {!import.meta.env.VITE_UNSPLASH_ACCESS_KEY && (
                    <p style={{ fontSize: 12, opacity: 0.5, marginTop: -12, marginBottom: 20 }}>
                        Sınırsız fotoğraf aramak için projenize VITE_UNSPLASH_ACCESS_KEY ekleyin.
                    </p>
                )}

                <div
                    className="photo-upload-zone"
                    onClick={() => document.getElementById('coverImageUpload').click()}
                    style={{ cursor: 'pointer' }}
                >
                    <input
                        id="coverImageUpload"
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                                const reader = new FileReader();
                                reader.onload = (evt) => updateForm('coverImage', evt.target.result);
                                reader.readAsDataURL(file);
                            }
                        }}
                    />
                    {form.coverImage && !unsplashPhotos.includes(form.coverImage) ? (
                        <div style={{ textAlign: 'center' }}>
                            <img src={form.coverImage} alt="Uploaded" style={{ maxHeight: 150, borderRadius: 8, marginBottom: 12 }} />
                            <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--primary-color)' }}>
                                <Upload size={16} /> Fotoğrafı Değiştir
                            </p>
                        </div>
                    ) : (
                        <>
                            <Upload size={40} />
                            <p>Kendi Fotoğrafınızı Yükleyin</p>
                            <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 8 }}>
                                PNG, JPG — (Geçici olarak tarayıcıda tutulur)
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* RSVP Toggle */}
            <div className="customization-section">
                <h3>RSVP (Katılım Onayı)</h3>
                <div className="toggle-group">
                    <div className="toggle-label-text">
                        <h4>RSVP Formu</h4>
                        <p>Davet edilenler katılım onayı verebilsin mi?</p>
                    </div>
                    <label className="toggle-switch">
                        <input
                            type="checkbox"
                            checked={form.hasRsvp}
                            onChange={(e) => updateForm('hasRsvp', e.target.checked)}
                        />
                        <span className="toggle-slider" />
                    </label>
                </div>
            </div>
        </>
    );
}

// =====================
// Step 4: Preview
// =====================
function StepPreview({ form, selectedTemplate }) {
    return (
        <>
            <h2>Önizleme</h2>
            <p className="subtitle">Davetiyenizi kontrol edin ve yayınlayın.</p>

            <div
                className="preview-container"
                style={{ marginBottom: 24 }}
            >
                <div
                    className={selectedTemplate?.className || ''}
                    style={{ padding: 40, textAlign: 'center' }}
                >
                    <div
                        style={{
                            fontFamily: selectedTemplate?.id === 'modern-minimalist'
                                ? 'var(--font-body)'
                                : 'var(--font-script)',
                            fontSize: selectedTemplate?.id === 'modern-minimalist' ? 24 : 42,
                            letterSpacing: selectedTemplate?.id === 'modern-minimalist' ? 6 : 0,
                            textTransform: selectedTemplate?.id === 'modern-minimalist' ? 'uppercase' : 'none',
                            marginBottom: 8,
                        }}
                        className="invitation-couple-names"
                    >
                        {form.brideName} & {form.groomName}
                    </div>
                    <div
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: 16,
                            opacity: 0.7,
                            letterSpacing: 3,
                            marginBottom: 24,
                        }}
                    >
                        {form.date && new Date(form.date).toLocaleDateString('tr-TR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                        })}
                    </div>
                    <div style={{ fontSize: 14, opacity: 0.6, marginBottom: 8 }}>
                        {form.venueName}
                    </div>
                    {form.message && (
                        <div
                            style={{
                                fontStyle: 'italic',
                                opacity: 0.7,
                                maxWidth: 400,
                                margin: '16px auto 0',
                                fontSize: 14,
                                lineHeight: 1.6,
                            }}
                        >
                            "{form.message}"
                        </div>
                    )}
                    <div
                        style={{
                            marginTop: 24,
                            fontSize: 12,
                            opacity: 0.5,
                        }}
                    >
                        Şablon: {selectedTemplate?.name} | RSVP: {form.hasRsvp ? 'Aktif' : 'Pasif'}
                    </div>
                </div>
            </div>

            <div className="url-display">
                <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>URL:</span>
                <code>{window.location.origin}/davetiye/{form.slug}</code>
            </div>
        </>
    );
}
