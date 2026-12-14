// Base URL for API - Update this with your actual backend URL
const BASE_URL = 
"http://localhost:9020";
// "https://api.bikanerbakeryy.com";

export const ENDPOINTS = {
  GET_FRANCHISE_STOCK_REQUESTS: `${BASE_URL}/franchise-stock-requests`,
  UPDATE_FRANCHISE_STOCK_REQUEST: (id: string) => `${BASE_URL}/franchise-stock-requests/${encodeURIComponent(id)}`,

  // Authentication
  LOGIN: `${BASE_URL}/auth/login`,
  LOGOUT: `${BASE_URL}/auth/logout`,
  PROFILE: `${BASE_URL}/auth/profile`,

  // Permissions
  GET_PERMISSIONS: `${BASE_URL}/permissions`,

  // Roles
  GET_ROLES: `${BASE_URL}/roles`,
  GET_ROLE: (id: string) => `${BASE_URL}/roles/${id}`,
  CREATE_ROLE: `${BASE_URL}/roles`,
  UPDATE_ROLE: (id: string) => `${BASE_URL}/roles/${id}`,
  DELETE_ROLE: (id: string) => `${BASE_URL}/roles/${id}`,
  TOGGLE_ROLE_STATUS: (id: string) => `${BASE_URL}/roles/${id}/toggle-status`,

  // Users/Staff
  GET_USERS: `${BASE_URL}/users`,
  GET_USER: (id: string) => `${BASE_URL}/users/${id}`,
  CREATE_USER: `${BASE_URL}/users`,
  UPDATE_USER: (id: string) => `${BASE_URL}/users/${id}`,
  DELETE_USER: (id: string) => `${BASE_URL}/users/${id}`,
  TOGGLE_USER_STATUS: (id: string) => `${BASE_URL}/users/${id}/toggle-status`,

  // Categories
  GET_CATEGORIES: `${BASE_URL}/categories`,
  GET_CATEGORY: (id: string) => `${BASE_URL}/categories/${id}`,
  CREATE_CATEGORY: `${BASE_URL}/categories`,
  UPDATE_CATEGORY: (id: string) => `${BASE_URL}/categories/${id}`,
  DELETE_CATEGORY: (id: string) => `${BASE_URL}/categories/${id}`,

  // Standalone packaging boxes and their size/weight variants
  GET_BOXES: `${BASE_URL}/boxes`,
  CREATE_BOX: `${BASE_URL}/boxes`,
  UPDATE_BOX: (id: string) => `${BASE_URL}/boxes/${encodeURIComponent(id)}`,
  DELETE_BOX: (id: string) => `${BASE_URL}/boxes/${encodeURIComponent(id)}`,

  // Products
  GET_PRODUCTS: `${BASE_URL}/products`,
  GET_PRODUCTS_SELECTION: `${BASE_URL}/products`,
  GET_PRODUCT: (id: string) => `${BASE_URL}/products/${id}`,
  CREATE_PRODUCT: `${BASE_URL}/products`,
  IMPORT_PRODUCTS_CSV: `${BASE_URL}/products/import-csv`,
  UPLOAD_PRODUCT_IMAGES: `${BASE_URL}/products/upload-images`,
  UPDATE_PRODUCT: (id: string) => `${BASE_URL}/products/${id}`,
  DELETE_PRODUCT: (id: string) => `${BASE_URL}/products/${id}`,

  // Zones
  GET_ZONES: `${BASE_URL}/zones`,
  GET_ZONE: (id: string) => `${BASE_URL}/zones/${id}`,
  CREATE_ZONE: `${BASE_URL}/zones`,
  UPDATE_ZONE: (id: string) => `${BASE_URL}/zones/${id}`,
  DELETE_ZONE: (id: string) => `${BASE_URL}/zones/${id}`,

  // Cities
  GET_CITIES: `${BASE_URL}/cities`,
  GET_CITY: (id: string) => `${BASE_URL}/cities/${id}`,
  CREATE_CITY: `${BASE_URL}/cities`,
  UPDATE_CITY: (id: string) => `${BASE_URL}/cities/${id}`,
  DELETE_CITY: (id: string) => `${BASE_URL}/cities/${id}`,

  // Orders
  GET_ORDERS: `${BASE_URL}/orders`,
  GET_ORDER: (id: string) => `${BASE_URL}/orders/${id}`,
  CREATE_ORDER: `${BASE_URL}/orders`,
  UPDATE_ORDER: (id: string) => `${BASE_URL}/orders/${id}`,
  UPDATE_ORDER_STATUS: (id: string) => `${BASE_URL}/orders/${id}/status`,
  CANCEL_ORDER: (id: string) => `${BASE_URL}/orders/${id}/cancel`,
  GENERATE_INVOICE: (id: string) => `${BASE_URL}/orders/${id}/invoice`,

  // Normal Orders
  GET_NORMAL_ORDERS: `${BASE_URL}/orders/normal`,
  GET_NORMAL_ORDER: (id: string) => `${BASE_URL}/orders/normal/${id}`,

  // Bulk Orders
  GET_BULK_ORDERS: `${BASE_URL}/orders/bulk`,
  GET_BULK_ORDER: (id: string) => `${BASE_URL}/orders/bulk/${id}`,
  GET_BULK_ORDER_REQUESTS: `${BASE_URL}/bulk-order-requests`,
  UPDATE_BULK_ORDER_REQUEST_STATUS: (id: string) => `${BASE_URL}/bulk-order-requests/${id}/status`,

  // Seller Approvals
  GET_SELLER_APPLICATIONS: `${BASE_URL}/seller-applications`,
  APPROVE_SELLER_APPLICATION: (id: string) =>
    `${BASE_URL}/seller-applications/${id}/approve`,
  REJECT_SELLER_APPLICATION: (id: string) =>
    `${BASE_URL}/seller-applications/${id}/reject`,

  // Franchise (store) management — see PART A3/A4 of the franchise task plan.
  GET_FRANCHISES: `${BASE_URL}/franchises`,
  GET_FRANCHISE: (id: string) => `${BASE_URL}/franchises/${id}`,
  // Used by the admin detail page instead of GET_FRANCHISE, so the
  // browser URL shows a readable slug rather than the raw _id.
  GET_FRANCHISE_BY_SLUG: (slug: string) =>
    `${BASE_URL}/franchises/slug/${slug}`,
  CREATE_FRANCHISE: `${BASE_URL}/franchises`,
  UPDATE_FRANCHISE: (id: string) => `${BASE_URL}/franchises/${id}`,
  SET_FRANCHISE_STATUS: (id: string) => `${BASE_URL}/franchises/${id}/status`,
  DELETE_FRANCHISE: (id: string) => `${BASE_URL}/franchises/${id}`,

  // Per-store catalog management — add/edit/remove a product from one
  // franchise's inventory. Admin equivalent of the store-manager app's
  // own franchiseProductController.js endpoints.
  ADD_FRANCHISE_PRODUCT: (franchiseId: string) =>
    `${BASE_URL}/franchises/${franchiseId}/products`,
  UPDATE_FRANCHISE_PRODUCT: (franchiseId: string, productId: string) =>
    `${BASE_URL}/franchises/${franchiseId}/products/${productId}`,
  REMOVE_FRANCHISE_PRODUCT: (franchiseId: string, productId: string) =>
    `${BASE_URL}/franchises/${franchiseId}/products/${productId}`,

  // Hands a pending order off to a franchise store (first assignment or
  // reassignment after a rejection) — lives under /orders on the backend,
  // not /franchises, so it's kept here alongside the other order endpoints.
  ASSIGN_ORDER_TO_FRANCHISE: (orderId: string) =>
    `${BASE_URL}/orders/${orderId}/assign-franchise`,

  // Wallet
  GET_WALLET: `${BASE_URL}/wallet`,
  GET_WALLET_TRANSACTIONS: `${BASE_URL}/wallet/transactions`,
  ADD_WALLET_BALANCE: `${BASE_URL}/wallet/add-balance`,
  WITHDRAW_WALLET_BALANCE: `${BASE_URL}/wallet/withdraw`,

  // Dashboard
  GET_DASHBOARD_STATS: `${BASE_URL}/dashboard/stats`,
  GET_DASHBOARD_CHARTS: `${BASE_URL}/dashboard/charts`,
  GET_DASHBOARD_RECENT_ORDERS: `${BASE_URL}/dashboard/recent-orders`,
  GET_DASHBOARD_TOP_PRODUCTS: `${BASE_URL}/dashboard/top-products`,
  GET_DASHBOARD_INVENTORY_STATUS: `${BASE_URL}/dashboard/inventory-status`,
  GET_DASHBOARD_TOTAL_REVENUE: `${BASE_URL}/dashboard/total-revenue`,
  GET_DASHBOARD_MONTHLY_TRENDS: `${BASE_URL}/dashboard/monthly-trends`,
  GET_DASHBOARD_SELLER_APPLICATIONS: `${BASE_URL}/dashboard/seller-applications`,

  // Theme
  GET_THEME: `${BASE_URL}/theme`,
  UPDATE_THEME: `${BASE_URL}/theme`,

  // Profile
  GET_PROFILE: `${BASE_URL}/profile`,
  UPDATE_PROFILE: `${BASE_URL}/profile`,
  CHANGE_PASSWORD: `${BASE_URL}/profile/change-password`,

  // Settings
  GET_SETTINGS: `${BASE_URL}/settings`,
  UPDATE_SETTINGS: `${BASE_URL}/settings`,

  // Offers
  GET_OFFERS: `${BASE_URL}/offers`,
  GET_OFFER: (id: string) => `${BASE_URL}/offers/${id}`,
  CREATE_OFFER: `${BASE_URL}/offers`,
  UPDATE_OFFER: (id: string) => `${BASE_URL}/offers/${id}`,
  DELETE_OFFER: (id: string) => `${BASE_URL}/offers/${id}`,

  // Banners
  BANNERS_GET: `${BASE_URL}/banners`,
  BANNERS_CREATE: `${BASE_URL}/banners`,
  BANNERS_UPDATE: (id: string) => `${BASE_URL}/banners/${id}`,
  BANNERS_DELETE: (id: string) => `${BASE_URL}/banners/${id}`,

  // Notifications
  GET_NOTIFICATIONS: `${BASE_URL}/admin-notifications`,
  MARK_ALL_NOTIFICATIONS_READ: `${BASE_URL}/admin-notifications/read`,
  MARK_NOTIFICATION_READ: (id: string) =>
    `${BASE_URL}/admin-notifications/${id}/read`,
  DELETE_NOTIFICATION: (id: string) => `${BASE_URL}/admin-notifications/${id}`,
} as const;
