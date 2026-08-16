import React, { useState, useEffect } from 'react';
import { X, Send, Sparkles, Calendar, Users, DollarSign, MapPin, Mail, Phone, User, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export const EnquiryModal = ({ isOpen, onClose, initialEventType = '', initialPackage = '' }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventType: initialEventType || 'Weddings',
    eventDate: '',
    guestCount: 100,
    package: initialPackage || 'Gold Elegance',
    location: '',
    budget: '$15,000 - $30,000',
    message: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialEventType) setFormData((prev) => ({ ...prev, eventType: initialEventType }));
    if (initialPackage) setFormData((prev) => ({ ...prev, package: initialPackage }));
    if (isOpen) {
      setSuccess(false);
      setErrors({});
    }
  }, [isOpen, initialEventType, initialPackage]);

  if (!isOpen) return null;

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
      errs.phone = 'Please enter a valid phone number';
    }
    if (!formData.eventType) errs.eventType = 'Select an event type';
    if (!formData.eventDate) errs.eventDate = 'Event date is required';
    if (!formData.guestCount || Number(formData.guestCount) < 1) errs.guestCount = 'Valid guest count required';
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
      showToast('Please fix the errors in the form before submitting.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.submitEnquiry(formData);
      if (res.success) {
        setSuccess(true);
        showToast('Enquiry submitted successfully! Our director will contact you shortly.', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to submit enquiry. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="enquiry-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
    >
      <div
        id="enquiry-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 my-8 text-slate-100 max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          id="enquiry-modal-close"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-10 px-4 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-white mb-2">Enquiry Received!</h3>
            <p className="text-slate-300 max-w-md mb-6 text-sm leading-relaxed">
              Thank you, <strong>{formData.name}</strong>. Our senior event architect has received your details for{' '}
              <span className="text-amber-400 font-semibold">{formData.eventType}</span> on{' '}
              <strong>{formData.eventDate}</strong>. We will contact you within 24 business hours.
            </p>
            <button
              id="enquiry-modal-done-btn"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-sm hover:opacity-95 shadow-lg shadow-amber-500/20"
            >
              Done & Close
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Bespoke Event Planning
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-white">Let’s Plan Your Event</h2>
              <p className="text-slate-400 text-sm mt-1">
                Tell us about your celebration and receive a tailored proposal and schedule.
              </p>
            </div>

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
                    id="enquiry-name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Eleanor Vance"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all ${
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
                    id="enquiry-email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. eleanor@example.com"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all ${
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
                    id="enquiry-phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all ${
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
                    id="enquiry-event-type"
                    value={formData.eventType}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  >
                    <option value="Weddings">Wedding Celebration</option>
                    <option value="Corporate">Corporate Gala / Summit</option>
                    <option value="Birthdays">Milestone Birthday</option>
                    <option value="Cultural">Cultural / Music Festival</option>
                    <option value="Engagements">Engagement & Anniversary</option>
                    <option value="Seminars">Seminar & Conference</option>
                    <option value="Baby Showers">Baby Shower / Gender Reveal</option>
                    <option value="Private Parties">Private VIP Dinner / Soirée</option>
                  </select>
                </div>
              </div>

              {/* Event Date & Guests */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" /> Target Event Date *
                  </label>
                  <input
                    type="date"
                    name="eventDate"
                    id="enquiry-event-date"
                    value={formData.eventDate}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                      errors.eventDate ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                    }`}
                  />
                  {errors.eventDate && <p className="text-rose-400 text-xs mt-1">{errors.eventDate}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-amber-400" /> Expected Guests *
                  </label>
                  <input
                    type="number"
                    name="guestCount"
                    id="enquiry-guests"
                    min="1"
                    value={formData.guestCount}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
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
                    id="enquiry-package"
                    value={formData.package}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  >
                    <option value="Silver Essence">Silver Essence (Basic)</option>
                    <option value="Gold Elegance">Gold Elegance (Premium)</option>
                    <option value="Platinum Royal">Platinum Royal (Luxury)</option>
                    <option value="Custom Consultation">Custom / Bespoke Consultation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" /> Event City / Location *
                  </label>
                  <input
                    type="text"
                    name="location"
                    id="enquiry-location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. New York, NY"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                      errors.location ? 'border-rose-500 ring-1 ring-rose-500/50' : 'border-slate-800'
                    }`}
                  />
                  {errors.location && <p className="text-rose-400 text-xs mt-1">{errors.location}</p>}
                </div>
              </div>

              {/* Budget */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-amber-400" /> Estimated Budget
                </label>
                <select
                  name="budget"
                  id="enquiry-budget"
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                >
                  <option value="Under $5,000">Under $5,000</option>
                  <option value="$5,000 - $15,000">$5,000 - $15,000</option>
                  <option value="$15,000 - $30,000">$15,000 - $30,000</option>
                  <option value="$30,000 - $60,000">$30,000 - $60,000</option>
                  <option value="$60,000+">$60,000+ (Ultra Luxury)</option>
                  <option value="Flexible">Flexible / Open for discussion</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Vision & Specific Details (Optional)
                </label>
                <textarea
                  name="message"
                  id="enquiry-message"
                  rows="3"
                  maxLength="1000"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Share your desired theme, preferred venues, musical preferences, or custom requirements..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                ></textarea>
                <div className="text-right text-[11px] text-slate-500 mt-0.5">
                  {formData.message.length} / 1000 characters
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="enquiry-modal-submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-sm hover:opacity-95 shadow-lg shadow-amber-500/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    'Processing...'
                  ) : (
                    <>
                      Submit Enquiry <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
