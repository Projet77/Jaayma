import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, AlertCircle, ShoppingBag, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';

const SignupPage = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const toast = useToast();
    const [signupForm, setSignupForm] = useState({
        prenom: '',
        nom: '',
        email: '',
        password: '',
        confirmPassword: '',
        dateNaissance: '',
        telephone: '',
        adresse: '',
        ville: 'Dakar',
        role: 'client'
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSignup = async () => {
        setError('');
        if (signupForm.password !== signupForm.confirmPassword) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }
        if (signupForm.password.length < 6) {
            setError('Le mot de passe doit contenir au moins 6 caractères.');
            return;
        }

        setIsSubmitting(true);
        try {
            const userData = {
                name: `${signupForm.prenom.trim()} ${signupForm.nom.trim()}`.trim(),
                ...signupForm
            };
            await register(userData);
            toast.success('Compte créé avec succès ! Bienvenue sur Jaay-Ma.');

            if (signupForm.role === 'vendor') navigate('/dashboard-vendor');
            else navigate('/');
        } catch (err) {
            setError(err.message || "Erreur lors de l'inscription.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-12 px-4 flex items-center justify-center animate-fade-in text-neutral-800">
            <div className="max-w-5xl w-full bg-white rounded-3xl shadow-2xl shadow-black/5 border border-neutral-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                {/* Left Column: Image & Branding */}
                <div className="relative hidden lg:block lg:col-span-5 bg-black">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-10" />
                    <img
                        src="https://images.unsplash.com/photo-1573855619003-97b4799dcd8b?q=80&w=1600&auto=format&fit=crop"
                        alt="Rejoindre Jaay-Ma"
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
                            Rejoignez la communauté Jaay-Ma.
                        </h2>
                        <p className="text-neutral-300 text-sm leading-relaxed">
                            Achetez en toute simplicité ou lancez votre boutique en ligne en quelques minutes.
                        </p>
                    </div>
                </div>

                {/* Right Column: Signup Form */}
                <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
                    <div className="mb-6 text-center lg:text-left">
                        <h1 className="text-3xl font-display font-bold text-neutral-950 mb-1.5">Créer un compte</h1>
                        <p className="text-sm text-neutral-500">Complétez vos informations pour démarrer.</p>
                    </div>

                    {error && (
                        <div className="mb-5 p-3.5 bg-red-50 text-red-700 text-sm rounded-xl font-medium border border-red-200 flex items-center gap-2.5">
                            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={(e) => { e.preventDefault(); handleSignup(); }} className="space-y-4">
                        {/* Role Selection first for clarity */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2">
                                Type de compte
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setSignupForm({ ...signupForm, role: 'client' })}
                                    className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                                        signupForm.role === 'client'
                                            ? 'border-black bg-neutral-50'
                                            : 'border-neutral-200 hover:border-neutral-300'
                                    }`}
                                >
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${signupForm.role === 'client' ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-500'}`}>
                                        <ShoppingBag className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-neutral-900">Client</p>
                                        <p className="text-[11px] text-neutral-500">Pour acheter</p>
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSignupForm({ ...signupForm, role: 'vendor' })}
                                    className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                                        signupForm.role === 'vendor'
                                            ? 'border-black bg-neutral-50'
                                            : 'border-neutral-200 hover:border-neutral-300'
                                    }`}
                                >
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${signupForm.role === 'vendor' ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-500'}`}>
                                        <Store className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-neutral-900">Vendeur</p>
                                        <p className="text-[11px] text-neutral-500">Pour vendre</p>
                                    </div>
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Prénom</label>
                                <input
                                    type="text"
                                    value={signupForm.prenom}
                                    onChange={(e) => setSignupForm({ ...signupForm, prenom: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                                    placeholder="Moussa"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Nom</label>
                                <input
                                    type="text"
                                    value={signupForm.nom}
                                    onChange={(e) => setSignupForm({ ...signupForm, nom: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                                    placeholder="Diop"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Email</label>
                                <input
                                    type="email"
                                    value={signupForm.email}
                                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                                    placeholder="nom@exemple.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Téléphone</label>
                                <input
                                    type="tel"
                                    value={signupForm.telephone}
                                    onChange={(e) => setSignupForm({ ...signupForm, telephone: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                                    placeholder="+221 77 123 45 67"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Adresse</label>
                                <input
                                    type="text"
                                    value={signupForm.adresse}
                                    onChange={(e) => setSignupForm({ ...signupForm, adresse: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                                    placeholder="Quartier, Rue..."
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Ville</label>
                                <input
                                    type="text"
                                    value={signupForm.ville}
                                    onChange={(e) => setSignupForm({ ...signupForm, ville: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                                    placeholder="Dakar"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Mot de passe</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={signupForm.password}
                                        onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                                        className="w-full px-4 py-2.5 pr-10 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-all"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">Confirmer</label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={signupForm.confirmPassword}
                                        onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                                        className={`w-full px-4 py-2.5 pr-10 bg-neutral-50 border rounded-xl text-sm font-medium focus:bg-white focus:outline-none transition-all ${
                                            signupForm.confirmPassword && signupForm.password !== signupForm.confirmPassword
                                                ? 'border-red-300 focus:border-red-500'
                                                : 'border-neutral-200 focus:border-black'
                                        }`}
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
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
                                    <span>Création du compte...</span>
                                </>
                            ) : (
                                <>
                                    <span>Créer mon compte</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-neutral-500 text-sm">
                            Vous avez déjà un compte ?{' '}
                            <button
                                onClick={() => navigate('/login')}
                                className="text-black font-bold hover:underline"
                            >
                                Se connecter
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;
