import {
  defaultServices,
  defaultPackages,
  defaultGallery,
  defaultTestimonials,
  defaultSettings,
  defaultStats,
} from './fallbackData.js';

/**
 * ============================================================
 * EventEase API Client
 * ============================================================
 *
 * - Uses /api by default
 * - Supports VITE_API_URL for separate API deployments
 * - Automatically attaches JWT
 * - Has localStorage fallback for content data
 * - Does NOT fake successful authentication when API is offline
 * - Keeps API response format consistent with Express backend
 */

/* ============================================================
   API BASE URL
============================================================ */

function getBaseUrl() {
  const envUrl = String(import.meta.env.VITE_API_URL || '').trim();

  // Empty URL = same-origin API
  if (!envUrl) {
    return '/api';
  }

  // During local development, localhost API URLs are okay,
  // but using relative /api is safer when frontend and backend
  // are served by the same Express/Vite server.
  if (
    envUrl === 'localhost' ||
    envUrl.includes('localhost:') ||
    envUrl.includes('127.0.0.1')
  ) {
    return '/api';
  }

  return envUrl.replace(/\/+$/, '');
}

const API_BASE_URL = getBaseUrl();

/* ============================================================
   LOCAL STORAGE KEYS
============================================================ */

const STORAGE_KEYS = {
  SERVICES: 'eventease_cached_services',
  PACKAGES: 'eventease_cached_packages',
  GALLERY: 'eventease_cached_gallery',
  TESTIMONIALS: 'eventease_cached_testimonials',
  SETTINGS: 'eventease_cached_settings',
  ENQUIRIES: 'eventease_cached_enquiries',
};

/* ============================================================
   HELPERS
============================================================ */

function getLocalItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key);

    if (!raw) {
      return fallback;
    }

    return JSON.parse(raw);
  } catch (error) {
    console.warn(`[EventEase] Failed reading localStorage: ${key}`);
    return fallback;
  }
}

function setLocalItem(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn(`[EventEase] Failed writing localStorage: ${key}`);
  }
}

function removeLocalItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

function parseBody(options = {}) {
  try {
    if (!options.body) {
      return {};
    }

    if (typeof options.body === 'string') {
      return JSON.parse(options.body);
    }

    return options.body;
  } catch {
    return {};
  }
}

function getId(item) {
  return item?._id || item?.id;
}

function normalizeId(id) {
  return String(id || '');
}

/* ============================================================
   API ERROR
============================================================ */

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/* ============================================================
   REQUEST
============================================================ */

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('eventease_admin_token');

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;

  const controller = new AbortController();

  // 8 seconds gives MongoDB/API enough time to respond.
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 8000);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
      credentials: 'include',
    });

    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type') || '';

    let data = {};

    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => ({}));
    } else {
      const text = await response.text().catch(() => '');
      data = text ? { message: text } : {};
    }

    if (!response.ok) {
      throw new ApiError(
        data?.message ||
          data?.error ||
          `Request failed with status ${response.status}`,
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);

    /*
     * IMPORTANT:
     * Never convert server errors such as 400/401/403/404/500
     * into fake successful responses.
     */
    if (error instanceof ApiError) {
      throw error;
    }

    /*
     * Authentication must NEVER silently fall back to a fake
     * logged-in admin. Login requires the real backend.
     */
    if (
      endpoint === '/auth/login' ||
      endpoint === '/auth/me'
    ) {
      const message =
        error?.name === 'AbortError'
          ? 'The authentication server took too long to respond.'
          : 'Unable to connect to the authentication server.';

      throw new ApiError(message, 0, {
        originalError: error?.message || 'Network error',
      });
    }

    console.warn(
      `[EventEase API] API unavailable for ${endpoint}. Using local fallback.`,
      error?.message || error
    );

    return handleOfflineFallback(endpoint, options);
  }
}

/* ============================================================
   OFFLINE FALLBACK
============================================================ */

function handleOfflineFallback(endpoint, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  const cleanEndpoint = endpoint.split('?')[0];

  /* ----------------------------------------------------------
     SERVICES
  ---------------------------------------------------------- */

  if (cleanEndpoint === '/services') {
    const cached = getLocalItem(
      STORAGE_KEYS.SERVICES,
      defaultServices
    );

    if (method === 'GET') {
      const query = new URLSearchParams(
        endpoint.includes('?') ? endpoint.split('?')[1] : ''
      );

      let data = [...cached];

      const active = query.get('active');
      const category = query.get('category');

      if (active !== null) {
        const activeValue = active === 'true';

        data = data.filter(
          (service) => Boolean(service.active) === activeValue
        );
      }

      if (category && category !== 'All') {
        data = data.filter(
          (service) =>
            String(service.category || '').toLowerCase() ===
            category.toLowerCase()
        );
      }

      return {
        success: true,
        count: data.length,
        data,
      };
    }

    if (method === 'POST') {
      const body = parseBody(options);

      const id = `srv_${Date.now()}`;

      const newService = {
        ...body,
        _id: id,
        id,
        active:
          body.active !== undefined
            ? body.active
            : true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [newService, ...cached];

      setLocalItem(STORAGE_KEYS.SERVICES, updated);

      return {
        success: true,
        message: 'Service created successfully',
        data: newService,
      };
    }
  }

  if (cleanEndpoint.startsWith('/services/')) {
    const id = normalizeId(
      cleanEndpoint.replace('/services/', '')
    );

    const cached = getLocalItem(
      STORAGE_KEYS.SERVICES,
      defaultServices
    );

    const index = cached.findIndex(
      (item) =>
        String(item._id) === id ||
        String(item.id) === id
    );

    if (method === 'GET') {
      if (index === -1) {
        throw new ApiError('Service not found', 404);
      }

      return {
        success: true,
        data: cached[index],
      };
    }

    if (method === 'PUT' || method === 'PATCH') {
      if (index === -1) {
        throw new ApiError('Service not found', 404);
      }

      const body = parseBody(options);

      const updatedService = {
        ...cached[index],
        ...body,
        _id: cached[index]._id || id,
        id: cached[index].id || id,
        updatedAt: new Date().toISOString(),
      };

      cached[index] = updatedService;

      setLocalItem(STORAGE_KEYS.SERVICES, cached);

      return {
        success: true,
        message: 'Service updated successfully',
        data: updatedService,
      };
    }

    if (method === 'DELETE') {
      if (index === -1) {
        throw new ApiError('Service not found', 404);
      }

      const deleted = cached[index];

      cached.splice(index, 1);

      setLocalItem(STORAGE_KEYS.SERVICES, cached);

      return {
        success: true,
        message: 'Service deleted successfully',
        data: deleted,
      };
    }
  }

  /* ----------------------------------------------------------
     PACKAGES
  ---------------------------------------------------------- */

  if (cleanEndpoint === '/packages') {
    const cached = getLocalItem(
      STORAGE_KEYS.PACKAGES,
      defaultPackages
    );

    if (method === 'GET') {
      const query = new URLSearchParams(
        endpoint.includes('?') ? endpoint.split('?')[1] : ''
      );

      let data = [...cached];

      const active = query.get('active');
      const featured = query.get('featured');

      if (active !== null) {
        data = data.filter(
          (item) =>
            Boolean(item.active) ===
            (active === 'true')
        );
      }

      if (featured !== null) {
        data = data.filter(
          (item) =>
            Boolean(item.featured) ===
            (featured === 'true')
        );
      }

      return {
        success: true,
        count: data.length,
        data,
      };
    }

    if (method === 'POST') {
      const body = parseBody(options);

      const id = `pkg_${Date.now()}`;

      const newPackage = {
        ...body,
        _id: id,
        id,
        active:
          body.active !== undefined
            ? body.active
            : true,
        featured: Boolean(body.featured),
        popular: Boolean(body.popular),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [...cached, newPackage];

      setLocalItem(STORAGE_KEYS.PACKAGES, updated);

      return {
        success: true,
        message: 'Package created successfully',
        data: newPackage,
      };
    }
  }

  if (cleanEndpoint.startsWith('/packages/')) {
    const id = normalizeId(
      cleanEndpoint.replace('/packages/', '')
    );

    const cached = getLocalItem(
      STORAGE_KEYS.PACKAGES,
      defaultPackages
    );

    const index = cached.findIndex(
      (item) =>
        String(item._id) === id ||
        String(item.id) === id
    );

    if (method === 'GET') {
      if (index === -1) {
        throw new ApiError('Package not found', 404);
      }

      return {
        success: true,
        data: cached[index],
      };
    }

    if (method === 'PUT' || method === 'PATCH') {
      if (index === -1) {
        throw new ApiError('Package not found', 404);
      }

      const body = parseBody(options);

      const updatedPackage = {
        ...cached[index],
        ...body,
        _id: cached[index]._id || id,
        id: cached[index].id || id,
        updatedAt: new Date().toISOString(),
      };

      cached[index] = updatedPackage;

      setLocalItem(STORAGE_KEYS.PACKAGES, cached);

      return {
        success: true,
        message: 'Package updated successfully',
        data: updatedPackage,
      };
    }

    if (method === 'DELETE') {
      if (index === -1) {
        throw new ApiError('Package not found', 404);
      }

      const deleted = cached[index];

      cached.splice(index, 1);

      setLocalItem(STORAGE_KEYS.PACKAGES, cached);

      return {
        success: true,
        message: 'Package deleted successfully',
        data: deleted,
      };
    }
  }

  /* ----------------------------------------------------------
     GALLERY
  ---------------------------------------------------------- */

  if (cleanEndpoint === '/gallery') {
    const cached = getLocalItem(
      STORAGE_KEYS.GALLERY,
      defaultGallery
    );

    if (method === 'GET') {
      const query = new URLSearchParams(
        endpoint.includes('?') ? endpoint.split('?')[1] : ''
      );

      let data = [...cached];

      const active = query.get('active');
      const category = query.get('category');

      if (active !== null) {
        data = data.filter(
          (item) =>
            Boolean(item.active) ===
            (active === 'true')
        );
      }

      if (category && category !== 'All') {
        data = data.filter(
          (item) =>
            String(item.category || '').toLowerCase() ===
            category.toLowerCase()
        );
      }

      return {
        success: true,
        count: data.length,
        data,
      };
    }

    if (method === 'POST') {
      const body = parseBody(options);

      const id = `gal_${Date.now()}`;

      const newItem = {
        ...body,
        _id: id,
        id,
        active:
          body.active !== undefined
            ? body.active
            : true,
        featured: Boolean(body.featured),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [newItem, ...cached];

      setLocalItem(STORAGE_KEYS.GALLERY, updated);

      return {
        success: true,
        message: 'Gallery item created successfully',
        data: newItem,
      };
    }
  }

  if (cleanEndpoint.startsWith('/gallery/')) {
    const id = normalizeId(
      cleanEndpoint.replace('/gallery/', '')
    );

    const cached = getLocalItem(
      STORAGE_KEYS.GALLERY,
      defaultGallery
    );

    const index = cached.findIndex(
      (item) =>
        String(item._id) === id ||
        String(item.id) === id
    );

    if (method === 'GET') {
      if (index === -1) {
        throw new ApiError('Gallery item not found', 404);
      }

      return {
        success: true,
        data: cached[index],
      };
    }

    if (method === 'PUT' || method === 'PATCH') {
      if (index === -1) {
        throw new ApiError('Gallery item not found', 404);
      }

      const body = parseBody(options);

      const updatedItem = {
        ...cached[index],
        ...body,
        _id: cached[index]._id || id,
        id: cached[index].id || id,
        updatedAt: new Date().toISOString(),
      };

      cached[index] = updatedItem;

      setLocalItem(STORAGE_KEYS.GALLERY, cached);

      return {
        success: true,
        message: 'Gallery item updated successfully',
        data: updatedItem,
      };
    }

    if (method === 'DELETE') {
      if (index === -1) {
        throw new ApiError('Gallery item not found', 404);
      }

      const deleted = cached[index];

      cached.splice(index, 1);

      setLocalItem(STORAGE_KEYS.GALLERY, cached);

      return {
        success: true,
        message: 'Gallery item deleted successfully',
        data: deleted,
      };
    }
  }

  /* ----------------------------------------------------------
     TESTIMONIALS
  ---------------------------------------------------------- */

  if (cleanEndpoint === '/testimonials') {
    const cached = getLocalItem(
      STORAGE_KEYS.TESTIMONIALS,
      defaultTestimonials
    );

    if (method === 'GET') {
      const query = new URLSearchParams(
        endpoint.includes('?') ? endpoint.split('?')[1] : ''
      );

      let data = [...cached];

      const active = query.get('active');

      if (active !== null) {
        data = data.filter(
          (item) =>
            Boolean(item.active) ===
            (active === 'true')
        );
      }

      return {
        success: true,
        count: data.length,
        data,
      };
    }

    if (method === 'POST') {
      const body = parseBody(options);

      const id = `test_${Date.now()}`;

      const newTestimonial = {
        ...body,
        _id: id,
        id,
        active:
          body.active !== undefined
            ? body.active
            : true,
        rating: Number(body.rating) || 5,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [newTestimonial, ...cached];

      setLocalItem(
        STORAGE_KEYS.TESTIMONIALS,
        updated
      );

      return {
        success: true,
        message: 'Testimonial created successfully',
        data: newTestimonial,
      };
    }
  }

  if (cleanEndpoint.startsWith('/testimonials/')) {
    const id = normalizeId(
      cleanEndpoint.replace('/testimonials/', '')
    );

    const cached = getLocalItem(
      STORAGE_KEYS.TESTIMONIALS,
      defaultTestimonials
    );

    const index = cached.findIndex(
      (item) =>
        String(item._id) === id ||
        String(item.id) === id
    );

    if (method === 'GET') {
      if (index === -1) {
        throw new ApiError('Testimonial not found', 404);
      }

      return {
        success: true,
        data: cached[index],
      };
    }

    if (method === 'PUT' || method === 'PATCH') {
      if (index === -1) {
        throw new ApiError('Testimonial not found', 404);
      }

      const body = parseBody(options);

      const updatedTestimonial = {
        ...cached[index],
        ...body,
        _id: cached[index]._id || id,
        id: cached[index].id || id,
        updatedAt: new Date().toISOString(),
      };

      cached[index] = updatedTestimonial;

      setLocalItem(
        STORAGE_KEYS.TESTIMONIALS,
        cached
      );

      return {
        success: true,
        message: 'Testimonial updated successfully',
        data: updatedTestimonial,
      };
    }

    if (method === 'DELETE') {
      if (index === -1) {
        throw new ApiError('Testimonial not found', 404);
      }

      const deleted = cached[index];

      cached.splice(index, 1);

      setLocalItem(
        STORAGE_KEYS.TESTIMONIALS,
        cached
      );

      return {
        success: true,
        message: 'Testimonial deleted successfully',
        data: deleted,
      };
    }
  }

  /* ----------------------------------------------------------
     ENQUIRIES
  ---------------------------------------------------------- */

  if (cleanEndpoint === '/enquiries') {
    const cached = getLocalItem(
      STORAGE_KEYS.ENQUIRIES,
      []
    );

    if (method === 'GET') {
      const query = new URLSearchParams(
        endpoint.includes('?') ? endpoint.split('?')[1] : ''
      );

      let data = [...cached];

      const status = query.get('status');
      const eventType = query.get('eventType');
      const search = query.get('search');

      if (status && status !== 'all') {
        data = data.filter(
          (item) =>
            String(item.status || '').toLowerCase() ===
            status.toLowerCase()
        );
      }

      if (eventType && eventType !== 'All') {
        data = data.filter(
          (item) =>
            String(item.eventType || '').toLowerCase() ===
            eventType.toLowerCase()
        );
      }

      if (search) {
        const searchValue = search.toLowerCase();

        data = data.filter((item) => {
          return (
            String(item.name || '')
              .toLowerCase()
              .includes(searchValue) ||
            String(item.email || '')
              .toLowerCase()
              .includes(searchValue) ||
            String(item.phone || '')
              .toLowerCase()
              .includes(searchValue) ||
            String(item.location || '')
              .toLowerCase()
              .includes(searchValue)
          );
        });
      }

      data.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );

      return {
        success: true,
        count: data.length,
        data,
      };
    }

    if (method === 'POST') {
      const body = parseBody(options);

      const id = `enq_${Date.now()}`;

      const newEnquiry = {
        ...body,
        _id: id,
        id,
        status: body.status || 'New',
        adminNotes:
          body.adminNotes ||
          body.notes ||
          '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updated = [newEnquiry, ...cached];

      setLocalItem(
        STORAGE_KEYS.ENQUIRIES,
        updated
      );

      return {
        success: true,
        message:
          'Enquiry submitted successfully! Our event director will reach out within 24 hours.',
        data: newEnquiry,
      };
    }
  }

  if (cleanEndpoint.startsWith('/enquiries/')) {
    const id = normalizeId(
      cleanEndpoint.replace('/enquiries/', '')
    );

    const cached = getLocalItem(
      STORAGE_KEYS.ENQUIRIES,
      []
    );

    const index = cached.findIndex(
      (item) =>
        String(item._id) === id ||
        String(item.id) === id
    );

    if (method === 'GET') {
      if (index === -1) {
        throw new ApiError('Enquiry not found', 404);
      }

      return {
        success: true,
        data: cached[index],
      };
    }

    if (method === 'PUT' || method === 'PATCH') {
      if (index === -1) {
        throw new ApiError('Enquiry not found', 404);
      }

      const body = parseBody(options);

      const updatedEnquiry = {
        ...cached[index],
        ...body,
        _id: cached[index]._id || id,
        id: cached[index].id || id,
        adminNotes:
          body.adminNotes !== undefined
            ? body.adminNotes
            : body.notes !== undefined
            ? body.notes
            : cached[index].adminNotes || '',
        updatedAt: new Date().toISOString(),
      };

      cached[index] = updatedEnquiry;

      setLocalItem(
        STORAGE_KEYS.ENQUIRIES,
        cached
      );

      return {
        success: true,
        message: 'Enquiry updated successfully',
        data: updatedEnquiry,
      };
    }

    if (method === 'DELETE') {
      if (index === -1) {
        throw new ApiError('Enquiry not found', 404);
      }

      const deleted = cached[index];

      cached.splice(index, 1);

      setLocalItem(
        STORAGE_KEYS.ENQUIRIES,
        cached
      );

      return {
        success: true,
        message: 'Enquiry deleted successfully',
        data: deleted,
      };
    }
  }

  /* ----------------------------------------------------------
     SETTINGS
  ---------------------------------------------------------- */

  if (cleanEndpoint === '/settings') {
    const cached = getLocalItem(
      STORAGE_KEYS.SETTINGS,
      defaultSettings
    );

    if (method === 'GET') {
      return {
        success: true,
        data: cached,
      };
    }

    if (method === 'PUT' || method === 'PATCH') {
      const body = parseBody(options);

      const updated = {
        ...cached,
        ...body,
        updatedAt: new Date().toISOString(),
      };

      setLocalItem(
        STORAGE_KEYS.SETTINGS,
        updated
      );

      return {
        success: true,
        message: 'Settings updated successfully',
        data: updated,
      };
    }
  }

  /* ----------------------------------------------------------
     STATS
  ---------------------------------------------------------- */

  if (cleanEndpoint === '/stats') {
    const enquiries = getLocalItem(
      STORAGE_KEYS.ENQUIRIES,
      []
    );

    const services = getLocalItem(
      STORAGE_KEYS.SERVICES,
      defaultServices
    );

    const packages = getLocalItem(
      STORAGE_KEYS.PACKAGES,
      defaultPackages
    );

    const gallery = getLocalItem(
      STORAGE_KEYS.GALLERY,
      defaultGallery
    );

    const normalizeStatus = (status) => {
      const value = String(status || '')
        .trim()
        .toLowerCase()
        .replace(/-/g, ' ');

      if (value === 'new') return 'New';
      if (value === 'contacted') return 'Contacted';
      if (
        value === 'in progress' ||
        value === 'inprogress'
      ) {
        return 'In Progress';
      }
      if (value === 'confirmed') return 'Confirmed';
      if (value === 'completed') return 'Completed';
      if (
        value === 'cancelled' ||
        value === 'canceled'
      ) {
        return 'Cancelled';
      }

      return 'New';
    };

    const newEnquiries = enquiries.filter(
      (item) =>
        normalizeStatus(item.status) === 'New'
    ).length;

    const inProgressEnquiries = enquiries.filter(
      (item) =>
        normalizeStatus(item.status) ===
        'In Progress'
    ).length;

    const confirmedEnquiries = enquiries.filter(
      (item) =>
        normalizeStatus(item.status) ===
        'Confirmed'
    ).length;

    const completedEnquiries = enquiries.filter(
      (item) =>
        normalizeStatus(item.status) ===
        'Completed'
    ).length;

    return {
      success: true,
      data: {
        totalEnquiries: enquiries.length,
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

        totalServices: services.filter(
          (item) => item.active
        ).length,

        totalPackages: packages.filter(
          (item) => item.active
        ).length,

        totalGallery: gallery.filter(
          (item) => item.active
        ).length,

        mongoConnected: false,
      },
    };
  }

  /* ----------------------------------------------------------
     SEED
  ---------------------------------------------------------- */

  if (
    cleanEndpoint === '/seed' &&
    (method === 'POST' || method === 'GET')
  ) {
    setLocalItem(
      STORAGE_KEYS.SERVICES,
      defaultServices
    );

    setLocalItem(
      STORAGE_KEYS.PACKAGES,
      defaultPackages
    );

    setLocalItem(
      STORAGE_KEYS.GALLERY,
      defaultGallery
    );

    setLocalItem(
      STORAGE_KEYS.TESTIMONIALS,
      defaultTestimonials
    );

    setLocalItem(
      STORAGE_KEYS.SETTINGS,
      defaultSettings
    );

    removeLocalItem(STORAGE_KEYS.ENQUIRIES);

    return {
      success: true,
      message:
        'Local storage reset and re-seeded with demo data',
    };
  }

  /* ----------------------------------------------------------
     UNKNOWN ENDPOINT
  ---------------------------------------------------------- */

  throw new ApiError(
    `No offline fallback is available for ${method} ${cleanEndpoint}`,
    503
  );
}

/* ============================================================
   PUBLIC API
============================================================ */

export const api = {
  /* ----------------------------------------------------------
     AUTH
  ---------------------------------------------------------- */

  async login(email, password) {
    if (!email || !password) {
      throw new ApiError(
        'Please provide both email and password',
        400
      );
    }

    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: String(email).trim(),
        password: String(password),
      }),
    });
  },

  async getMe() {
    return request('/auth/me');
  },

  /* ----------------------------------------------------------
     SERVICES
  ---------------------------------------------------------- */

  async getServices(params = {}) {
    const query = new URLSearchParams(params).toString();

    return request(
      `/services${query ? `?${query}` : ''}`
    );
  },

  async getService(id) {
    return request(
      `/services/${encodeURIComponent(id)}`
    );
  },

  async createService(data) {
    return request('/services', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateService(id, data) {
    return request(
      `/services/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  },

  async deleteService(id) {
    return request(
      `/services/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    );
  },

  /* ----------------------------------------------------------
     PACKAGES
  ---------------------------------------------------------- */

  async getPackages(params = {}) {
    const query = new URLSearchParams(params).toString();

    return request(
      `/packages${query ? `?${query}` : ''}`
    );
  },

  async getPackage(id) {
    return request(
      `/packages/${encodeURIComponent(id)}`
    );
  },

  async createPackage(data) {
    return request('/packages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updatePackage(id, data) {
    return request(
      `/packages/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  },

  async deletePackage(id) {
    return request(
      `/packages/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    );
  },

  /* ----------------------------------------------------------
     GALLERY
  ---------------------------------------------------------- */

  async getGallery(params = {}) {
    const query = new URLSearchParams(params).toString();

    return request(
      `/gallery${query ? `?${query}` : ''}`
    );
  },

  async getGalleryItem(id) {
    return request(
      `/gallery/${encodeURIComponent(id)}`
    );
  },

  async createGalleryItem(data) {
    return request('/gallery', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateGalleryItem(id, data) {
    return request(
      `/gallery/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  },

  async deleteGalleryItem(id) {
    return request(
      `/gallery/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    );
  },

  /* ----------------------------------------------------------
     ENQUIRIES
  ---------------------------------------------------------- */

  async submitEnquiry(data) {
    return request('/enquiries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getEnquiries(params = {}) {
    const query = new URLSearchParams(params).toString();

    return request(
      `/enquiries${query ? `?${query}` : ''}`
    );
  },

  async getEnquiry(id) {
    return request(
      `/enquiries/${encodeURIComponent(id)}`
    );
  },

  async updateEnquiry(id, data) {
    return request(
      `/enquiries/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  },

  async deleteEnquiry(id) {
    return request(
      `/enquiries/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    );
  },

  /* ----------------------------------------------------------
     TESTIMONIALS
  ---------------------------------------------------------- */

  async getTestimonials(params = {}) {
    const query = new URLSearchParams(params).toString();

    return request(
      `/testimonials${query ? `?${query}` : ''}`
    );
  },

  async getTestimonial(id) {
    return request(
      `/testimonials/${encodeURIComponent(id)}`
    );
  },

  async createTestimonial(data) {
    return request('/testimonials', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateTestimonial(id, data) {
    return request(
      `/testimonials/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  },

  async deleteTestimonial(id) {
    return request(
      `/testimonials/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    );
  },

  /* ----------------------------------------------------------
     SETTINGS
  ---------------------------------------------------------- */

  async getSettings() {
    return request('/settings');
  },

  async updateSettings(data) {
    return request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  /* ----------------------------------------------------------
     STATS
  ---------------------------------------------------------- */

  async getStats() {
    return request('/stats');
  },

  /* ----------------------------------------------------------
     SEED
  ---------------------------------------------------------- */

  async reseedData() {
    return request('/seed', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
};

/* ============================================================
   OPTIONAL EXPORTS
============================================================ */

export {
  API_BASE_URL,
  STORAGE_KEYS,
};