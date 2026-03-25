import { useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import { AppContext } from '../../App';

export default function Settings() {
    const { user, addToast } = useContext(AppContext);
    const [name, setName] = useState(user?.username || 'Admin');
    const [email, setEmail] = useState(user?.email || 'admin@e-davetiye.com');

    const handleSave = (e) => {
        e.preventDefault();
        addToast('Ayarlar kaydedildi.', 'success');
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
        >
            <div className="page-header">
                <h1>Ayarlar</h1>
                <p>Hesap bilgilerinizi yönetin.</p>
            </div>

            <div className="settings-grid">
                <div className="settings-card">
                    <h3>Profil Bilgileri</h3>
                    <form onSubmit={handleSave}>
                        <div className="form-group">
                            <label>İsim</label>
                            <input
                                className="form-input"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>E-posta</label>
                            <input
                                className="form-input"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ marginTop: 8 }}
                        >
                            <Save size={16} />
                            Kaydet
                        </button>
                    </form>
                </div>

                <div className="settings-card">
                    <h3>Şifre Değiştir</h3>
                    <div className="form-group">
                        <label>Mevcut Şifre</label>
                        <input className="form-input" type="password" placeholder="••••••••" />
                    </div>
                    <div className="form-group">
                        <label>Yeni Şifre</label>
                        <input className="form-input" type="password" placeholder="••••••••" />
                    </div>
                    <button className="btn btn-primary" style={{ marginTop: 8 }}>
                        <Save size={16} />
                        Şifreyi Güncelle
                    </button>
                </div>

                <div className="settings-card">
                    <h3>Hakkında</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                        e-Davetiye v1.0 — Elektronik düğün davetiyesi platformu.
                    </p>
                    <p style={{ color: 'var(--text-tertiary)', fontSize: 13, marginTop: 8 }}>
                        © 2026 Tüm hakları saklıdır.
                    </p>
                </div>
            </div>
        </motion.div>
    );
}
