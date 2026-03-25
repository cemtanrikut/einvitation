import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Eye, Users, PlusCircle, Calendar, ArrowUpRight } from 'lucide-react';
import { AppContext } from '../../App';
import { formatDateTR, getTemplateById } from '../../data/mockData';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function DashboardHome() {
    const { user, invitations } = useContext(AppContext);
    const navigate = useNavigate();

    const activeInvitations = invitations.filter((i) => (i.status || 'active') === 'active');
    const totalViews = invitations.reduce((sum, i) => sum + (i.views || 0), 0);
    const totalRsvp = invitations.reduce((sum, i) => sum + (i.rsvpYes || 0) + (i.rsvpNo || 0), 0);

    const stats = [
        {
            icon: Mail,
            value: invitations.length,
            label: 'Toplam Davetiye',
            colorClass: 'gold',
        },
        {
            icon: Eye,
            value: activeInvitations.length,
            label: 'Aktif Davetiye',
            colorClass: 'green',
        },
        {
            icon: Eye,
            value: totalViews.toLocaleString('tr-TR'),
            label: 'Toplam Görüntülenme',
            colorClass: 'purple',
        },
        {
            icon: Users,
            value: totalRsvp,
            label: 'Toplam RSVP',
            colorClass: 'pink',
        },
    ];

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            {/* Header */}
            <motion.div className="page-header" variants={itemVariants}>
                <h1>Hoş geldin, {user?.username || user?.name?.split(' ')[0] || 'Admin'} 👋</h1>
                <p>Davetiyelerinizi buradan yönetin ve yeni davetiyeler oluşturun.</p>
            </motion.div>

            {/* Stats */}
            <motion.div className="stats-grid" variants={itemVariants}>
                {stats.map((stat, index) => (
                    <motion.div
                        key={index}
                        className="stat-card"
                        variants={itemVariants}
                    >
                        <div className="stat-card-header">
                            <div className={`stat-card-icon ${stat.colorClass}`}>
                                <stat.icon size={22} />
                            </div>
                        </div>
                        <div className="stat-card-value">{stat.value}</div>
                        <div className="stat-card-label">{stat.label}</div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Quick action */}
            <motion.div variants={itemVariants} style={{ marginBottom: '32px' }}>
                <button
                    className="btn btn-primary btn-lg"
                    onClick={() => navigate('/panel/olustur')}
                    style={{ gap: '10px' }}
                >
                    <PlusCircle size={20} />
                    Yeni Davetiye Oluştur
                </button>
            </motion.div>

            {/* Recent invitations */}
            <motion.div variants={itemVariants}>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '20px',
                    }}
                >
                    <h2
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '22px',
                            fontWeight: 600,
                        }}
                    >
                        Son Davetiyeler
                    </h2>
                    <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => navigate('/panel/davetiyeler')}
                    >
                        Tümünü Gör <ArrowUpRight size={16} />
                    </button>
                </div>

                <div className="invitations-grid">
                    {invitations.slice(0, 3).map((inv) => {
                        const template = getTemplateById(inv.templateId);
                        return (
                            <motion.div
                                key={inv.id}
                                className="invitation-card"
                                variants={itemVariants}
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
                                                <Eye size={14} /> <strong>{inv.views}</strong> görüntülenme
                                            </span>
                                            {inv.hasRsvp && (
                                                <span className="invitation-card-stat">
                                                    <Users size={14} /> <strong>{inv.rsvpYes}</strong> katılım
                                                </span>
                                            )}
                                        </div>
                                        <span className={`badge badge-${inv.status === 'active' ? 'active' : 'draft'}`}>
                                            {inv.status === 'active' ? 'Aktif' : 'Taslak'}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </motion.div>
        </motion.div>
    );
}
