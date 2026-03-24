import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Mail, Lock, User } from 'lucide-react';
import api from '../../api';

const LoginPage = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/register';
            const payload = isLogin ? { email, password } : { name, email, password };
            const { data } = await api.post(endpoint, payload);
            localStorage.setItem('token', data.token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Authentication failed. Please check credentials.');
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 -translate-x-1/4"></div>
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px] pointer-events-none translate-y-1/3 translate-x-1/4"></div>

            <div className="glass-panel w-full max-w-md p-8 relative z-10 animate-fade-in shadow-2xl border-primary/20">
                <div className="text-center mb-10 mt-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-primary-dark shadow-xl shadow-primary/30 mb-6 transform hover:rotate-12 hover:scale-105 transition duration-300">
                        <LineChart size={32} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-white tracking-tight">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p className="text-dark-muted mt-3 font-medium text-sm tracking-wide uppercase">Finova Predictive Analytics</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm font-semibold">{error}</div>}
                    <div className="space-y-5">
                        {!isLogin && (
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <User className="text-dark-muted group-focus-within:text-primary transition-colors duration-300" size={20} />
                                </div>
                                <input type="text" required placeholder="Full Name" 
                                    value={name} onChange={(e) => setName(e.target.value)}
                                    className="input-field pl-11 bg-dark-bg/80 border-dark-border/80 focus:border-primary/50 focus:bg-dark-bg" />
                            </div>
                        )}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Mail className="text-dark-muted group-focus-within:text-primary transition-colors duration-300" size={20} />
                            </div>
                            <input type="email" required placeholder="Email Address" 
                                value={email} onChange={(e) => setEmail(e.target.value)}
                                className="input-field pl-11 bg-dark-bg/80 border-dark-border/80 focus:border-primary/50 focus:bg-dark-bg" />
                        </div>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="text-dark-muted group-focus-within:text-primary transition-colors duration-300" size={20} />
                            </div>
                            <input type="password" required placeholder="Password" 
                                value={password} onChange={(e) => setPassword(e.target.value)}
                                className="input-field pl-11 bg-dark-bg/80 border-dark-border/80 focus:border-primary/50 focus:bg-dark-bg" />
                        </div>
                    </div>

                    <button type="submit" className="btn-primary w-full text-lg mt-8 py-3.5">
                        {isLogin ? 'Sign In' : 'Register'}
                    </button>
                </form>

                <div className="mt-8 text-center pb-2">
                    <button onClick={() => setIsLogin(!isLogin)} className="text-dark-muted hover:text-primary-light transition-colors duration-300 text-sm font-medium">
                        {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
