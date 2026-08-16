import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  Sparkles,
  Layers,
  Image as ImageIcon,
  MessageSquare,
  Settings,
  Plus,
  Trash2,
  Edit,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  RefreshCw,
  LogOut,
  ChevronRight,
  Eye,
  X,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Users,
  MapPin,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api } from '../../services/api.js';
import { Loader } from '../../components/common/Loader.jsx';

export const AdminDashboard = () => {
  const { isAuthenticated, loading: authLoading, logout, admin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // overview, enquiries, services, packages, gallery, testimonials, settings
  const [stats, setStats] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [siteSettings, setSiteSettings] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Filter states
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('all');
  const [enquirySearch, setEnquirySearch] = useState('');

  // Modals
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [serviceModal, setServiceModal] = useState({ isOpen: false, item: null });
  const [packageModal, setPackageModal] = useState({ isOpen: false, item: null });
  const [galleryModal, setGalleryModal] = useState({ isOpen: false, item: null });
  const [testimonialModal, setTestimonialModal] = useState({ isOpen: false, item: null });

  // Custom in-app confirmation modal state
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Delete',
    confirmVariant: 'danger',
    onConfirm: null,
  });

  const normalizeStatus = (status) => {
    if (!status) return 'New';
    const s = String(status).trim().toLowerCase().replace(/-/g, ' ');
    if (s === 'new') return 'New';
    if (s === 'contacted') return 'Contacted';
    if (s === 'in progress' || s === 'inprogress') return 'In Progress';
    if (s === 'confirmed') return 'Confirmed';
    if (s === 'completed') return 'Completed';
    if (s === 'cancelled' || s === 'canceled') return 'Cancelled';
    return 'New';
  };

  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [st, enq, srv, pkg, gal, tst, stg] = await Promise.all([
        api.getStats(),
        api.getEnquiries(),
        api.getServices(),
        api.getPackages(),
        api.getGallery(),
        api.getTestimonials(),
        api.getSettings(),
      ]);

      if (st.success) setStats(st.stats);
      if (enq.success) setEnquiries(enq.data);
      if (srv.success) setServices(srv.data);
      if (pkg.success) setPackages(pkg.data);
      if (gal.success) setGallery(gal.data);
      if (tst.success) setTestimonials(tst.data);
      if (stg.success) setSiteSettings(stg.data);
    } catch (err) {
      showToast(err.message || 'Error fetching admin records', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated, loadAllData]);

  if (authLoading) return <Loader message="Verifying security credentials..." />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  // ----------------------------------------------------
  // ENQUIRY ACTIONS
  // ----------------------------------------------------
  const handleUpdateEnquiryStatus = async (id, newStatus) => {
    const canonicalStatus = normalizeStatus(newStatus);
    try {
      setActionLoading(true);
      const res = await api.updateEnquiry(id, { status: canonicalStatus });
      if (res.success) {
        showToast(`Enquiry status changed to ${canonicalStatus}`, 'success');
        const updatedData = res.data || { status: canonicalStatus };
        setEnquiries((prev) =>
          prev.map((item) =>
            (item._id || item.id) === id ? { ...item, ...updatedData, status: canonicalStatus } : item
          )
        );
        if (selectedEnquiry && (selectedEnquiry._id || selectedEnquiry.id) === id) {
          setSelectedEnquiry((prev) => ({ ...prev, ...updatedData, status: canonicalStatus }));
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to update enquiry status', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateEnquiryNotes = async (id, notes) => {
    try {
      setActionLoading(true);
      const res = await api.updateEnquiry(id, { notes, adminNotes: notes });
      if (res.success) {
        showToast('Admin notes saved', 'success');
        const updatedData = res.data || { adminNotes: notes, notes };
        setEnquiries((prev) =>
          prev.map((item) =>
            (item._id || item.id) === id ? { ...item, ...updatedData, adminNotes: notes, notes } : item
          )
        );
        if (selectedEnquiry && (selectedEnquiry._id || selectedEnquiry.id) === id) {
          setSelectedEnquiry((prev) => ({ ...prev, ...updatedData, adminNotes: notes, notes }));
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to save notes', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const performDeleteEnquiry = async (id) => {
    try {
      setActionLoading(true);
      const res = await api.deleteEnquiry(id);
      if (res.success) {
        showToast('Enquiry deleted successfully', 'success');
        setEnquiries((prev) => prev.filter((item) => (item._id || item.id) !== id));
        if (selectedEnquiry && (selectedEnquiry._id || selectedEnquiry.id) === id) {
          setSelectedEnquiry(null);
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete enquiry', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const requestDeleteEnquiry = (id, clientName) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Enquiry',
      message: `Are you sure you want to permanently delete the enquiry from "${clientName || 'this client'}"? This record will be permanently removed.`,
      confirmText: 'Delete Enquiry',
      confirmVariant: 'danger',
      onConfirm: () => performDeleteEnquiry(id),
    });
  };

  // ----------------------------------------------------
  // SERVICE ACTIONS
  // ----------------------------------------------------
  const handleSaveService = async (formData) => {
    try {
      setActionLoading(true);
      const isEdit = !!serviceModal.item;
      let res;
      if (isEdit) {
        const id = serviceModal.item._id || serviceModal.item.id;
        res = await api.updateService(id, formData);
      } else {
        res = await api.createService(formData);
      }

      if (res.success) {
        showToast(isEdit ? 'Service updated successfully' : 'New service created', 'success');
        setServiceModal({ isOpen: false, item: null });
        loadAllData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to save service', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const performDeleteService = async (id) => {
    try {
      setActionLoading(true);
      const res = await api.deleteService(id);
      if (res.success) {
        showToast('Service removed', 'success');
        setServices((prev) => prev.filter((s) => (s._id || s.id) !== id));
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete service', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const requestDeleteService = (id, title) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Service',
      message: `Are you sure you want to remove the service "${title || 'Service'}"?`,
      confirmText: 'Delete Service',
      confirmVariant: 'danger',
      onConfirm: () => performDeleteService(id),
    });
  };

  // ----------------------------------------------------
  // PACKAGE ACTIONS
  // ----------------------------------------------------
  const handleSavePackage = async (formData) => {
    try {
      setActionLoading(true);
      const isEdit = !!packageModal.item;
      let res;
      if (isEdit) {
        const id = packageModal.item._id || packageModal.item.id;
        res = await api.updatePackage(id, formData);
      } else {
        res = await api.createPackage(formData);
      }

      if (res.success) {
        showToast(isEdit ? 'Package updated successfully' : 'New package created', 'success');
        setPackageModal({ isOpen: false, item: null });
        loadAllData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to save package', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const performDeletePackage = async (id) => {
    try {
      setActionLoading(true);
      const res = await api.deletePackage(id);
      if (res.success) {
        showToast('Package removed', 'success');
        setPackages((prev) => prev.filter((p) => (p._id || p.id) !== id));
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete package', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const requestDeletePackage = (id, name) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Package',
      message: `Are you sure you want to delete the package "${name || 'Package'}"?`,
      confirmText: 'Delete Package',
      confirmVariant: 'danger',
      onConfirm: () => performDeletePackage(id),
    });
  };

  // ----------------------------------------------------
  // GALLERY ACTIONS
  // ----------------------------------------------------
  const handleSaveGallery = async (formData) => {
    try {
      setActionLoading(true);
      const isEdit = !!galleryModal.item;
      let res;
      if (isEdit) {
        const id = galleryModal.item._id || galleryModal.item.id;
        res = await api.updateGalleryItem(id, formData);
      } else {
        res = await api.createGalleryItem(formData);
      }

      if (res.success) {
        showToast(isEdit ? 'Gallery item updated' : 'Image added to gallery', 'success');
        setGalleryModal({ isOpen: false, item: null });
        loadAllData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to save gallery item', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const performDeleteGallery = async (id) => {
    try {
      setActionLoading(true);
      const res = await api.deleteGalleryItem(id);
      if (res.success) {
        showToast('Gallery photo deleted', 'success');
        setGallery((prev) => prev.filter((g) => (g._id || g.id) !== id));
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete gallery photo', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const requestDeleteGallery = (id, title) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Gallery Photo',
      message: `Are you sure you want to remove "${title || 'this photo'}" from the gallery?`,
      confirmText: 'Delete Photo',
      confirmVariant: 'danger',
      onConfirm: () => performDeleteGallery(id),
    });
  };

  // ----------------------------------------------------
  // TESTIMONIAL ACTIONS
  // ----------------------------------------------------
  const handleSaveTestimonial = async (formData) => {
    try {
      setActionLoading(true);
      const isEdit = !!testimonialModal.item;
      let res;
      if (isEdit) {
        const id = testimonialModal.item._id || testimonialModal.item.id;
        res = await api.updateTestimonial(id, formData);
      } else {
        res = await api.createTestimonial(formData);
      }

      if (res.success) {
        showToast(isEdit ? 'Review updated' : 'Review added', 'success');
        setTestimonialModal({ isOpen: false, item: null });
        loadAllData();
      }
    } catch (err) {
      showToast(err.message || 'Failed to save review', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const performDeleteTestimonial = async (id) => {
    try {
      setActionLoading(true);
      const res = await api.deleteTestimonial(id);
      if (res.success) {
        showToast('Review removed', 'success');
        setTestimonials((prev) => prev.filter((t) => (t._id || t.id) !== id));
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete review', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const requestDeleteTestimonial = (id, name) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Client Review',
      message: `Are you sure you want to delete the review by "${name || 'Client'}"?`,
      confirmText: 'Delete Review',
      confirmVariant: 'danger',
      onConfirm: () => performDeleteTestimonial(id),
    });
  };

  // ----------------------------------------------------
  // SETTINGS ACTIONS
  // ----------------------------------------------------
  const handleSaveSettings = async (formData) => {
    try {
      setActionLoading(true);
      const res = await api.updateSettings(formData);
      if (res.success) {
        showToast('Site settings updated successfully', 'success');
        setSiteSettings(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const performReseed = async () => {
    try {
      setActionLoading(true);
      const res = await api.reseedData();
      if (res.success) {
        showToast('Data reseeded successfully!', 'success');
        loadAllData();
      }
    } catch (err) {
      showToast(err.message || 'Reseeding failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const requestReseed = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Reset Demo Data',
      message: 'Are you sure you want to reset all data back to the default initial demonstration state?',
      confirmText: 'Reset Demo Data',
      confirmVariant: 'warning',
      onConfirm: () => performReseed(),
    });
  };

  // Filtered Enquiries
  const filteredEnquiries = enquiries.filter((e) => {
    const canonical = normalizeStatus(e.status);
    const matchesStatus = enquiryStatusFilter === 'all' || canonical === enquiryStatusFilter;
    const matchesSearch =
      (e.name || '').toLowerCase().includes(enquirySearch.toLowerCase()) ||
      (e.email || '').toLowerCase().includes(enquirySearch.toLowerCase()) ||
      (e.phone || '').toLowerCase().includes(enquirySearch.toLowerCase()) ||
      (e.eventType || '').toLowerCase().includes(enquirySearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const s = normalizeStatus(status);
    switch (s) {
      case 'New':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Contacted':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
      case 'In Progress':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'Confirmed':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Completed':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'Cancelled':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] pt-24 pb-20 text-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Organizer Portal
              </span>
              <span className="text-xs text-slate-400">• Logged in as {admin?.name || 'Administrator'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
              EventEase Executive Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadAllData}
              disabled={loading}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-amber-500/40 transition-colors flex items-center gap-2 text-xs font-semibold"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={logout}
              className="px-4 py-2.5 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-300 hover:bg-rose-900/60 transition-colors flex items-center gap-2 text-xs font-semibold"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-800/80 scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'overview'
                ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Overview & Stats
          </button>

          <button
            onClick={() => setActiveTab('enquiries')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'enquiries'
                ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Inbox className="w-4 h-4" /> Enquiries ({enquiries.length})
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'services'
                ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" /> Services ({services.length})
          </button>

          <button
            onClick={() => setActiveTab('packages')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'packages'
                ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" /> Packages ({packages.length})
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'gallery'
                ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> Gallery ({gallery.length})
          </button>

          <button
            onClick={() => setActiveTab('testimonials')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'testimonials'
                ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" /> Reviews ({testimonials.length})
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'settings'
                ? 'bg-gold-gradient text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-slate-900/70 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" /> Site Settings
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            {/* KPI Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Enquiries</span>
                  <div className="text-3xl font-serif font-bold text-white mt-1">
                    {stats?.totalEnquiries ?? enquiries.length}
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Inbox className="w-6 h-6" />
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">New / Pending</span>
                  <div className="text-3xl font-serif font-bold text-amber-400 mt-1">
                    {stats?.enquiriesByStatus?.New ?? enquiries.filter((e) => e.status === 'New').length}
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Clock className="w-6 h-6" />
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Confirmed Bookings</span>
                  <div className="text-3xl font-serif font-bold text-emerald-400 mt-1">
                    {stats?.enquiriesByStatus?.Confirmed ?? enquiries.filter((e) => e.status === 'Confirmed').length}
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Published Services</span>
                  <div className="text-3xl font-serif font-bold text-white mt-1">{services.length}</div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Sparkles className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Recent Enquiries Section */}
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-serif font-bold text-white">Recent Enquiries</h3>
                  <p className="text-xs text-slate-400">Latest leads submitted through website and enquiry forms</p>
                </div>
                <button
                  onClick={() => setActiveTab('enquiries')}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  View All Enquiries <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {enquiries.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">No enquiries received yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/60 border-y border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Client Name</th>
                        <th className="py-3 px-4">Event Type</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Guests</th>
                        <th className="py-3 px-4">Package</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {enquiries.slice(0, 5).map((enq) => (
                        <tr key={enq._id || enq.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-white">
                            <div>{enq.name}</div>
                            <div className="text-[10px] text-slate-400">{enq.email}</div>
                          </td>
                          <td className="py-3.5 px-4">{enq.eventType}</td>
                          <td className="py-3.5 px-4">{enq.eventDate}</td>
                          <td className="py-3.5 px-4">{enq.guestCount}</td>
                          <td className="py-3.5 px-4">{enq.package || 'Custom'}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(
                                enq.status
                              )}`}
                            >
                              {normalizeStatus(enq.status)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => setSelectedEnquiry(enq)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold text-xs"
                              title="View & Edit"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Filters Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none pb-2 sm:pb-0">
                {['all', 'New', 'Contacted', 'In Progress', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setEnquiryStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                      enquiryStatusFilter === st
                        ? 'bg-gold-gradient text-slate-950 font-bold'
                        : 'bg-slate-800/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st === 'all' ? 'All Leads' : st}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name, email, phone..."
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>
            </div>

            {/* Enquiries Table */}
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden">
              {filteredEnquiries.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-xs">
                  No enquiries matching current filter criteria.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/70 border-b border-slate-800">
                      <tr>
                        <th className="py-3.5 px-4">Host / Contact</th>
                        <th className="py-3.5 px-4">Event Type</th>
                        <th className="py-3.5 px-4">Date & Location</th>
                        <th className="py-3.5 px-4">Guests & Budget</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredEnquiries.map((enq) => (
                        <tr key={enq._id || enq.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-4 font-semibold text-white">
                            <div>{enq.name}</div>
                            <div className="text-[11px] text-slate-400 font-normal">{enq.email}</div>
                            <div className="text-[11px] text-amber-400 font-normal">{enq.phone}</div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-semibold text-slate-200">{enq.eventType}</span>
                            <div className="text-[10px] text-slate-400">{enq.package || 'Custom'}</div>
                          </td>
                          <td className="py-4 px-4">
                            <div>{enq.eventDate}</div>
                            <div className="text-[10px] text-slate-400">{enq.location}</div>
                          </td>
                          <td className="py-4 px-4">
                            <div>{enq.guestCount} guests</div>
                            <div className="text-[10px] text-slate-400">{enq.budget || 'Flexible'}</div>
                          </td>
                          <td className="py-4 px-4">
                            <select
                              value={normalizeStatus(enq.status)}
                              onChange={(e) => handleUpdateEnquiryStatus(enq._id || enq.id, e.target.value)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold border bg-slate-900 cursor-pointer ${getStatusBadge(
                                enq.status
                              )}`}
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedEnquiry(enq)}
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 cursor-pointer transition-colors"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => requestDeleteEnquiry(enq._id || enq.id, enq.name)}
                                className="p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 hover:text-rose-100 cursor-pointer transition-colors"
                                title="Delete Enquiry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SERVICES */}
        {activeTab === 'services' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif font-bold text-white">Event Services Catalogue</h3>
                <p className="text-xs text-slate-400">Manage public service offerings, starting rates, and highlights</p>
              </div>
              <button
                onClick={() => setServiceModal({ isOpen: true, item: null })}
                className="px-4 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Service
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((srv) => (
                <div
                  key={srv._id || srv.id}
                  className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={srv.image}
                      alt={srv.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2 inline-block">
                        {srv.category}
                      </span>
                      <h4 className="text-base font-serif font-bold text-white">{srv.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{srv.description}</p>
                      <div className="text-xs font-semibold text-white mt-3">
                        From ${Number(srv.startingPrice || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border-t border-slate-800 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setServiceModal({ isOpen: true, item: srv })}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeleteService(srv._id || srv.id, srv.title)}
                      className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900 text-rose-300 cursor-pointer transition-colors"
                      title="Delete Service"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PACKAGES */}
        {activeTab === 'packages' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif font-bold text-white">Event Packages & Tiers</h3>
                <p className="text-xs text-slate-400">Manage all-inclusive tiers and standard event pricing</p>
              </div>
              <button
                onClick={() => setPackageModal({ isOpen: true, item: null })}
                className="px-4 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Package
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <div
                  key={pkg._id || pkg.id}
                  className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-400">{pkg.tier} Tier</span>
                      {pkg.popular && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
                          Popular
                        </span>
                      )}
                    </div>
                    <h4 className="text-xl font-serif font-bold text-white">{pkg.name}</h4>
                    <p className="text-xs text-slate-400 mt-1 mb-4">{pkg.tagline || pkg.description}</p>
                    <div className="text-2xl font-serif font-bold text-white mb-4">
                      {pkg.currency || '$'}{Number(pkg.price).toLocaleString()}
                    </div>
                    <ul className="space-y-1.5 mb-6">
                      {(pkg.features || []).map((f, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPackageModal({ isOpen: true, item: pkg })}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeletePackage(pkg._id || pkg.id, pkg.name)}
                      className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900 text-rose-300 cursor-pointer transition-colors"
                      title="Delete Package"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: GALLERY */}
        {activeTab === 'gallery' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif font-bold text-white">Visual Gallery Media</h3>
                <p className="text-xs text-slate-400">Curate photography and portfolio showcases</p>
              </div>
              <button
                onClick={() => setGalleryModal({ isOpen: true, item: null })}
                className="px-4 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Photo
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {gallery.map((item) => (
                <div
                  key={item._id || item.id}
                  className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-44">
                    <img
                      src={item.imageUrl || item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/80 text-amber-400 border border-amber-500/30">
                      {item.category}
                    </div>
                  </div>
                  <div className="p-4">
                    <h5 className="text-sm font-serif font-bold text-white truncate">{item.title}</h5>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.location || 'Signature Event'}</p>
                  </div>
                  <div className="p-3 border-t border-slate-800 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setGalleryModal({ isOpen: true, item })}
                      className="p-1.5 rounded-lg bg-slate-800 text-amber-400 hover:bg-slate-700 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeleteGallery(item._id || item.id, item.title)}
                      className="p-1.5 rounded-lg bg-rose-950/40 text-rose-300 hover:bg-rose-900 cursor-pointer transition-colors"
                      title="Delete Photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: TESTIMONIALS */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif font-bold text-white">Client Reviews & Testimonials</h3>
                <p className="text-xs text-slate-400">Manage client praises displayed on the homepage</p>
              </div>
              <button
                onClick={() => setTestimonialModal({ isOpen: true, item: null })}
                className="px-4 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Review
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t._id || t.id}
                  className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-amber-400 mb-3">
                      {'★'.repeat(t.rating || 5)}
                    </div>
                    <p className="text-xs text-slate-300 italic mb-4">"{t.message}"</p>
                  </div>
                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">{t.name}</div>
                      <div className="text-[10px] text-slate-400">{t.companyOrEvent}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setTestimonialModal({ isOpen: true, item: t })}
                        className="p-1.5 rounded-lg bg-slate-800 text-amber-400 hover:bg-slate-700 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteTestimonial(t._id || t.id, t.name)}
                        className="p-1.5 rounded-lg bg-rose-950/40 text-rose-300 hover:bg-rose-900 cursor-pointer transition-colors"
                        title="Delete Review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: SITE SETTINGS */}
        {activeTab === 'settings' && siteSettings && (
          <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in">
            <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-xl font-serif font-bold text-white">Global Studio & Contact Info</h3>
                <p className="text-xs text-slate-400">Update company phone, email address, address and stats</p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveSettings(siteSettings);
                }}
                className="space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Studio Brand Name</label>
                    <input
                      type="text"
                      value={siteSettings.siteName || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Tagline</label>
                    <input
                      type="text"
                      value={siteSettings.tagline || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, tagline: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Studio Phone</label>
                    <input
                      type="text"
                      value={siteSettings.phone || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, phone: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Inquiry Email</label>
                    <input
                      type="email"
                      value={siteSettings.email || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, email: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Studio Physical Address</label>
                  <input
                    type="text"
                    value={siteSettings.address || ''}
                    onChange={(e) => setSiteSettings({ ...siteSettings, address: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div>
                    <label className="block font-semibold text-slate-400 mb-1">Events Organized</label>
                    <input
                      type="number"
                      value={siteSettings.stats?.eventsOrganized || 850}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          stats: { ...siteSettings.stats, eventsOrganized: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-400 mb-1">Happy Clients</label>
                    <input
                      type="number"
                      value={siteSettings.stats?.happyClients || 1200}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          stats: { ...siteSettings.stats, happyClients: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-400 mb-1">Years Exp</label>
                    <input
                      type="number"
                      value={siteSettings.stats?.yearsExperience || 12}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          stats: { ...siteSettings.stats, yearsExperience: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-400 mb-1">Team Members</label>
                    <input
                      type="number"
                      value={siteSettings.stats?.teamMembers || 45}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          stats: { ...siteSettings.stats, teamMembers: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-slate-800">
                  <button
                    type="button"
                    onClick={requestReseed}
                    className="px-4 py-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-slate-950 font-bold transition-all cursor-pointer"
                  >
                    Reset & Reseed Demo Data
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-6 py-2.5 rounded-xl bg-gold-gradient text-slate-950 font-bold shadow-md hover:opacity-95 cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* ENQUIRY DETAIL MODAL */}
        {/* ------------------------------------------------------------------ */}
        {selectedEnquiry && (
          <div
            onClick={() => setSelectedEnquiry(null)}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-slate-100 shadow-2xl space-y-6"
            >
              <button
                onClick={() => setSelectedEnquiry(null)}
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center justify-between pr-8">
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Enquiry ID #{selectedEnquiry._id || selectedEnquiry.id}
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-white mt-1">{selectedEnquiry.name}</h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(
                    selectedEnquiry.status
                  )}`}
                >
                  {selectedEnquiry.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
                <div>
                  <span className="text-slate-400 block font-medium">Email Address:</span>
                  <a href={`mailto:${selectedEnquiry.email}`} className="text-amber-400 font-semibold underline">
                    {selectedEnquiry.email}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Phone Number:</span>
                  <a href={`tel:${selectedEnquiry.phone}`} className="text-amber-400 font-semibold underline">
                    {selectedEnquiry.phone}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Event Type:</span>
                  <span className="text-white font-semibold">{selectedEnquiry.eventType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Target Date:</span>
                  <span className="text-white font-semibold">{selectedEnquiry.eventDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Expected Guests:</span>
                  <span className="text-white font-semibold">{selectedEnquiry.guestCount}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Location:</span>
                  <span className="text-white font-semibold">{selectedEnquiry.location}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Preferred Package:</span>
                  <span className="text-white font-semibold">{selectedEnquiry.package || 'None'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Estimated Budget:</span>
                  <span className="text-white font-semibold">{selectedEnquiry.budget || 'Open'}</span>
                </div>
              </div>

              {selectedEnquiry.message && (
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Client Vision / Message:
                  </span>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed font-light">
                    {selectedEnquiry.message}
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Internal Organizer Notes:
                </span>
                <textarea
                  rows="3"
                  defaultValue={selectedEnquiry.notes || ''}
                  onBlur={(e) => handleUpdateEnquiryNotes(selectedEnquiry._id || selectedEnquiry.id, e.target.value)}
                  placeholder="Record call logs, venue holds, custom quotes..."
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
                ></textarea>
                <span className="text-[10px] text-slate-500">Auto-saves on blur</span>
              </div>

              {/* Status Selector & Delete */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Change Status:</span>
                  <select
                    value={normalizeStatus(selectedEnquiry.status)}
                    onChange={(e) =>
                      handleUpdateEnquiryStatus(selectedEnquiry._id || selectedEnquiry.id, e.target.value)
                    }
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-bold cursor-pointer"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => requestDeleteEnquiry(selectedEnquiry._id || selectedEnquiry.id, selectedEnquiry.name)}
                  className="px-3 py-1.5 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-300 hover:bg-rose-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Enquiry
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* SERVICE CREATE / EDIT MODAL */}
        {/* ------------------------------------------------------------------ */}
        {serviceModal.isOpen && (
          <div
            onClick={() => setServiceModal({ isOpen: false, item: null })}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-slate-100 shadow-2xl space-y-4"
            >
              <button
                onClick={() => setServiceModal({ isOpen: false, item: null })}
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-serif font-bold text-white">
                {serviceModal.item ? 'Edit Service' : 'Add New Service'}
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const features = fd
                    .get('features')
                    .toString()
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  handleSaveService({
                    title: fd.get('title'),
                    category: fd.get('category'),
                    description: fd.get('description'),
                    startingPrice: Number(fd.get('startingPrice')),
                    image: fd.get('image'),
                    features,
                  });
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Service Title *</label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={serviceModal.item?.title || ''}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Category *</label>
                    <select
                      name="category"
                      defaultValue={serviceModal.item?.category || 'Weddings'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    >
                      <option value="Weddings">Weddings</option>
                      <option value="Corporate">Corporate</option>
                      <option value="Birthdays">Birthdays</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Engagements">Engagements</option>
                      <option value="Seminars">Seminars</option>
                      <option value="Baby Showers">Baby Showers</option>
                      <option value="Private Parties">Private Parties</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Starting Price ($)</label>
                    <input
                      type="number"
                      name="startingPrice"
                      defaultValue={serviceModal.item?.startingPrice || 1999}
                      required
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Image URL</label>
                  <input
                    type="url"
                    name="image"
                    defaultValue={
                      serviceModal.item?.image ||
                      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80'
                    }
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Description</label>
                  <textarea
                    name="description"
                    rows="3"
                    defaultValue={serviceModal.item?.description || ''}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  ></textarea>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Features (One highlight per line)
                  </label>
                  <textarea
                    name="features"
                    rows="3"
                    defaultValue={(serviceModal.item?.features || []).join('\n')}
                    placeholder="Full day timeline coordination&#10;Custom stage & lighting&#10;VIP catering management"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  ></textarea>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setServiceModal({ isOpen: false, item: null })}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-xl bg-gold-gradient text-slate-950 font-bold"
                  >
                    Save Service
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* PACKAGE CREATE / EDIT MODAL */}
        {/* ------------------------------------------------------------------ */}
        {packageModal.isOpen && (
          <div
            onClick={() => setPackageModal({ isOpen: false, item: null })}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-slate-100 shadow-2xl space-y-4"
            >
              <button
                onClick={() => setPackageModal({ isOpen: false, item: null })}
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-serif font-bold text-white">
                {packageModal.item ? 'Edit Package' : 'Add New Package'}
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const features = fd
                    .get('features')
                    .toString()
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  handleSavePackage({
                    name: fd.get('name'),
                    tier: fd.get('tier'),
                    price: Number(fd.get('price')),
                    duration: fd.get('duration'),
                    guestRange: fd.get('guestRange'),
                    tagline: fd.get('tagline'),
                    popular: fd.get('popular') === 'on',
                    features,
                  });
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Package Name *</label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={packageModal.item?.name || ''}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Tier *</label>
                    <select
                      name="tier"
                      defaultValue={packageModal.item?.tier || 'Premium'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    >
                      <option value="Basic">Basic</option>
                      <option value="Premium">Premium</option>
                      <option value="Luxury">Luxury</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Price ($) *</label>
                    <input
                      type="number"
                      name="price"
                      defaultValue={packageModal.item?.price || 4999}
                      required
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Duration</label>
                    <input
                      type="text"
                      name="duration"
                      defaultValue={packageModal.item?.duration || 'Full Day (8-12 hrs)'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Guest Range</label>
                    <input
                      type="text"
                      name="guestRange"
                      defaultValue={packageModal.item?.guestRange || 'Up to 250 guests'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Tagline</label>
                  <input
                    type="text"
                    name="tagline"
                    defaultValue={packageModal.item?.tagline || ''}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Features (One per line)
                  </label>
                  <textarea
                    name="features"
                    rows="4"
                    defaultValue={(packageModal.item?.features || []).join('\n')}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  ></textarea>
                </div>

                <div className="flex items-center gap-2 py-1">
                  <input
                    type="checkbox"
                    name="popular"
                    id="pkg-popular"
                    defaultChecked={packageModal.item?.popular}
                    className="rounded border-slate-800 text-amber-500"
                  />
                  <label htmlFor="pkg-popular" className="font-semibold text-slate-300 cursor-pointer">
                    Highlight as "Most Popular Tier"
                  </label>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setPackageModal({ isOpen: false, item: null })}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-xl bg-gold-gradient text-slate-950 font-bold"
                  >
                    Save Package
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* GALLERY CREATE / EDIT MODAL */}
        {/* ------------------------------------------------------------------ */}
        {galleryModal.isOpen && (
          <div
            onClick={() => setGalleryModal({ isOpen: false, item: null })}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-slate-100 shadow-2xl space-y-4"
            >
              <button
                onClick={() => setGalleryModal({ isOpen: false, item: null })}
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-serif font-bold text-white">
                {galleryModal.item ? 'Edit Gallery Photo' : 'Add Photo to Gallery'}
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  handleSaveGallery({
                    title: fd.get('title'),
                    category: fd.get('category'),
                    imageUrl: fd.get('imageUrl'),
                    location: fd.get('location'),
                    eventDate: fd.get('eventDate'),
                    description: fd.get('description'),
                  });
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Title *</label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={galleryModal.item?.title || ''}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Category *</label>
                    <select
                      name="category"
                      defaultValue={galleryModal.item?.category || 'Weddings'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    >
                      <option value="Weddings">Weddings</option>
                      <option value="Corporate">Corporate</option>
                      <option value="Birthdays">Birthdays</option>
                      <option value="Decorations">Decorations</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Engagements">Engagements</option>
                      <option value="Baby Showers">Baby Showers</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Location</label>
                    <input
                      type="text"
                      name="location"
                      defaultValue={galleryModal.item?.location || ''}
                      placeholder="e.g. Manhattan, NY"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Image URL *</label>
                  <input
                    type="url"
                    name="imageUrl"
                    defaultValue={galleryModal.item?.imageUrl || galleryModal.item?.image || ''}
                    required
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Description</label>
                  <textarea
                    name="description"
                    rows="2"
                    defaultValue={galleryModal.item?.description || ''}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  ></textarea>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setGalleryModal({ isOpen: false, item: null })}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-xl bg-gold-gradient text-slate-950 font-bold"
                  >
                    Save Photo
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TESTIMONIAL CREATE / EDIT MODAL */}
        {/* ------------------------------------------------------------------ */}
        {testimonialModal.isOpen && (
          <div
            onClick={() => setTestimonialModal({ isOpen: false, item: null })}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-slate-100 shadow-2xl space-y-4"
            >
              <button
                onClick={() => setTestimonialModal({ isOpen: false, item: null })}
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-serif font-bold text-white">
                {testimonialModal.item ? 'Edit Testimonial' : 'Add Client Testimonial'}
              </h3>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  handleSaveTestimonial({
                    name: fd.get('name'),
                    companyOrEvent: fd.get('companyOrEvent'),
                    message: fd.get('message'),
                    rating: Number(fd.get('rating')),
                    image: fd.get('image'),
                  });
                }}
                className="space-y-3 text-xs"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Client Name *</label>
                    <input
                      type="text"
                      name="name"
                      defaultValue={testimonialModal.item?.name || ''}
                      required
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Event / Title</label>
                    <input
                      type="text"
                      name="companyOrEvent"
                      defaultValue={testimonialModal.item?.companyOrEvent || ''}
                      placeholder="e.g. Wedding Couple"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Rating (1-5)</label>
                    <select
                      name="rating"
                      defaultValue={testimonialModal.item?.rating || 5}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    >
                      <option value="5">5 Stars (Exceptional)</option>
                      <option value="4">4 Stars (Great)</option>
                      <option value="3">3 Stars (Good)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Avatar Image URL</label>
                    <input
                      type="url"
                      name="image"
                      defaultValue={testimonialModal.item?.image || ''}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Review Quote *</label>
                  <textarea
                    name="message"
                    rows="3"
                    defaultValue={testimonialModal.item?.message || ''}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  ></textarea>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setTestimonialModal({ isOpen: false, item: null })}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-xl bg-gold-gradient text-slate-950 font-bold"
                  >
                    Save Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* CUSTOM CONFIRMATION MODAL */}
        {/* ------------------------------------------------------------------ */}
        {confirmModal.isOpen && (
          <div
            onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 text-slate-100 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-base font-serif font-bold text-white flex items-center gap-2">
                  {confirmModal.confirmVariant === 'warning' ? (
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                  ) : (
                    <Trash2 className="w-5 h-5 text-rose-400 shrink-0" />
                  )}
                  {confirmModal.title}
                </h4>
                <button
                  type="button"
                  onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
                  className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{confirmModal.message}</p>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={async () => {
                    const fn = confirmModal.onConfirm;
                    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                    if (fn) {
                      await fn();
                    }
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    confirmModal.confirmVariant === 'warning'
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  {actionLoading ? 'Processing...' : confirmModal.confirmText || 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
