import { Outlet, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useContext } from 'react';
import {
    LayoutDashboard,
    Mail,
    PlusCircle,
    Settings,
    LogOut,
    Menu,
    X,
} from 'lucide-react';
import { AppContext } from '../../App';

const navItems = [
    { path: '/panel', icon: LayoutDashboard, label: 'Ana Panel', end: true },
    { path: '/panel/davetiyeler', icon: Mail, label: 'Davetiyeler' },
    { path: '/panel/olustur', icon: PlusCircle, label: 'Yeni Oluştur' },
    { path: '/panel/ayarlar', icon: Settings, label: 'Ayarlar' },
];

export default function DashboardLayout() {
    const { user, setIsLoggedIn } = useContext(AppContext);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        setIsLoggedIn(false);
    };

    return (
        <div className="dashboard-layout">
            {/* Mobile menu button */}
            <button
                className="mobile-menu-btn"
                onClick={() => setSidebarOpen(!sidebarOpen)}
            >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Sidebar overlay for mobile */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        className="sidebar-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <h2>e-Davetiye</h2>
                    <span>Yönetim Paneli</span>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `nav-item ${isActive ? 'active' : ''}`
                            }
                            onClick={() => setSidebarOpen(false)}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-avatar">{user.avatar}</div>
                        <div className="sidebar-user-info">
                            <h4>{user?.username || 'Admin'}</h4>
                            <p>{user?.email || 'admin@e-davetiye.com'}</p>
                        </div>
                    </div>
                    <button
                        className="nav-item"
                        onClick={handleLogout}
                        style={{ marginTop: '8px', width: '100%', color: 'var(--error)' }}
                    >
                        <LogOut size={20} />
                        Çıkış Yap
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
