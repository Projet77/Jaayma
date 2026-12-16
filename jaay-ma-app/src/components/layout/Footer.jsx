import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MessageCircle, ShieldCheck, ArrowUpRight } from 'lucide-react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Footer = () => {
    const [settings, setSettings] = useState({
        platformName: 'Jaay-Ma',
        supportEmail: 'support@jaay-ma.sn',
        supportPhone: '+221 76 429 74 95',
        whatsappNumber: '+221 76 429 74 95',
        facebookUrl: 'https://www.facebook.com/profile.php?id=61567527590945',
        instagramUrl: '',
        tiktokUrl: '',
        twitterUrl: '',
    });

    useEffect(() => {
        fetch(`${API}/api/settings`)
            .then(r => r.ok ? r.json() : null)
            .then(data => { if (data) setSettings(prev => ({ ...prev, ...data })); })
            .catch(() => {});
    }, []);

    const whatsappLink = `https://wa.me/${settings.whatsappNumber?.replace(/\D/g, '')}`;

    return (
        <footer className="bg-[#0A0A0A] text-white pt-20 pb-24 md:pb-12 border-t border-white/10">
            <div className="container mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/10">
                    {/* Brand Column */}
                    <div className="md:col-span-5 space-y-5">
                        <Link to="/" className="inline-block">
                            <h2 className="text-3xl font-display font-bold tracking-tight">
                                Jaay<span className="text-primary-500">Ma</span>.
                            </h2>
                        </Link>
                        <p className="text-neutral-400 text-sm leading-relaxed max-w-sm">
                            La marketplace de nouvelle génération au Sénégal. Achetez auprès de vendeurs vérifiés et payez en toute confiance par Wave, Orange Money ou à la livraison.
                        </p>

                        <div className="space-y-2.5 pt-1">
                            {settings.supportPhone && (
                                <a href={`tel:${settings.supportPhone}`} className="flex items-center gap-2.5 text-neutral-300 hover:text-white text-sm transition-colors w-fit">
                                    <Phone className="w-4 h-4 text-neutral-500" />
                                    <span>{settings.supportPhone}</span>
                                </a>
                            )}
                            {settings.supportEmail && (
                                <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-2.5 text-neutral-300 hover:text-white text-sm transition-colors w-fit">
                                    <Mail className="w-4 h-4 text-neutral-500" />
                                    <span>{settings.supportEmail}</span>
                                </a>
                            )}
                        </div>

                        {/* Social Links */}
                        <div className="flex items-center gap-2.5 pt-2">
                            {settings.facebookUrl && (
                                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-blue-600 flex items-center justify-center transition-colors text-sm font-bold"
                                    title="Facebook">
                                    f
                                </a>
                            )}
                            {settings.instagramUrl && (
                                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-pink-600 flex items-center justify-center transition-colors text-xs font-bold"
                                    title="Instagram">
                                    IG
                                </a>
                            )}
                            {settings.tiktokUrl && (
                                <a href={settings.tiktokUrl} target="_blank" rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-neutral-700 flex items-center justify-center transition-colors text-xs font-bold"
                                    title="TikTok">
                                    TT
                                </a>
                            )}
                            {settings.twitterUrl && (
                                <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-sky-500 flex items-center justify-center transition-colors text-xs font-bold"
                                    title="X / Twitter">
                                    X
                                </a>
                            )}
                            {settings.whatsappNumber && (
                                <a href={whatsappLink} target="_blank" rel="noopener noreferrer"
                                    className="h-10 px-4 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center gap-2 transition-colors text-xs font-bold"
                                    title="WhatsApp">
                                    <MessageCircle className="w-4 h-4" />
                                    <span>WhatsApp</span>
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Explorer */}
                    <div className="md:col-span-2">
                        <h4 className="font-display font-bold text-sm uppercase tracking-wider text-white mb-5">Boutique</h4>
                        <ul className="space-y-3 text-neutral-400 text-sm">
                            <li><Link to="/shop" className="hover:text-white transition-colors">Tout le catalogue</Link></li>
                            <li><Link to="/shop?category=Mobile" className="hover:text-white transition-colors">Mobiles</Link></li>
                            <li><Link to="/shop?category=Mode" className="hover:text-white transition-colors">Mode</Link></li>
                            <li><Link to="/shop?category=Audio" className="hover:text-white transition-colors">Audio</Link></li>
                            <li><Link to="/shop?category=Laptop" className="hover:text-white transition-colors">Ordinateurs</Link></li>
                        </ul>
                    </div>

                    {/* Compte & Aide */}
                    <div className="md:col-span-2">
                        <h4 className="font-display font-bold text-sm uppercase tracking-wider text-white mb-5">Mon Compte</h4>
                        <ul className="space-y-3 text-neutral-400 text-sm">
                            <li><Link to="/orders" className="hover:text-white transition-colors">Suivre ma commande</Link></li>
                            <li><Link to="/favorites" className="hover:text-white transition-colors">Mes favoris</Link></li>
                            <li><Link to="/cart" className="hover:text-white transition-colors">Mon panier</Link></li>
                            <li><Link to="/profile" className="hover:text-white transition-colors">Mon profil</Link></li>
                            <li>
                                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                                    <span>Support client</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Paiements acceptés */}
                    <div className="md:col-span-3">
                        <h4 className="font-display font-bold text-sm uppercase tracking-wider text-white mb-5">Paiements Sécurisés</h4>
                        <div className="space-y-2.5">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                                <span className="w-8 h-8 rounded-lg bg-blue-500 text-white font-bold text-xs flex items-center justify-center shrink-0">W</span>
                                <div>
                                    <p className="text-xs font-bold text-white">Wave Sénégal</p>
                                    <p className="text-[11px] text-neutral-400">Paiement instantané</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                                <span className="w-8 h-8 rounded-lg bg-orange-500 text-white font-bold text-xs flex items-center justify-center shrink-0">OM</span>
                                <div>
                                    <p className="text-xs font-bold text-white">Orange Money</p>
                                    <p className="text-[11px] text-neutral-400">Transfert sécurisé</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                                <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                    <ShieldCheck className="w-4 h-4" />
                                </span>
                                <div>
                                    <p className="text-xs font-bold text-white">Paiement à la livraison</p>
                                    <p className="text-[11px] text-neutral-400">Espèces à la réception</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-neutral-500 text-xs">
                    <p>© {new Date().getFullYear()} {settings.platformName}. Tous droits réservés.</p>
                    <div className="flex items-center gap-6">
                        <Link to="/shop" className="hover:text-white transition-colors">Boutique</Link>
                        <Link to="/signup" className="hover:text-white transition-colors">Devenir vendeur</Link>
                        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Contact</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
