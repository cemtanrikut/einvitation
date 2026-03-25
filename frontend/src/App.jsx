import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, createContext, useEffect } from 'react';
import api from './api/axios';
import Login from './pages/auth/Login';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardHome from './pages/dashboard/DashboardHome';
import Invitations from './pages/dashboard/Invitations';
import CreateInvitation from './pages/dashboard/CreateInvitation';
import Settings from './pages/dashboard/Settings';
import InvitationView from './pages/invitation/InvitationView';

export const AppContext = createContext();

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
    const [invitations, setInvitations] = useState([]);
    const [toasts, setToasts] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isLoggedIn) {
            fetchInvitations();
        }
    }, [isLoggedIn]);

    const fetchInvitations = async () => {
        try {
            const res = await api.get('/invitations');
            setInvitations(res.data || []);
        } catch (error) {
            console.error('Failed to fetch invitations', error);
            if (error.response?.status === 401) {
                logout();
            }
        }
    };

    const login = (token, userData) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setIsLoggedIn(true);
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsLoggedIn(false);
        setUser(null);
        setInvitations([]);
    };

    const addInvitation = async (invitation) => {
        try {
            setLoading(true);
            const res = await api.post('/invitations', invitation);
            setInvitations((prev) => [res.data, ...prev]);
            return res.data;
        } catch (error) {
            console.error(error);
            addToast('Sunucu hatası: Davetiye oluşturulamadı', 'error');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateInvitation = async (id, updates) => {
        try {
            await api.put(`/invitations/${id}`, updates);
            setInvitations((prev) =>
                prev.map((inv) => (inv.id === id ? { ...inv, ...updates } : inv))
            );
        } catch (error) {
            console.error(error);
            addToast('Sunucu hatası: Güncelleme başarısız', 'error');
        }
    };

    const deleteInvitation = async (id) => {
        try {
            await api.delete(`/invitations/${id}`);
            setInvitations((prev) => prev.filter((inv) => inv.id !== id));
        } catch (error) {
            console.error(error);
            addToast('Sunucu hatası: Silme başarısız', 'error');
        }
    };

    const getInvitationBySlug = (slug) => {
        return invitations.find((inv) => inv.slug === slug);
    };

    const addToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    };

    const contextValue = {
        user,
        isLoggedIn,
        login,
        logout,
        invitations,
        addInvitation,
        updateInvitation,
        deleteInvitation,
        getInvitationBySlug,
        addToast,
        loading,
    };

    return (
        <AppContext.Provider value={contextValue}>
            <BrowserRouter>
                <Routes>
                    {/* Public invitation view */}
                    <Route path="/davetiye/:slug" element={<InvitationView />} />

                    {/* Auth */}
                    <Route
                        path="/giris"
                        element={
                            isLoggedIn ? <Navigate to="/panel" replace /> : <Login />
                        }
                    />

                    {/* Dashboard */}
                    <Route
                        path="/panel"
                        element={
                            isLoggedIn ? <DashboardLayout /> : <Navigate to="/giris" replace />
                        }
                    >
                        <Route index element={<DashboardHome />} />
                        <Route path="davetiyeler" element={<Invitations />} />
                        <Route path="olustur" element={<CreateInvitation />} />
                        <Route path="ayarlar" element={<Settings />} />
                    </Route>

                    {/* Root redirect */}
                    <Route path="/" element={<Navigate to={isLoggedIn ? '/panel' : '/giris'} replace />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>

                {/* Toast notifications */}
                {toasts.length > 0 && (
                    <div className="toast-container">
                        {toasts.map((toast) => (
                            <div key={toast.id} className={`toast toast-${toast.type} animate-slide-in-right`}>
                                {toast.type === 'success' && '✓'}
                                {toast.type === 'error' && '✕'}
                                {toast.type === 'info' && 'ℹ'}
                                {toast.message}
                            </div>
                        ))}
                    </div>
                )}
            </BrowserRouter>
        </AppContext.Provider>
    );
}

export default App;
