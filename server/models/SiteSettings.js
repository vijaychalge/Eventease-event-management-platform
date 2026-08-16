import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      default: 'EventEase',
    },
    tagline: {
      type: String,
      default: 'Your Event. Our Expertise. Perfectly Planned.',
    },
    description: {
      type: String,
      default: 'Premier event planning & management services tailored for weddings, corporate galas, private celebrations, and cultural festivals.',
    },
    phone: {
      type: String,
      default: '+1 (555) 234-5678',
    },
    email: {
      type: String,
      default: 'hello@eventease.com',
    },
    address: {
      type: String,
      default: '742 Evergreen Terrace, Suite 400, New York, NY 10001',
    },
    logo: {
      type: String,
      default: '',
    },
    heroTitle: {
      type: String,
      default: 'Crafting Unforgettable Moments & Bespoke Celebrations',
    },
    heroSubtitle: {
      type: String,
      default: 'From intimate gatherings to grand luxury galas, we bring your vision to life with precision, creativity, and flawless execution.',
    },
    aboutText: {
      type: String,
      default: 'Founded with a passion for excellence and artistry in hospitality, EventEase has orchestrated over 850+ extraordinary events worldwide.',
    },
    facebook: {
      type: String,
      default: 'https://facebook.com',
    },
    instagram: {
      type: String,
      default: 'https://instagram.com',
    },
    youtube: {
      type: String,
      default: 'https://youtube.com',
    },
    linkedin: {
      type: String,
      default: 'https://linkedin.com',
    },
    twitter: {
      type: String,
      default: 'https://twitter.com',
    },
    stats: {
      eventsOrganized: { type: Number, default: 850 },
      happyClients: { type: Number, default: 1200 },
      yearsExperience: { type: Number, default: 12 },
      teamMembers: { type: Number, default: 45 },
    },
  },
  {
    timestamps: true,
  }
);

const SiteSettings = mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
export default SiteSettings;
