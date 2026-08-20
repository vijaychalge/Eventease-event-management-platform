import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Phone, Mail, MapPin, Heart, ArrowUpRight, Facebook, Instagram, Linkedin, Youtube, Twitter } from 'lucide-react';
import { api } from '../../services/api.js';

export const Footer = () => {
  const [settings, setSettings] = useState({
    siteName: 'EventEase',
    tagline: 'Your Event. Our Expertise. Perfectly Planned.',
    phone: '+91 8432302863',
    email: 'vijaychalge@gmail.com',
    address: '742 Evergreen Terrace, Suite 400, New York, NY 10001',
    // facebook: 'https://facebook.com',
    // instagram: 'https://instagram.com',
    // youtube: 'https://youtube.com',
    // linkedin: 'https://linkedin.com',
    // twitter: 'https://twitter.com',
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.getSettings();
        if (res.success && res.data) {
          setSettings((prev) => ({ ...prev, ...res.data }));
        }
      } catch (err) {
        // Fallback defaults remain
      }
    };
    fetchSettings();
  }, []);

  const eventCategories = [
    'Luxury Weddings',
    'Corporate Summits',
    'Milestone Birthdays',
    'Cultural Festivals',
    'Engagements & Galas',
    'Private VIP Dinners',
  ];

  return (
    <footer id="main-site-footer" className="bg-[#070b14] border-t border-slate-800/80 text-slate-400 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/60">
          {/* Col 1 & 2: Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gold-gradient p-0.5 shadow-lg shadow-amber-500/20">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                </div>
              </div>
              <span className="text-2xl font-serif font-bold text-white">
                Event<span className="text-gold-gradient">Ease</span>
              </span>
            </Link>
            <p className="text-slate-300 text-sm italic font-serif">"{settings.tagline}"</p>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              EventEase is an award-winning full-stack event production and management company. We transform landmark
              moments into timeless, flawless celebrations.
            </p>

            {/* Social Icons */}
            {/* <div className="flex items-center gap-3 pt-2">
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram" 
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition-all"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings.facebook && (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition-all"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings.linkedin && (
                <a
                  href={settings.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition-all"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {settings.youtube && (
                <a
                  href={settings.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition-all"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {settings.twitter && (
                <a
                  href={settings.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter / X"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition-all"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
            </div> */}
          </div>

          {/* Col 3: Navigation */}
          <div>
            <h3 className="text-white font-serif font-semibold text-base mb-4 tracking-wide">Explore</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-amber-400 transition-colors">
                  Our Services
                </Link>
              </li>
              <li>
                <Link to="/packages" className="hover:text-amber-400 transition-colors">
                  Packages & Pricing
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-amber-400 transition-colors">
                  Visual Gallery
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-amber-400 transition-colors">
                  About EventEase
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-amber-400 transition-colors">
                  Contact & Enquiries
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Event Types */}
          <div>
            <h3 className="text-white font-serif font-semibold text-base mb-4 tracking-wide">Event Types</h3>
            <ul className="space-y-2.5 text-sm">
              {eventCategories.map((cat) => (
                <li key={cat}>
                  <Link to={`/services?category=${encodeURIComponent(cat.split(' ')[0])}`} className="hover:text-amber-400 transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 5: Direct Contact */}
          <div>
            <h3 className="text-white font-serif font-semibold text-base mb-4 tracking-wide">Studio Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-slate-300">{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`tel:${settings.phone}`} className="text-slate-300 hover:text-amber-400 transition-colors">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`mailto:${settings.email}`} className="text-slate-300 hover:text-amber-400 transition-colors">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} EventEase Event Management LLC. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link to="/admin/login" className="text-slate-500 hover:text-amber-400 transition-colors">
              Organizer Portal
            </Link>
            <span>•</span>
            <Link to="/contact" className="text-slate-500 hover:text-amber-400 transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link to="/contact" className="text-slate-500 hover:text-amber-400 transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};