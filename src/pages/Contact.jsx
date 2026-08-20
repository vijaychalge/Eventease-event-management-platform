import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  User,
  Calendar,
  Users,
  DollarSign,
} from 'lucide-react';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export const Contact = () => {
  const { showToast } = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventType: 'Weddings',
    eventDate: '',
    guestCount: 150,
    package: 'Gold Elegance',
    location: '',
    budget: '$15,000 - $30,000',
    message: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.getSettings();
        if (res.success) setSettings(res.data);
      } catch (err) {
        console.warn('Failed to load settings:', err.message);
      }
    };
    fetchSettings();
  }, []);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errs.email = 'Please provide a valid email';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Phone number is required';
    } else if (formData.phone.trim().length < 7) {
      errs.phone = 'Valid phone number required';
    }
    if (!formData.eventType) errs.eventType = 'Select an event type';
    if (!formData.eventDate) errs.eventDate = 'Event date is required';
    if (!formData.guestCount || Number(formData.guestCount) < 1) errs.guestCount = 'Guest count must be at least 1';
    if (!formData.location.trim()) errs.location = 'Event city/location is required';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the errors indicated in the enquiry form.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.submitEnquiry(formData);
      if (res.success) {
        setSubmitted(true);
        showToast('Enquiry successfully submitted! Our coordinator will contact you shortly.', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to submit enquiry. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      eventType: 'Weddings',
      eventDate: '',
      guestCount: 150,
      package: 'Gold Elegance',
      location: '',
      budget: '$15,000 - $30,000',
      message: '',
    });
    setSubmitted(false);
    setErrors({});
  };

  const faqs = [
    {
      q: 'How far in advance should we book EventEase?',
      a: 'For weddings and large corporate summits, we recommend reaching out 6 to 12 months in advance to secure preferred venues and dates. For birthdays and private dinners, 4 to 8 weeks is typically sufficient.',
    },
    {
      q: 'Can we customize the features in the standard packages?',
      a: 'Absolutely! Our packages (Silver, Gold, Platinum) serve as foundational blueprints. We frequently add custom floral installations, celebrity performers, or tailored lighting rigs based on your exact vision.',
    },
    {
      q: 'Do you manage destination and international celebrations?',
      a: 'Yes, our production crew has orchestrated destination weddings and luxury corporate retreats across Italy, France, Greece, the Caribbean, and throughout North America.',
    },
    {
      q: 'What happens after I submit this enquiry form?',
      a: 'A dedicated event director reviews your dates, guest count, and requirements, and contacts you within 24 business hours with an initial consultation invite and preliminary pricing overview.',
    },
  ];

  return (
    <div id="contact-page-root" className="min-h-screen pt-28 pb-24">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" /> Start the Conversation
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mb-4">
          Connect With EventEase
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
          Submit your celebration details below or reach out to our studio directly. We look forward to crafting
          something truly exceptional together.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Direct Info Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6 shadow-xl backdrop-blur-md">
              <h3 className="text-2xl font-serif font-bold text-white">Event Studio & Offices</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Our design studio is open for private consultations by appointment. Enjoy custom culinary tastings and
                3D floorplan previews.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Address</span>
                    <p className="text-sm text-slate-200 mt-0.5">
                      {settings?.address || '742 Evergreen Terrace, Suite 400, New York, NY 10001'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Direct Phone</span>
                    <a
                      href={`tel:${settings?.phone || '+91 8432302863'}`}
                      className="text-sm text-slate-200 hover:text-amber-400 transition-colors mt-0.5 block"
                    >
                      {settings?.phone || '+91 8432302863'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Email Inquiries</span>
                    <a
                      href={`mailto:${settings?.email || 'vijaychalge@gmail.com'}`}
                      className="text-sm text-slate-200 hover:text-amber-400 transition-colors mt-0.5 block"
                    >
                      {settings?.email || 'vijaychalge@gmail.com'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Studio Hours</span>
                    <p className="text-sm text-slate-200 mt-0.5">Mon – Sat: 9:00 AM – 7:00 PM EST</p>
                    <p className="text-xs text-slate-400">Sunday: Private Event Execution Only</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Full Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl relative">
              {submitted ? (
                <div className="text-center py-12 px-4 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <h3 className="text-3xl font-serif font-bold text-white mb-3">Enquiry Submitted Successfully!</h3>
                  <p className="text-slate-300 max-w-md mb-8 text-sm sm:text-base leading-relaxed font-light">
                    Thank you for reaching out to <strong>EventEase</strong>. A senior event director has received your
                    request for <strong>{formData.eventType}</strong> on <strong>{formData.eventDate}</strong> and is
                    preparing an initial proposal.
                  </p>
                  <button
                    onClick={handleReset}
                    className="px-8 py-3.5 rounded-full bg-gold-gradient text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 hover:opacity-95"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <div>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-2">
                    Submit an Event Enquiry
                  </h3>
                  <p className="text-slate-400 text-xs sm:text-sm mb-8 font-light">
                    Fill in the form below to receive a detailed breakdown, timeline estimate, and availability check.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    {/* Name & Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-amber-400" /> Full Name *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="e.g. Katherine & Liam"
                          className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                            errors.name ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                          }`}
                        />
                        {errors.name && <p className="text-rose-400 text-xs mt-1">{errors.name}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-amber-400" /> Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="e.g. katherine@example.com"
                          className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                            errors.email ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                          }`}
                        />
                        {errors.email && <p className="text-rose-400 text-xs mt-1">{errors.email}</p>}
                      </div>
                    </div>

                    {/* Phone & Event Type */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-amber-400" /> Phone Number *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+1 (555) 000-0000"
                          className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                            errors.phone ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                          }`}
                        />
                        {errors.phone && <p className="text-rose-400 text-xs mt-1">{errors.phone}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Event Type *
                        </label>
                        <select
                          name="eventType"
                          value={formData.eventType}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                        >
                          <option value="Weddings">Wedding Celebration</option>
                          <option value="Corporate">Corporate Gala / Summit</option>
                          <option value="Birthdays">Milestone Birthday</option>
                          <option value="Cultural">Cultural / Music Festival</option>
                          <option value="Engagements">Engagement & Anniversary</option>
                          <option value="Seminars">Seminar & Academic Conference</option>
                          <option value="Baby Showers">Baby Shower / Gender Reveal</option>
                          <option value="Private Parties">Private VIP Dinner / Soirée</option>
                        </select>
                      </div>
                    </div>

                    {/* Date & Guests */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-amber-400" /> Target Event Date *
                        </label>
                        <input
                          type="date"
                          name="eventDate"
                          value={formData.eventDate}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                            errors.eventDate ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                          }`}
                        />
                        {errors.eventDate && <p className="text-rose-400 text-xs mt-1">{errors.eventDate}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-amber-400" /> Expected Guest Count *
                        </label>
                        <input
                          type="number"
                          name="guestCount"
                          min="1"
                          value={formData.guestCount}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                            errors.guestCount ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                          }`}
                        />
                        {errors.guestCount && <p className="text-rose-400 text-xs mt-1">{errors.guestCount}</p>}
                      </div>
                    </div>

                    {/* Package & Location */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          Preferred Package
                        </label>
                        <select
                          name="package"
                          value={formData.package}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                        >
                          <option value="Silver Essence">Silver Essence (Basic)</option>
                          <option value="Gold Elegance">Gold Elegance (Premium)</option>
                          <option value="Platinum Royal">Platinum Royal (Luxury)</option>
                          <option value="Custom Consultation">Custom / Bespoke Consultation</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" /> Event City / Venue *
                        </label>
                        <input
                          type="text"
                          name="location"
                          value={formData.location}
                          onChange={handleChange}
                          placeholder="e.g. Manhattan, NY or Napa Valley"
                          className={`w-full px-4 py-3 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                            errors.location ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                          }`}
                        />
                        {errors.location && <p className="text-rose-400 text-xs mt-1">{errors.location}</p>}
                      </div>
                    </div>

                    {/* Budget */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-amber-400" /> Estimated Production Budget
                      </label>
                      <select
                        name="budget"
                        value={formData.budget}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                      >
                        <option value="Under $5,000">Under $5,000</option>
                        <option value="$5,000 - $15,000">$5,000 - $15,000</option>
                        <option value="$15,000 - $30,000">$15,000 - $30,000</option>
                        <option value="$30,000 - $60,000">$30,000 - $60,000</option>
                        <option value="$60,000+">$60,000+ (High Luxury)</option>
                        <option value="Flexible">Flexible / Open for discussion</option>
                      </select>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Vision & Additional Notes
                      </label>
                      <textarea
                        name="message"
                        rows="4"
                        maxLength="1500"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us about your inspirations, color palettes, stage requirements, or dietary needs..."
                        className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                      ></textarea>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      id="contact-submit-btn"
                      disabled={loading}
                      className="w-full py-4 rounded-xl bg-gold-gradient text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
                    >
                      {loading ? (
                        'Securing Details...'
                      ) : (
                        <>
                          Send Event Enquiry <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Frequently Asked
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
            Common Planning Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden transition-all"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 text-sm font-semibold text-white hover:text-amber-400 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-amber-400 shrink-0 transition-transform duration-300 ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed font-light border-t border-slate-800/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};