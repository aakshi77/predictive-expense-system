import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Receipt, LineChart, LogOut } from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Tracker', path: '/tracker', icon: Receipt },
        { name: 'Analytics', path: '/analytics', icon: LineChart },
    ];

    if (location.pathname === '/login') return null; // Hide sidebar on login page

    return (
        <aside className="w-64 h-screen bg-dark-card/80 backdrop-blur-xl border-r border-dark-border flex flex-col pt-8 z-20">
            <div className="px-8 pb-8 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30 transform hover:scale-110 transition duration-300">
                    <LineChart size={20} className="text-white" />
                </div>
                <h1 className="text-2xl font-black text-white tracking-tight">Finova</h1>
            </div>
            <nav className="flex-1 px-4 space-y-2">
                {navItems.map(item => {
                    const active = location.pathname === item.path;
                    return (
                        <Link key={item.path} to={item.path} 
                            className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 ${active ? 'bg-primary/20 text-primary-light font-semibold shadow-inner' : 'text-dark-muted hover:bg-dark-border hover:text-white'}`}>
                            <item.icon size={20} className={active ? 'text-primary-light' : ''} />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>
            <div className="p-4 border-t border-dark-border">
                <button 
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-dark-muted hover:bg-accent-danger/10 hover:text-accent-danger transition-all duration-300">
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </aside>
    );
};

const Layout = ({ children }) => {
    return (
        <div className="flex h-screen bg-dark-bg text-dark-text overflow-hidden selection:bg-primary/30">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-1 relative">
                {/* Decorative background glows */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/3 opacity-70"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[150px] pointer-events-none translate-y-1/3 -translate-x-1/4 opacity-60"></div>
                
                <div className="relative z-10 h-full w-full p-8 animate-fade-in">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
