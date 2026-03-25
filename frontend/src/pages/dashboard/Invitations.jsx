import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, PlusCircle, Eye, Users, Calendar, Copy, Trash2,
    ExternalLink, Mail,
} from 'lucide-react';
import { AppContext } from '../../App';
import { formatDateTR, getTemplateById } from '../../data/mockData';

export default function Invitations() {
    const { invitations, deleteInvitation, addToast } = useContext(AppContext);
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState('all');
    const [deleteModal, setDeleteModal] = useState(null);

    const filtered = invitations.filter((inv) => {
        const matchesSearch =
            inv.brideName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.groomName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter =
            filter === 'all' || inv.status === filter;
        return matchesSearch && matchesFilter;
    });

    const handleCopyUrl = (slug, e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(`${window.location.origin}/davetiye/${slug}`);
        addToast('Davetiye linki kopyalandı!', 'success');
    };

    const handleDelete = () => {
        if (deleteModal) {
            deleteInvitation(deleteModal);
            setDeleteModal(null);
            addToast('Davetiye silindi.', 'info');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
        >
            <div className="page-header">
                <h1>Davetiyeler</h1>
                <p>Tüm davetiyelerinizi yönetin ve düzenleyin.</p>
            </div>

            {/* Toolbar */}
            <div className="toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Davetiye ara..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="filter-group">
                    {[
                        { key: 'all', label: 'Tümü' },
                        { key: 'active', label: 'Aktif' },
                        { key: 'draft', label: 'Taslak' },
                    ].map((f) => (
                        <button
                            key={f.key}
                            className={`filter-btn ${filter === f.key ? 'active' : ''}`}
                            onClick={() => setFilter(f.key)}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => navigate('/panel/olustur')}
                >
                    <PlusCircle size={18} />
                    Yeni Oluştur
                </button>
            </div>

            {/* Invitations grid */}
            {filtered.length === 0 ? (
                <div className="empty-state">
                    <Mail size={48} />
                    <h3>Henüz davetiye yok</h3>
                    <p>İlk davetiyenizi oluşturarak başlayın.</p>
                    <button
                        className="btn btn-primary"
                        onClick={() => navigate('/panel/olustur')}
                    >
                        <PlusCircle size={18} />
                        Yeni Davetiye Oluştur
                    </button>
                </div>
            ) : (
                <div className="invitations-grid">
                    <AnimatePresence>
                        {filtered.map((inv) => {
                            const template = getTemplateById(inv.templateId);
                            return (
                                <motion.div
                                    key={inv.id}
                                    className="invitation-card"
                                    layout
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    whileHover={{ y: -4 }}
                                    onClick={() => navigate(`/davetiye/${inv.slug}`)}
                                >
                                    <div className="invitation-card-image">
                                        <div className={`template-preview ${template?.previewClass || ''}`}>
                                            <span className="floral-decor top-left">✿</span>
                                            <div className="preview-names">
                                                {inv.brideName} & {inv.groomName}
                                            </div>
                                            <div className="preview-date">{formatDateTR(inv.date)}</div>
                                            <span className="floral-decor bottom-right">✿</span>
                                        </div>
                                    </div>
                                    <div className="invitation-card-body">
                                        <div className="invitation-card-names">
                                            {inv.brideName} & {inv.groomName}
                                        </div>
                                        <div className="invitation-card-date">
                                            <Calendar size={14} />
                                            {formatDateTR(inv.date)}
                                        </div>
                                        <span className="invitation-card-template">
                                            {template?.name || inv.templateId}
                                        </span>
                                        <div className="invitation-card-footer">
                                            <div className="invitation-card-stats">
                                                <span className="invitation-card-stat">
                                                    <Eye size={14} /> <strong>{inv.views}</strong>
                                                </span>
                                                {inv.hasRsvp && (
                                                    <span className="invitation-card-stat">
                                                        <Users size={14} /> <strong>{inv.rsvpYes}</strong>
                                                    </span>
                                                )}
                                            </div>
                                            <div className="invitation-card-actions">
                                                <button
                                                    className="btn-icon btn-secondary"
                                                    title="Linki Kopyala"
                                                    onClick={(e) => handleCopyUrl(inv.slug, e)}
                                                >
                                                    <Copy size={16} />
                                                </button>
                                                <button
                                                    className="btn-icon btn-secondary"
                                                    title="Görüntüle"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        window.open(`/davetiye/${inv.slug}`, '_blank');
                                                    }}
                                                >
                                                    <ExternalLink size={16} />
                                                </button>
                                                <button
                                                    className="btn-icon btn-danger"
                                                    title="Sil"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteModal(inv.id);
                                                    }}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}

            {/* Delete confirmation modal */}
            <AnimatePresence>
                {deleteModal && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setDeleteModal(null)}
                    >
                        <motion.div
                            className="modal"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h3>Davetiyeyi Sil</h3>
                            </div>
                            <div className="modal-body">
                                <p style={{ color: 'var(--text-secondary)' }}>
                                    Bu davetiyeyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
                                </p>
                            </div>
                            <div className="modal-footer">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setDeleteModal(null)}
                                >
                                    İptal
                                </button>
                                <button className="btn btn-danger" onClick={handleDelete}>
                                    <Trash2 size={16} />
                                    Sil
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
