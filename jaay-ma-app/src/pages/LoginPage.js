import React, { useState, useCallback, useEffect } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

const LoginPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const [error, setError] = useState('');

  const redirectUser = useCallback((user) => {
    toast.success(`Bon retour, ${user.name?.split(' ')[0] || 'cher client'} !`);
    if (user.role === 'super-admin') navigate('/dashboard-super-admin');
    else if (user.role === 'admin') navigate('/dashboard-admin');
    else if (user.role === 'vendor') navigate('/dashboard-vendor');
    else navigate('/');
  }, [navigate, toast]);

  const handleLogin = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      const user = await login(loginForm.email, loginForm.password);
      redirectUser(user);
    } catch (err) {
      setError(err.message || 'Identifiants incorrects.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleCallback = useCallback(async (response) => {
    setError('');
    try {
      const user = await loginWithGoogle(response.credential);
      redirectUser(user);
    } catch (err) {
      setError(err.message || 'Erreur lors de la connexion Google.');
    }
  }, [loginWithGoogle, redirectUser]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const initGoogle = () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID.trim(),
          callback: handleGoogleCallback,
        });

        const container = document.getElementById('google-btn-container');
        if (container) {
          window.google.accounts.id.renderButton(container, {
            theme: 'outline',
            size: 'large',
            width: '100%',
            text: 'continue_with'
          });
        }
      }
    };

    if (window.google) {
      initGoogle();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          clearInterval(interval);
          initGoogle();
        }
      }, 300);
      return () => clearInterval(interval);
    }
  }, [handleGoogleCallback]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-12 px-4 flex items-center justify-center animate-fade-in">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-2xl shadow-black/5 border border-neutral-100 overflow-hidden grid grid-cols-1 lg:grid-cols-2">

        {/* Left Column: Image & Branding */}
        <div className="relative hidden lg:block bg-black min-h-[560px]">
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-10" />
          <img
            src="https://images.unsplash.com/photo-1555529733-0e670560f7e1?q=80&w=1600&auto=format&fit=crop"
            alt="Expérience Jaay-Ma"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute bottom-0 left-0 right-0 p-10 z-20 text-white">
            <div className="mb-5 flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
                <span className="text-black font-display font-bold text-xl">J</span>
              </div>
              <span className="font-display font-bold text-2xl tracking-tight">JaayMa.</span>
            </div>
            <h2 className="text-3xl font-display font-bold mb-3 leading-tight">
              La nouvelle ère du shopping au Sénégal.
            </h2>
            <p className="text-neutral-300 text-sm leading-relaxed">
              Suivez vos commandes en temps réel, enregistrez vos favoris ou développez votre boutique en ligne.
            </p>
          </div>
        </div>

        {/* Right Column: Login Form */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="mb-8 text-center lg:text-left">
            <h1 className="text-3xl font-display font-bold text-neutral-950 mb-1.5">Bon retour</h1>
            <p className="text-sm text-neutral-500">Connectez-vous pour accéder à votre espace personnel.</p>
          </div>

          {GOOGLE_CLIENT_ID && (
            <>
              <div className="mb-5 w-full flex justify-center">
                <div id="google-btn-container" className="w-full relative z-10 flex justify-center items-center min-h-[44px]">
                  <span className="w-5 h-5 border-2 border-neutral-300 border-t-black rounded-full animate-spin" />
                </div>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-neutral-100" /></div>
                <div className="relative flex justify-center"><span className="px-3 bg-white text-xs font-bold text-neutral-400">OU</span></div>
              </div>
            </>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-4">
            {error && (
              <div className="p-3.5 bg-red-50 text-red-700 text-sm rounded-xl font-medium border border-red-200 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Adresse Email
              </label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                placeholder="nom@exemple.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-4 py-3 pr-11 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                  aria-label="Afficher le mot de passe"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black hover:bg-neutral-800 text-white py-3.5 rounded-full font-bold text-sm transition-all active:scale-[0.99] flex items-center justify-center gap-2 shadow-lg shadow-black/15 disabled:opacity-60 mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center bg-neutral-50 p-5 rounded-2xl border border-neutral-100">
            <p className="text-neutral-500 mb-3 text-xs font-medium">Vous n'avez pas encore de compte ?</p>
            <button
              onClick={() => navigate('/signup')}
              className="w-full bg-white border border-neutral-200 hover:border-black text-neutral-900 py-2.5 rounded-full font-bold text-sm transition-colors"
            >
              Créer un compte gratuitement
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
