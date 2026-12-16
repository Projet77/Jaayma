import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const WhatsAppFloat = () => {
    const [whatsappNumber, setWhatsappNumber] = useState('221764297495');

    useEffect(() => {
        fetch(`${API}/api/settings`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (data?.whatsappNumber) {
                    setWhatsappNumber(data.whatsappNumber.replace(/\D/g, ''));
                }
            })
            .catch(() => {});
    }, []);

    const message = encodeURIComponent("Bonjour Jaay-Ma ! J'ai une question concernant un article.");
    const url = `https://wa.me/${whatsappNumber}?text=${message}`;

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Discuter sur WhatsApp"
            className="hidden md:flex fixed bottom-6 left-6 z-40 group items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white pl-3.5 pr-4 py-3 rounded-full shadow-xl shadow-emerald-600/25 transition-all duration-300 hover:scale-105 active:scale-95"
        >
            <MessageCircle className="w-5 h-5 fill-white/20" />
            <span className="text-xs font-bold tracking-wide">Aide WhatsApp</span>
        </a>
    );
};

export default WhatsAppFloat;
