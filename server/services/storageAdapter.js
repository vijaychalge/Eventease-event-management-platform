import bcrypt from 'bcryptjs';
import { isMongoConnected } from '../config/db.js';
import Admin from '../models/Admin.js';
import Service from '../models/Service.js';
import Package from '../models/Package.js';
import Gallery from '../models/Gallery.js';
import Enquiry from '../models/Enquiry.js';
import Testimonial from '../models/Testimonial.js';
import SiteSettings from '../models/SiteSettings.js';

// Default initial data for in-memory fallback
const initialServices = [
  {
    _id: 'srv_1',
    title: 'Luxury Wedding Planning',
    slug: 'luxury-wedding-planning',
    category: 'Weddings',
    description: 'Bespoke end-to-end wedding design, destination curation, bridal hospitality, thematic decor, and day-of orchestration.',
    features: [
      'Complete Venue Selection & Styling',
      'Catering & Custom Menu Design',
      'Bridal & Groom Concierge',
      'Floral & Lighting Choreography',
      'Guest Hospitality & Logistics',
    ],
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    icon: 'HeartHandshake',
    startingPrice: 4999,
    active: true,
    order: 1,
  },
  {
    _id: 'srv_2',
    title: 'Corporate Galas & Summits',
    slug: 'corporate-galas-summits',
    category: 'Corporate',
    description: 'High-impact corporate conferences, annual award galas, brand launches, and executive hospitality with flawless AV integration.',
    features: [
      'State-of-the-art AV & Stage Production',
      'Keynote & VIP Speaker Handling',
      'Branded Environmental Design',
      'Hybrid / Live Streaming Setup',
      'Delegate Check-in & RFID Badging',
    ],
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    icon: 'Briefcase',
    startingPrice: 3499,
    active: true,
    order: 2,
  },
  {
    _id: 'srv_3',
    title: 'Milestone Birthday Celebrations',
    slug: 'milestone-birthdays',
    category: 'Birthdays',
    description: 'Unforgettable themed birthdays, Sweet 16s, 30th/50th jubilee bashes with custom decor, DJ, cake artistry, and photobooths.',
    features: [
      'Custom Thematic Architecture & Backdrops',
      'Live DJ, Sound & Dynamic Lighting',
      'Artisanal Cake & Dessert Bars',
      'Interactive 360 Photobooths',
      'Signature Mixology & Cocktail Bar',
    ],
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
    icon: 'Cake',
    startingPrice: 1899,
    active: true,
    order: 3,
  },
  {
    _id: 'srv_4',
    title: 'Cultural & Festive Extravaganzas',
    slug: 'cultural-festivals',
    category: 'Cultural',
    description: 'Vibrant cultural festivals, traditional galas, community celebrations, and musical concerts with authentic artistic curation.',
    features: [
      'Authentic Cultural Stage Decor',
      'Artist & Performer Management',
      'Crowd Safety & Permitting',
      'Traditional Culinary Stalls',
      'Grand Fireworks & Visual FX',
    ],
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80',
    icon: 'Sparkles',
    startingPrice: 2899,
    active: true,
    order: 4,
  },
  {
    _id: 'srv_5',
    title: 'Engagement & Anniversary Galas',
    slug: 'engagements-anniversaries',
    category: 'Engagements',
    description: 'Romantic, intimate, and scenic engagement proposals and silver/golden jubilee anniversary celebrations.',
    features: [
      'Scenic Romantic Ambience',
      'Acoustic Live Music Band',
      'Custom Candlelit Floral Aisles',
      'Cinematic 4K Videography',
      'Champagne & Gourmet Dinner',
    ],
    image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    icon: 'Wine',
    startingPrice: 2199,
    active: true,
    order: 5,
  },
  {
    _id: 'srv_6',
    title: 'Seminars & Academic Conferences',
    slug: 'seminars-conferences',
    category: 'Seminars',
    description: 'Structured educational symposiums, university summits, and professional workshops with seamless schedule coordination.',
    features: [
      'Acoustics & Microphones Management',
      'Digital Registration Portals',
      'Catered Executive Luncheons',
      'Presenter Presentation Management',
      'Post-Event Digital Archives',
    ],
    image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
    icon: 'Presentation',
    startingPrice: 1999,
    active: true,
    order: 6,
  },
  {
    _id: 'srv_7',
    title: 'Baby Showers & Gender Reveals',
    slug: 'baby-showers',
    category: 'Baby Showers',
    description: 'Charming pastel decor, delightful games, gourmet afternoon tea, and magical reveal moments for expecting parents.',
    features: [
      'Whimsical Balloon Art & Backdrops',
      'Themed Dessert Tables',
      'Interactive Party Games & Prizes',
      'Smoke/Confetti Reveal FX',
      'Custom Keepsake Favors',
    ],
    image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
    icon: 'Baby',
    startingPrice: 1499,
    active: true,
    order: 7,
  },
  {
    _id: 'srv_8',
    title: 'Private VIP Dinners & Soirées',
    slug: 'private-vip-dinners',
    category: 'Private Parties',
    description: 'Exclusive private chef dinners, rooftop cocktail parties, and luxury estate gatherings with high privacy standards.',
    features: [
      'Michelin-Trained Private Chefs',
      'Sommelier Wine Pairings',
      'Discreet White-Glove Butler Service',
      'Ambient String Quartet / Saxophone',
      'Full Security & Privacy Protocol',
    ],
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
    icon: 'Utensils',
    startingPrice: 2599,
    active: true,
    order: 8,
  },
];

const initialPackages = [
  {
    _id: 'pkg_1',
    name: 'Silver Essence',
    tier: 'Basic',
    tagline: 'Ideal for intimate family gatherings, milestone birthdays & boutique parties.',
    description: 'A well-rounded essential package providing core venue setup, sound, lighting, and dedicated coordinator.',
    price: 1899,
    currency: '$',
    duration: 'Up to 5 Hours',
    eventType: 'Birthdays, Anniversaries & Intimate Events',
    guestRange: 'Up to 75 Guests',
    features: [
      'Dedicated Event Coordinator on-site',
      'Custom Entrance Arch & Welcome Backdrop',
      'Professional DJ & Audio Sound System',
      'Ambient LED Uplighting (12 Fixtures)',
      'Digital Photo Booth with Instant Sharing',
      '4-Hour Event Timeline Management',
      'Standard Table Linen & Centerpieces',
    ],
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
    featured: false,
    popular: false,
    active: true,
  },
  {
    _id: 'pkg_2',
    name: 'Gold Elegance',
    tier: 'Premium',
    tagline: 'Our most popular choice for grand weddings, galas & premier corporate conferences.',
    description: 'Comprehensive planning with bespoke thematic design, staging, multimedia AV, gourmet catering coordination, and photography.',
    price: 4499,
    currency: '$',
    duration: 'Full Day (Up to 10 Hours)',
    eventType: 'Weddings, Corporate Galas & Grand Receptions',
    guestRange: '75 to 300 Guests',
    features: [
      'Lead Event Director + 3 Assistant Coordinators',
      'Custom Thematic Stage, Truss & Floral Arch',
      'Concert-Grade Sound & Intelligent Moving Head Lights',
      'Professional 4K Video & Candid Photography Team',
      '360 Glamour Video Booth + Props',
      'Full Vendor Management & Catering Coordination',
      'Custom Printed Menus, Seating Charts & Signage',
      'Rehearsal & Day-of Timeline Supervision',
    ],
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    featured: true,
    popular: true,
    active: true,
  },
  {
    _id: 'pkg_3',
    name: 'Platinum Royal',
    tier: 'Luxury',
    tagline: 'The ultimate luxury experience for VIP galas, destination weddings & celebrity soirees.',
    description: 'Pure luxury and zero-compromise production. White-glove concierge, celebrity artist booking, drone coverage, and exotic floral artistry.',
    price: 9999,
    currency: '$',
    duration: 'Multi-Day / Unlimited Hours',
    eventType: 'Luxury Weddings, Summits & VIP Galas',
    guestRange: '300+ Guests / Unlimited',
    features: [
      'Master Event Producer + Full Production Crew',
      'Bespoke Architectural Decor, Draping & Kinetic Chandelier',
      'Concert Sound, Laser FX & Cold Spark Pyrotechnics',
      'Cinematic Drone + Multi-Cam Live Broadcast Team',
      'Artist, Celebrity & VIP Talent Booking Concierge',
      'Complete Guest Hospitality, Airport & Hotel Fleet Logistics',
      'Michelin-style Food & Wine Sommelier Experience',
      'Post-Event Edited Feature Film + Leatherbound Album',
    ],
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    featured: true,
    popular: false,
    active: true,
  },
];

const initialGallery = [
  {
    _id: 'gal_1',
    title: 'The Starlight Ballroom Gala',
    category: 'Weddings',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    description: 'Romantic floral arch and candlelit tablescape for 250 guests.',
    eventDate: 'June 2026',
    location: 'Metropolitan Club, New York',
    featured: true,
    active: true,
  },
  {
    _id: 'gal_2',
    title: 'Global Tech Leadership Summit',
    category: 'Corporate',
    imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    description: 'Keynote stage design with curved ultra-HD LED displays and hybrid streaming.',
    eventDate: 'May 2026',
    location: 'Moscone Center, San Francisco',
    featured: true,
    active: true,
  },
  {
    _id: 'gal_3',
    title: 'Golden Sunset Terrace Jubilee',
    category: 'Birthdays',
    imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
    description: 'Chic 40th birthday soiree with acoustic jazz and custom mixology.',
    eventDate: 'April 2026',
    location: 'Skyline Terrace, Miami',
    featured: true,
    active: true,
  },
  {
    _id: 'gal_4',
    title: 'Botanical Garden Crystal Pavilions',
    category: 'Decorations',
    imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    description: 'Suspended wisteria florals and warm Edison fairy lights.',
    eventDate: 'July 2026',
    location: 'Botanical Gardens, Austin',
    featured: true,
    active: true,
  },
  {
    _id: 'gal_5',
    title: 'Symphony Under The Stars',
    category: 'Cultural',
    imageUrl: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80',
    description: 'Annual cultural heritage concert with classical orchestra and laser projection.',
    eventDate: 'March 2026',
    location: 'Millennium Park, Chicago',
    featured: false,
    active: true,
  },
  {
    _id: 'gal_6',
    title: 'Modern Architecture Design Awards',
    category: 'Corporate',
    imageUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
    description: 'Minimalist geometric staging with crystal trophies and live broadcast.',
    eventDate: 'February 2026',
    location: 'Lincoln Center, New York',
    featured: false,
    active: true,
  },
  {
    _id: 'gal_7',
    title: 'Rose Gold Enchanted Baby Shower',
    category: 'Baby Showers',
    imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
    description: 'Delicate pastel balloon clouds with custom dessert showcase.',
    eventDate: 'May 2026',
    location: 'The Palm House, Dallas',
    featured: false,
    active: true,
  },
  {
    _id: 'gal_8',
    title: 'Secret Vineyard Estate Engagement',
    category: 'Engagements',
    imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
    description: 'Candlelit vineyard walkway and private acoustic cello serenade.',
    eventDate: 'June 2026',
    location: 'Napa Valley, California',
    featured: true,
    active: true,
  },
];

const initialTestimonials = [
  {
    _id: 'test_1',
    name: 'Elena & Marcus Vance',
    designation: 'Newlyweds',
    companyOrEvent: 'Destination Wedding in Santorini',
    message: 'EventEase transformed our dream into pure magic! From the breathtaking floral designs to managing 180 guests arriving internationally, every single moment ran like clockwork. We could genuinely relax and cherish our day.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    active: true,
  },
  {
    _id: 'test_2',
    name: 'David Harrington',
    designation: 'VP of Marketing',
    companyOrEvent: 'Apex Global Tech Summit',
    message: 'We hired EventEase for our 3-day annual developer conference with 1,200 attendees. Their technical precision, stage aesthetics, and AV coordination exceeded our highest executive benchmarks. Outstanding team!',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    active: true,
  },
  {
    _id: 'test_3',
    name: 'Sophia Chen-Reynolds',
    designation: 'Host & Mother of the Bride',
    companyOrEvent: 'Silver Jubilee Gala & Reception',
    message: 'The attention to detail was unbelievable. The lighting, table arrangements, gourmet food curation, and the warm hospitality team made every guest feel like royalty. EventEase is in a league of their own.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    active: true,
  },
];

const initialEnquiries = [
  {
    _id: 'enq_1',
    name: 'Victoria Sterling',
    email: 'victoria.sterling@example.com',
    phone: '+1 (555) 389-1029',
    eventType: 'Weddings',
    eventDate: '2026-11-14',
    guestCount: 220,
    package: 'Gold Elegance',
    location: 'New York, NY',
    budget: '$30,000 - $50,000',
    message: 'We are planning our autumn wedding reception in Manhattan and would love end-to-end planning with custom florals and live entertainment.',
    status: 'New',
    adminNotes: 'Initial contact scheduled for Monday 10am.',
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'enq_2',
    name: 'Alexander Ross',
    email: 'a.ross@cloudtechcorp.com',
    phone: '+1 (555) 774-8821',
    eventType: 'Corporate',
    eventDate: '2026-12-05',
    guestCount: 450,
    package: 'Platinum Royal',
    location: 'Austin, TX',
    budget: '$50,000+',
    message: 'Looking for a complete production agency for our annual partner awards dinner with keynote stage and live broadcast.',
    status: 'Contacted',
    adminNotes: 'Proposal deck sent to marketing director.',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    _id: 'enq_3',
    name: 'Gabriella Morales',
    email: 'gabriella.m@example.com',
    phone: '+1 (555) 912-4433',
    eventType: 'Birthdays',
    eventDate: '2026-09-20',
    guestCount: 65,
    package: 'Silver Essence',
    location: 'Miami, FL',
    budget: '$5,000 - $10,000',
    message: 'Planning a milestone 30th birthday on a private rooftop terrace. Interested in DJ setup, signature cocktails, and photography.',
    status: 'In Progress',
    adminNotes: 'Venue confirmed at Highline Terrace.',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

let initialSettings = {
  _id: 'settings_1',
  siteName: 'EventEase',
  tagline: 'Your Event. Our Expertise. Perfectly Planned.',
  description: 'Premier event planning & management services tailored for weddings, corporate galas, private celebrations, and cultural festivals.',
  phone: '+1 (555) 234-5678',
  email: 'hello@eventease.com',
  address: '742 Evergreen Terrace, Suite 400, New York, NY 10001',
  logo: '',
  heroTitle: 'Crafting Unforgettable Moments & Bespoke Celebrations',
  heroSubtitle: 'From intimate gatherings to grand luxury galas, we bring your vision to life with precision, creativity, and flawless execution.',
  aboutText: 'Founded with a passion for excellence and artistry in hospitality, EventEase has orchestrated over 850+ extraordinary events worldwide. Our dedicated team of planners, designers, and production engineers ensure every celebration is a timeless masterpiece.',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  youtube: 'https://youtube.com',
  linkedin: 'https://linkedin.com',
  twitter: 'https://twitter.com',
  stats: {
    eventsOrganized: 850,
    happyClients: 1200,
    yearsExperience: 12,
    teamMembers: 45,
  },
};

// In-Memory Data Collections
const memoryStore = {
  admins: [],
  services: [...initialServices],
  packages: [...initialPackages],
  gallery: [...initialGallery],
  testimonials: [...initialTestimonials],
  enquiries: [...initialEnquiries],
  settings: { ...initialSettings },
};

// Initialize default admin
const initDefaultAdmin = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL !== 'YOUR_ADMIN_EMAIL')
    ? process.env.ADMIN_EMAIL.toLowerCase()
    : 'adminviju@gmail.com';
  const adminPassword = (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD !== 'YOUR_ADMIN_PASSWORD')
    ? process.env.ADMIN_PASSWORD
    : 'vijuChalge123';

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  memoryStore.admins = [
    {
      _id: 'admin_1',
      id: 'admin_1',
      name: 'Viju Chalge (Admin)',
      email: 'adminviju@gmail.com',
      password: hashedPassword,
      role: 'superadmin',
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'admin_2',
      id: 'admin_2',
      name: 'EventEase Administrator',
      email: 'admin@eventease.com',
      password: hashedPassword,
      role: 'superadmin',
      createdAt: new Date().toISOString(),
    },
  ];
};

initDefaultAdmin();

export const StorageAdapter = {
  // ADMINS
  async findAdminByEmail(email) {
    if (!email) return null;
    const cleanEmail = String(email).trim().toLowerCase();

    if (isMongoConnected()) {
      let admin = await Admin.findOne({ email: cleanEmail });
      if (!admin && (cleanEmail === 'adminviju@gmail.com' || cleanEmail === 'admin@eventease.com')) {
        const defaultPassword = process.env.ADMIN_PASSWORD || 'vijuChalge123';
        try {
          admin = await Admin.create({
            name: cleanEmail === 'adminviju@gmail.com' ? 'Viju Chalge (Admin)' : 'EventEase Administrator',
            email: cleanEmail,
            password: defaultPassword,
            role: 'superadmin',
          });
        } catch (e) {
          // In case already created concurrently
          admin = await Admin.findOne({ email: cleanEmail });
        }
      }
      return admin;
    }

    if (!memoryStore.admins || memoryStore.admins.length === 0) {
      await initDefaultAdmin();
    }
    let found = memoryStore.admins.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!found && (cleanEmail === 'adminviju@gmail.com' || cleanEmail === 'admin@eventease.com')) {
      await initDefaultAdmin();
      found = memoryStore.admins.find((a) => a.email.toLowerCase() === cleanEmail);
    }
    return found || null;
  },

  async findAdminById(id) {
    if (!id) return null;
    if (isMongoConnected()) {
      return await Admin.findById(id).select('-password');
    }
    let admin = memoryStore.admins.find((a) => a._id === id || a.id === id);
    if (!admin && (id === 'admin_1' || id === 'admin_demo_1')) {
      return {
        _id: 'admin_1',
        id: 'admin_1',
        name: 'Viju Chalge (Admin)',
        email: 'adminviju@gmail.com',
        role: 'superadmin',
      };
    }
    if (!admin) return null;
    const { password, ...rest } = admin;
    return rest;
  },

  async createAdmin(data) {
    if (isMongoConnected()) {
      return await Admin.create(data);
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const newAdmin = {
      _id: `admin_${Date.now()}`,
      ...data,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      role: data.role || 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.admins.push(newAdmin);
    return newAdmin;
  },

  // SERVICES
  async getServices(filter = {}) {
    if (isMongoConnected()) {
      return await Service.find(filter).sort({ order: 1, createdAt: -1 });
    }
    return memoryStore.services
      .filter((s) => {
        if (filter.active !== undefined && s.active !== filter.active) return false;
        if (filter.category && s.category.toLowerCase() !== filter.category.toLowerCase()) return false;
        return true;
      })
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  },

  async getServiceById(id) {
    if (isMongoConnected()) {
      return await Service.findById(id);
    }
    return memoryStore.services.find((s) => s._id === id) || null;
  },

  async createService(data) {
    if (isMongoConnected()) {
      return await Service.create(data);
    }
    const newService = {
      _id: `srv_${Date.now()}`,
      ...data,
      active: data.active !== undefined ? data.active : true,
      order: data.order || memoryStore.services.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.services.push(newService);
    return newService;
  },

  async updateService(id, data) {
    if (isMongoConnected()) {
      return await Service.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }
    const index = memoryStore.services.findIndex((s) => s._id === id);
    if (index === -1) return null;
    memoryStore.services[index] = {
      ...memoryStore.services[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return memoryStore.services[index];
  },

  async deleteService(id) {
    if (isMongoConnected()) {
      return await Service.findByIdAndDelete(id);
    }
    const index = memoryStore.services.findIndex((s) => s._id === id);
    if (index === -1) return null;
    const deleted = memoryStore.services.splice(index, 1);
    return deleted[0];
  },

  // PACKAGES
  async getPackages(filter = {}) {
    if (isMongoConnected()) {
      return await Package.find(filter).sort({ price: 1 });
    }
    return memoryStore.packages
      .filter((p) => {
        if (filter.active !== undefined && p.active !== filter.active) return false;
        if (filter.featured !== undefined && p.featured !== filter.featured) return false;
        return true;
      })
      .sort((a, b) => a.price - b.price);
  },

  async getPackageById(id) {
    if (isMongoConnected()) {
      return await Package.findById(id);
    }
    return memoryStore.packages.find((p) => p._id === id) || null;
  },

  async createPackage(data) {
    if (isMongoConnected()) {
      return await Package.create(data);
    }
    const newPackage = {
      _id: `pkg_${Date.now()}`,
      ...data,
      active: data.active !== undefined ? data.active : true,
      featured: Boolean(data.featured),
      popular: Boolean(data.popular),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.packages.push(newPackage);
    return newPackage;
  },

  async updatePackage(id, data) {
    if (isMongoConnected()) {
      return await Package.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }
    const index = memoryStore.packages.findIndex((p) => p._id === id);
    if (index === -1) return null;
    memoryStore.packages[index] = {
      ...memoryStore.packages[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return memoryStore.packages[index];
  },

  async deletePackage(id) {
    if (isMongoConnected()) {
      return await Package.findByIdAndDelete(id);
    }
    const index = memoryStore.packages.findIndex((p) => p._id === id);
    if (index === -1) return null;
    return memoryStore.packages.splice(index, 1)[0];
  },

  // GALLERY
  async getGallery(filter = {}) {
    if (isMongoConnected()) {
      return await Gallery.find(filter).sort({ createdAt: -1 });
    }
    return memoryStore.gallery.filter((g) => {
      if (filter.active !== undefined && g.active !== filter.active) return false;
      if (filter.category && filter.category !== 'All' && g.category.toLowerCase() !== filter.category.toLowerCase()) {
        return false;
      }
      return true;
    });
  },

  async getGalleryById(id) {
    if (isMongoConnected()) {
      return await Gallery.findById(id);
    }
    return memoryStore.gallery.find((g) => g._id === id) || null;
  },

  async createGalleryItem(data) {
    if (isMongoConnected()) {
      return await Gallery.create(data);
    }
    const newItem = {
      _id: `gal_${Date.now()}`,
      ...data,
      active: data.active !== undefined ? data.active : true,
      featured: Boolean(data.featured),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.gallery.unshift(newItem);
    return newItem;
  },

  async updateGalleryItem(id, data) {
    if (isMongoConnected()) {
      return await Gallery.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }
    const index = memoryStore.gallery.findIndex((g) => g._id === id);
    if (index === -1) return null;
    memoryStore.gallery[index] = {
      ...memoryStore.gallery[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return memoryStore.gallery[index];
  },

  async deleteGalleryItem(id) {
    if (isMongoConnected()) {
      return await Gallery.findByIdAndDelete(id);
    }
    const index = memoryStore.gallery.findIndex((g) => g._id === id);
    if (index === -1) return null;
    return memoryStore.gallery.splice(index, 1)[0];
  },

  // ENQUIRIES
  async getEnquiries(filter = {}, search = '') {
    if (isMongoConnected()) {
      let query = { ...filter };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { location: { $regex: search, $options: 'i' } },
        ];
      }
      return await Enquiry.find(query).sort({ createdAt: -1 });
    }
    return memoryStore.enquiries
      .filter((e) => {
        if (filter.status && filter.status !== 'all' && e.status !== filter.status) return false;
        if (filter.eventType && e.eventType.toLowerCase() !== filter.eventType.toLowerCase()) return false;
        if (search) {
          const s = search.toLowerCase();
          const matches =
            e.name.toLowerCase().includes(s) ||
            e.email.toLowerCase().includes(s) ||
            e.phone.toLowerCase().includes(s) ||
            e.location.toLowerCase().includes(s);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getEnquiryById(id) {
    if (isMongoConnected()) {
      return await Enquiry.findById(id);
    }
    return memoryStore.enquiries.find((e) => e._id === id) || null;
  },

  async createEnquiry(data) {
    const rawStatus = data.status || 'New';
    const s = String(rawStatus).trim().toLowerCase().replace(/-/g, ' ');
    const status =
      s === 'contacted'
        ? 'Contacted'
        : s === 'in progress' || s === 'inprogress'
        ? 'In Progress'
        : s === 'confirmed'
        ? 'Confirmed'
        : s === 'completed'
        ? 'Completed'
        : s === 'cancelled' || s === 'canceled'
        ? 'Cancelled'
        : 'New';

    if (isMongoConnected()) {
      return await Enquiry.create({ ...data, status });
    }
    const newEnquiry = {
      _id: `enq_${Date.now()}`,
      ...data,
      status,
      adminNotes: data.adminNotes || data.notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.enquiries.unshift(newEnquiry);
    return newEnquiry;
  },

  async updateEnquiry(id, data) {
    const patch = { ...data };
    if (patch.status) {
      const s = String(patch.status).trim().toLowerCase().replace(/-/g, ' ');
      patch.status =
        s === 'contacted'
          ? 'Contacted'
          : s === 'in progress' || s === 'inprogress'
          ? 'In Progress'
          : s === 'confirmed'
          ? 'Confirmed'
          : s === 'completed'
          ? 'Completed'
          : s === 'cancelled' || s === 'canceled'
          ? 'Cancelled'
          : 'New';
    }
    if (patch.notes !== undefined && patch.adminNotes === undefined) {
      patch.adminNotes = patch.notes;
    }

    if (isMongoConnected()) {
      return await Enquiry.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
    }
    const index = memoryStore.enquiries.findIndex((e) => e._id === id);
    if (index === -1) return null;
    memoryStore.enquiries[index] = {
      ...memoryStore.enquiries[index],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return memoryStore.enquiries[index];
  },

  async deleteEnquiry(id) {
    if (isMongoConnected()) {
      return await Enquiry.findByIdAndDelete(id);
    }
    const index = memoryStore.enquiries.findIndex((e) => e._id === id);
    if (index === -1) return null;
    return memoryStore.enquiries.splice(index, 1)[0];
  },

  // TESTIMONIALS
  async getTestimonials(filter = {}) {
    if (isMongoConnected()) {
      return await Testimonial.find(filter).sort({ createdAt: -1 });
    }
    return memoryStore.testimonials.filter((t) => {
      if (filter.active !== undefined && t.active !== filter.active) return false;
      return true;
    });
  },

  async createTestimonial(data) {
    if (isMongoConnected()) {
      return await Testimonial.create(data);
    }
    const newTestimonial = {
      _id: `test_${Date.now()}`,
      ...data,
      active: data.active !== undefined ? data.active : true,
      rating: Number(data.rating) || 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.testimonials.unshift(newTestimonial);
    return newTestimonial;
  },

  async updateTestimonial(id, data) {
    if (isMongoConnected()) {
      return await Testimonial.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }
    const index = memoryStore.testimonials.findIndex((t) => t._id === id);
    if (index === -1) return null;
    memoryStore.testimonials[index] = {
      ...memoryStore.testimonials[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return memoryStore.testimonials[index];
  },

  async deleteTestimonial(id) {
    if (isMongoConnected()) {
      return await Testimonial.findByIdAndDelete(id);
    }
    const index = memoryStore.testimonials.findIndex((t) => t._id === id);
    if (index === -1) return null;
    return memoryStore.testimonials.splice(index, 1)[0];
  },

  // SETTINGS
  async getSettings() {
    if (isMongoConnected()) {
      let settings = await SiteSettings.findOne();
      if (!settings) {
        settings = await SiteSettings.create(initialSettings);
      }
      return settings;
    }
    return memoryStore.settings;
  },

  async updateSettings(data) {
    if (isMongoConnected()) {
      let settings = await SiteSettings.findOne();
      if (!settings) {
        return await SiteSettings.create(data);
      }
      Object.assign(settings, data);
      return await settings.save();
    }
    memoryStore.settings = {
      ...memoryStore.settings,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return memoryStore.settings;
  },

  // STATS
  async getStats() {
    let totalEnquiries = 0;
    let newEnquiries = 0;
    let inProgressEnquiries = 0;
    let confirmedEnquiries = 0;
    let completedEnquiries = 0;
    let totalServices = 0;
    let totalPackages = 0;
    let totalGallery = 0;

    const normalize = (status) => {
      const s = String(status || '').trim().toLowerCase().replace(/-/g, ' ');
      if (s === 'new') return 'New';
      if (s === 'contacted') return 'Contacted';
      if (s === 'in progress' || s === 'inprogress') return 'In Progress';
      if (s === 'confirmed') return 'Confirmed';
      if (s === 'completed') return 'Completed';
      if (s === 'cancelled' || s === 'canceled') return 'Cancelled';
      return 'New';
    };

    if (isMongoConnected()) {
      totalEnquiries = await Enquiry.countDocuments();
      newEnquiries = await Enquiry.countDocuments({ status: { $in: ['New', 'new'] } });
      inProgressEnquiries = await Enquiry.countDocuments({ status: { $in: ['In Progress', 'in-progress', 'in progress'] } });
      confirmedEnquiries = await Enquiry.countDocuments({ status: { $in: ['Confirmed', 'confirmed'] } });
      completedEnquiries = await Enquiry.countDocuments({ status: { $in: ['Completed', 'completed'] } });
      totalServices = await Service.countDocuments({ active: true });
      totalPackages = await Package.countDocuments({ active: true });
      totalGallery = await Gallery.countDocuments({ active: true });
    } else {
      totalEnquiries = memoryStore.enquiries.length;
      newEnquiries = memoryStore.enquiries.filter((e) => normalize(e.status) === 'New').length;
      inProgressEnquiries = memoryStore.enquiries.filter((e) => normalize(e.status) === 'In Progress').length;
      confirmedEnquiries = memoryStore.enquiries.filter((e) => normalize(e.status) === 'Confirmed').length;
      completedEnquiries = memoryStore.enquiries.filter((e) => normalize(e.status) === 'Completed').length;
      totalServices = memoryStore.services.filter((s) => s.active).length;
      totalPackages = memoryStore.packages.filter((p) => p.active).length;
      totalGallery = memoryStore.gallery.filter((g) => g.active).length;
    }

    return {
      totalEnquiries,
      newEnquiries,
      inProgressEnquiries,
      confirmedEnquiries,
      completedEnquiries,
      enquiriesByStatus: {
        New: newEnquiries,
        InProgress: inProgressEnquiries,
        Confirmed: confirmedEnquiries,
        Completed: completedEnquiries,
      },
      totalServices,
      totalPackages,
      totalGallery,
      mongoConnected: isMongoConnected(),
    };
  },

  // SEED
  async seedAll(customAdmin = {}) {
    if (isMongoConnected()) {
      await Service.deleteMany({});
      await Package.deleteMany({});
      await Gallery.deleteMany({});
      await Testimonial.deleteMany({});
      await SiteSettings.deleteMany({});

      await Service.insertMany(initialServices.map(({ _id, ...rest }) => rest));
      await Package.insertMany(initialPackages.map(({ _id, ...rest }) => rest));
      await Gallery.insertMany(initialGallery.map(({ _id, ...rest }) => rest));
      await Testimonial.insertMany(initialTestimonials.map(({ _id, ...rest }) => rest));
      await SiteSettings.create(initialSettings);

      const email = (customAdmin.email || process.env.ADMIN_EMAIL || 'admin@eventease.com').toLowerCase();
      const password = customAdmin.password || process.env.ADMIN_PASSWORD || 'Admin@123456';
      await Admin.deleteMany({});
      await Admin.create({
        name: customAdmin.name || 'EventEase Administrator',
        email,
        password,
        role: 'superadmin',
      });
      return true;
    }

    memoryStore.services = [...initialServices];
    memoryStore.packages = [...initialPackages];
    memoryStore.gallery = [...initialGallery];
    memoryStore.testimonials = [...initialTestimonials];
    memoryStore.settings = { ...initialSettings };
    await initDefaultAdmin();
    return true;
  },
};
