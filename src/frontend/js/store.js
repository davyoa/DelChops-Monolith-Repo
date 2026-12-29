document.addEventListener('alpine:init', () => {
Alpine.data('dcApp', () => ({
  // --- View / routing state ---
  view: 'splash',
  dark: false,
  loading: false,

  // --- Auth state ---
  user: null,
  token: null,
  appMode: 'customer',
  signupError: '',
  loginError: '',
  loginNotice: '',
  signupFirstName: '',
  signupLastName: '',
  signupEmail: '',
  signupPhone: '',
  signupPassword: '',
  showSignupPassword: false,
  loginEmail: '',
  loginPassword: '',
  showLoginPassword: false,

  // --- Cart state ---
  cart: { items: [], vendorId: null, vendorName: '' },
  deliveryLocation: '',
  paymentMethod: 'momo',
  checkoutError: '',
  showPaymentModal: false,
  pendingPaymentOrder: null,

  // --- Order state ---
  orderCode: 'ORD-84920',

  // --- Order tracker computed ---
  get orderStatus() {
    const latest = this.orders.find(order => order.code === this.orderCode) || this.orders[0];
    return latest ? latest.status : 'pending';
  },
  get orderProgressText() {
    const order = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    const s = this.orderStatus;
    const i = order.indexOf(s);
    if (i < 0) return 'Order Placed';
    return 'Step ' + (i + 1) + ' of 5 · ' + (s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' '));
  },
  get orderProgressStep() {
    const order = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    const i = order.indexOf(this.orderStatus);
    return i < 0 ? 1 : i + 1;
  },
  get orderPaymentText() {
    const latest = this.orders.find(order => order.code === this.orderCode) || this.orders[0];
    if (!latest || latest.payment === 'pending') return 'Payment Pending';
    if (latest.payment === 'failed') return 'Payment Failed';
    return latest.paymentConfirmed ? 'Payment confirmed by shop' : 'Paid · awaiting shop confirmation';
  },

  // --- Profile state ---
  profileName: 'Michael Owusu',
  profileEmail: 'michaelowusu@gmail.com',
  profilePhone: '+233 24 555 0192',
  interfaceLanguage: 'English',
  mealLanguage: 'English',
  vendorOpen: true,
  vendorId: 1,
  vendorProfileDraft: { name: 'Iklina Kitchen', location: 'Central University Cafeteria', phone: '+233 24 555 0101' },
  vendorProfileError: '',
  vendorProfileMessage: '',
  menuFormOpen: false,
  menuFormError: '',
  menuFormMessage: '',
  editingMenuItemId: null,
  menuItemDraft: { name: '', desc: '', price: '', category: 'Meals', template: 'none', available: true },
  customizingItem: null,
  dishBuilder: {
    extraRice: 0, chicken: 0, fish: 0, eggs: 0, sauce: '', sides: [],
    extraSwallow: 0, swallowProtein: 'none', soup: '',
    drinkFlavor: 'Classic', extraPearls: false, noIce: false,
  },
  dishOptionPrices: { rice: 5, chicken: 15, fish: 15, egg: 4, sauce: 3, side: 5, swallow: 4, protein: 12, soup: 5, pearls: 5 },

  queueTab: 'New / Pending',
  shopSearch: '',
  shopFilter: 'all',
  shopCategory: 'all',
  favoriteVendorIds: [1, 2],
  favoriteFoodIds: [101, 201],

  // --- Mock data ---
  vendors: [
    { id: 1, name: 'Iklina Kitchen', location: 'Central University Cafeteria', phone: '+233 24 555 0101', active: true, rating: 4.8, categories: ['Meals'], isNew: false },
    { id: 2, name: 'Check Check City', location: 'Central University Cafeteria', phone: '+233 24 555 0102', active: true, rating: 4.6, categories: ['Meals', 'Snacks'], isNew: false },
    { id: 3, name: 'Joesam Kitchen', location: 'Central University Cafeteria', phone: '+233 24 555 0103', active: false, rating: 4.4, categories: ['Quick Meals'], isNew: false },
    { id: 4, name: 'Perfect Kitchen', location: 'Blue Hostel Junction', phone: '+233 24 555 0104', active: true, rating: 4.9, categories: ['Drinks', 'Snacks'], isNew: true },
  ],
  menuItems: [
    { id: 101, vendorId: 1, name: 'Fried Rice Plate', price: 40.00, desc: 'Rice, Fried Chicken, Boiled Egg, Salad & Shito', available: true, category: 'Meals', template: 'rice' },
    { id: 102, vendorId: 1, name: 'Jollof with Chicken', price: 35.00, desc: 'Smoky party jollof with grilled chicken', available: true, category: 'Meals', template: 'rice' },
    { id: 103, vendorId: 1, name: 'Waakye & Stew', price: 25.00, desc: 'Rice and beans with stew, egg, and spaghetti', available: false, category: 'Meals', template: 'rice' },
    { id: 104, vendorId: 1, name: 'Banku & Grilled Fish', price: 38.00, desc: 'Banku served with grilled fish and pepper', available: true, category: 'Meals', template: 'swallow' },
    { id: 201, vendorId: 2, name: 'Wok-Fried Rice', price: 30.00, desc: 'Freshly wok-fried rice with vegetables', available: true, category: 'Meals', template: 'rice' },
    { id: 202, vendorId: 2, name: 'Spicy Wings', price: 28.00, desc: 'Crispy spicy chicken wings with dip', available: true, category: 'Snacks', template: 'none' },
    { id: 401, vendorId: 4, name: 'Classic Milk Tea', price: 18.00, desc: 'Creamy milk tea, shaken fresh to order', available: true, category: 'Drinks', template: 'drink' },
    { id: 402, vendorId: 4, name: 'Fruit Cooler', price: 14.00, desc: 'Chilled seasonal fruit drink', available: true, category: 'Drinks', template: 'drink' },
  ],
  orders: [
    { code: 'ORD-84920', vendorId: 1, vendor: 'Iklina Kitchen', date: 'Today 12:45 PM', createdAt: Date.now() - 3600000, total: 40.00, status: 'delivered', payment: 'successful', paymentConfirmed: true, paymentMethod: 'Mobile Money', location: 'Male Hostel Block C, Room 304', items: [{ name: 'Fried Rice Plate', qty: 1, price: 40.00 }] },
    { code: 'ORD-84918', vendorId: 2, vendor: 'Check Check City', date: 'Yesterday 6:20 PM', createdAt: Date.now() - 86400000, total: 30.00, status: 'preparing', payment: 'successful', paymentConfirmed: true, paymentMethod: 'Card', location: 'Female Hostel Annex', items: [{ name: 'Wok-Fried Rice', qty: 1, price: 30.00 }] },
    { code: 'ORD-84915', vendorId: 4, vendor: 'Perfect Kitchen', date: 'Mon 1:10 PM', createdAt: Date.now() - 3 * 86400000, total: 55.00, status: 'cancelled', payment: 'failed', paymentConfirmed: false, paymentMethod: 'Mobile Money', location: 'North Gate', items: [{ name: 'Jollof with Chicken', qty: 1, price: 55.00 }] },
  ],
  vendorOrders: [
    { code: 'ORD-84920', vendorId: 1, customer: 'Michael Owusu', phone: '+233 24 555 0192', location: 'Male Hostel Block C', items: [{ name: 'Fried Rice Plate', qty: 1, price: 40.00 }], total: 40.00, status: 'delivered', payment: 'successful', paymentConfirmed: true, accepted: true, time: '12:45 PM', createdAt: Date.now() - 3600000 },
    { code: 'ORD-84918', vendorId: 2, customer: 'Ama Serwaa', phone: '+233 24 555 0193', location: 'Female Hostel Annex', items: [{ name: 'Wok-Fried Rice', qty: 1, price: 30.00 }], total: 30.00, status: 'preparing', payment: 'successful', paymentConfirmed: true, accepted: true, time: '12:10 PM', createdAt: Date.now() - 86400000 },
  ],
  adminUsers: [
    { name: 'Michael Owusu', role: 'customer', active: true },
    { name: 'Iklina Kitchen', role: 'vendor', active: true },
    { name: 'Ama Serwaa', role: 'customer', active: true },
    { name: 'Perfect Kitchen', role: 'vendor', active: false },
  ],
  adminOrders: [
    { code: 'ORD-84920', vendor: 'Iklina Kitchen', customer: 'Michael Owusu', total: 40.00, status: 'delivered', payment: 'successful', ref: 'PAY_99281' },
    { code: 'ORD-84918', vendor: 'Check Check City', customer: 'Ama Serwaa', total: 30.00, status: 'preparing', payment: 'successful', ref: 'PAY_99280' },
    { code: 'ORD-84915', vendor: 'Perfect Kitchen', customer: 'Kwame Nkrumah', total: 55.00, status: 'cancelled', payment: 'failed', ref: 'PAY_99279' },
  ],

  selectedVendor: null,

  // --- Computed / derived ---
  get vendorMenuItems() {
    const vendorId = this.view === 'vendor-menu' ? this.vendorId : (this.selectedVendor?.id ?? this.vendorId);
    return this.menuItems.filter(item => item.vendorId === vendorId);
  },
  get managedVendor() {
    return this.vendors.find(vendor => vendor.id === this.vendorId) || this.vendors[0];
  },
  get shopCategoryOptions() {
    const categories = new Set([
      ...this.vendors.flatMap(vendor => vendor.categories || []),
      ...this.menuItems.map(item => item.category).filter(Boolean),
    ]);
    return ['all', 'new', ...categories];
  },
  get filteredVendorOrders() {
    const tabs = {
      'New / Pending': ['pending'],
      'In Kitchen': ['confirmed', 'preparing'],
      'Out for Delivery': ['out_for_delivery'],
      'Completed / Cancelled': ['delivered', 'cancelled'],
    };
    return this.vendorOrders.filter(order =>
      order.vendorId === this.vendorId
      && order.payment !== 'failed'
      && tabs[this.queueTab].includes(order.status)
    );
  },
  get vendorTodayOrders() {
    const today = new Date().toDateString();
    return this.vendorOrders.filter(order => {
      const customerOrder = this.orders.find(item => item.code === order.code);
      const createdAt = order.createdAt || customerOrder?.createdAt;
      return order.vendorId === this.vendorId
        && order.payment !== 'failed'
        && createdAt
        && new Date(createdAt).toDateString() === today;
    });
  },
  get vendorNeedsAttentionCount() {
    return this.vendorOrders.filter(order =>
      order.vendorId === this.vendorId
      && order.payment === 'successful'
      && (order.status === 'pending' || order.status === 'confirmed' || order.status === 'preparing' || order.status === 'out_for_delivery')
      && (!order.paymentConfirmed || !order.accepted)
    ).length;
  },
  get vendorTodaySales() {
    return this.vendorTodayOrders.reduce((total, order) =>
      order.payment === 'successful' ? total + Number(order.total || 0) : total, 0);
  },
  get vendorRecentOrders() {
    return this.vendorOrders
      .filter(order => order.vendorId === this.vendorId)
      .slice(0, 3);
  },
  get latestOrder() {
    return this.orders[0] || null;
  },
  get weeklySpendTotal() {
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    return this.orders.reduce((total, order) => {
      const createdAt = Number(order.createdAt) || 0;
      return order.payment === 'successful' && createdAt >= weekAgo && createdAt <= now
        ? total + Number(order.total || 0)
        : total;
    }, 0);
  },
  get favoriteSpotSummary() {
    return this.favoriteVendors.length
      ? this.favoriteVendors.map(vendor => vendor.name).join(', ')
      : 'No favourite shops yet';
  },
  get dishBuilderTotal() {
    if (!this.customizingItem) return 0;
    const item = this.customizingItem;
    const builder = this.dishBuilder;
    const prices = this.dishOptionPrices;
    let extras = 0;
    if (item.template === 'rice') {
      extras += this.optionQuantity(builder.extraRice) * prices.rice;
      extras += this.optionQuantity(builder.chicken) * prices.chicken
        + this.optionQuantity(builder.fish) * prices.fish
        + this.optionQuantity(builder.eggs) * prices.egg;
      if (builder.sauce) extras += prices.sauce;
      extras += builder.sides.length * prices.side;
    } else if (item.template === 'swallow') {
      extras += this.optionQuantity(builder.extraSwallow) * prices.swallow;
      if (builder.swallowProtein !== 'none') extras += prices.protein;
      if (builder.soup) extras += prices.soup;
    } else if (item.template === 'drink' && builder.extraPearls) {
      extras += prices.pearls;
    }
    return item.price + extras;
  },
  optionQuantity(value) {
    return Math.max(0, Math.min(5, Math.floor(Number(value) || 0)));
  },
  get favoriteVendors() {
    return this.vendors.filter(v => this.favoriteVendorIds.includes(v.id));
  },
  get favoriteFoods() {
    return this.menuItems.filter(item => this.favoriteFoodIds.includes(item.id));
  },
  get filteredShops() {
    const query = this.shopSearch.trim().toLowerCase();
    return this.vendors.filter(v => {
      const matchesQuery = !query || (v.name + ' ' + v.location + ' ' + (v.categories || []).join(' ')).toLowerCase().includes(query);
      const matchesFilter = this.shopFilter === 'all'
        || (this.shopFilter === 'open' && v.active)
        || (this.shopFilter === 'favorites' && this.favoriteVendorIds.includes(v.id));
      const matchesCategory = this.shopCategory === 'all'
        || (this.shopCategory === 'new' && v.isNew)
        || (v.categories || []).includes(this.shopCategory)
        || this.menuItems.some(item => item.vendorId === v.id && item.category === this.shopCategory);
      return matchesQuery && matchesFilter && matchesCategory;
    });
  },
  get recentOrders() {
    return this.orders.slice(0, 2);
  },
  get unreadNotificationCount() {
    return this.notifications.filter(notification => !notification.read).length;
  },
  notifications: [],

  // --- Lifecycle ---
  init() {
    this.dark = localStorage.getItem('dc_dark') === 'true';
    if (this.dark) document.documentElement.classList.add('dark');
    const savedCatalog = localStorage.getItem('dc_catalog');
    if (savedCatalog) {
      const catalog = JSON.parse(savedCatalog);
      if (Array.isArray(catalog.vendors) && Array.isArray(catalog.menuItems)) {
        this.vendors = catalog.vendors;
        this.menuItems = catalog.menuItems;
      }
    }
    const savedOrders = localStorage.getItem('dc_orders');
    if (savedOrders) {
      const saved = JSON.parse(savedOrders);
      if (Array.isArray(saved.orders) && Array.isArray(saved.vendorOrders)) {
        this.orders = saved.orders;
        this.vendorOrders = saved.vendorOrders;
      }
    }
    const saved = localStorage.getItem('dc_user');
    if (saved) this.user = JSON.parse(saved);
    const savedMode = localStorage.getItem('dc_active_mode');
    this.appMode = savedMode === 'vendor' || (!savedMode && this.user?.role === 'vendor')
      ? 'vendor'
      : 'customer';
    if (this.user) this.user = { ...this.user, role: this.appMode };
    const savedFavorites = localStorage.getItem('dc_favorites');
    if (savedFavorites) {
      const favorites = JSON.parse(savedFavorites);
      this.favoriteVendorIds = favorites.vendors || this.favoriteVendorIds;
      this.favoriteFoodIds = favorites.foods || this.favoriteFoodIds;
    }
    const savedToken = localStorage.getItem('dc_token');
    if (savedToken) this.token = savedToken;
    const savedProfile = localStorage.getItem('dc_profile');
    if (savedProfile) {
      const p = JSON.parse(savedProfile);
      this.profileName = p.name || this.profileName;
      this.profileEmail = p.email || this.profileEmail;
      this.profilePhone = p.phone || this.profilePhone;
      this.interfaceLanguage = p.interfaceLanguage || this.interfaceLanguage;
      this.mealLanguage = p.mealLanguage || this.mealLanguage;
      if (this.user) {
        this.user = {
          ...this.user,
          name: this.profileName,
          email: this.profileEmail,
          phone: this.profilePhone,
        };
      }
    }
    const savedNotifications = localStorage.getItem('dc_notifications');
    if (savedNotifications) this.notifications = JSON.parse(savedNotifications);
    const managedVendor = this.managedVendor;
    if (managedVendor) {
      this.vendorProfileDraft = {
        name: managedVendor.name,
        location: managedVendor.location,
        phone: managedVendor.phone,
      };
      this.vendorOpen = managedVendor.active;
    }
    if (this.token && !this.user) {
      this.user = { name: 'Michael Owusu', email: 'michaelowusu@gmail.com', role: 'customer', phone: '+233 24 555 0192', isActive: true, emailVerified: true };
      localStorage.setItem('dc_user', JSON.stringify(this.user));
    }
    localStorage.setItem('dc_active_mode', this.appMode);
    window.addEventListener('resize', () => {
      window.requestAnimationFrame(() => this.updateScrollFades());
    });
    this.initializeRouting();
    this.refreshIcons();
  },
  updateScrollFade(element) {
    const maxScroll = element.scrollWidth - element.clientWidth;
    element.classList.toggle('has-scroll-left', element.scrollLeft > 1);
    element.classList.toggle('has-scroll-right', maxScroll - element.scrollLeft > 1);
  },
  updateScrollFades() {
    document.querySelectorAll('.scroll-fade').forEach(element => this.updateScrollFade(element));
  },
  refreshIcons() {
    window.requestAnimationFrame(() => window.lucide?.createIcons());
  },

  // --- Navigation ---
  pathForView(view) {
    const paths = {
      splash: '/',
      signup: '/signup',
      login: '/login',
      'customer-home': '/home',
      shops: '/shops',
      cart: '/cart',
      'order-confirmation': `/orders/${encodeURIComponent(this.orderCode)}/confirmation`,
      'order-tracker': `/orders/${encodeURIComponent(this.orderCode)}/track`,
      'order-failed': `/orders/${encodeURIComponent(this.orderCode)}/failed`,
      'my-orders': '/orders',
      notifications: '/notifications',
      profile: '/profile',
      'vendor-profile': '/vendor/profile',
      'vendor-home': '/vendor/home',
      'vendor-menu': '/vendor/menu',
      'vendor-queue': '/vendor/queue',
      'admin-users': '/admin/users',
      'admin-orders': '/admin/orders',
    };
    if (view === 'storefront') {
      return this.selectedVendor ? `/shops/${this.selectedVendor.id}` : '/shops';
    }
    if (view === 'shops') {
      const params = new URLSearchParams();
      if (this.shopSearch.trim()) params.set('q', this.shopSearch.trim());
      if (this.shopFilter !== 'all') params.set('filter', this.shopFilter);
      if (this.shopCategory !== 'all') params.set('category', this.shopCategory);
      const query = params.toString();
      return query ? `/shops?${query}` : '/shops';
    }
    return paths[view] || '/';
  },
  routeFromLocation() {
    const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
    const params = new URLSearchParams(window.location.search);
    const shopMatch = pathname.match(/^\/shops\/(\d+)$/);
    if (shopMatch) {
      const vendorId = Number(shopMatch[1]);
      return this.vendors.some(vendor => vendor.id === vendorId)
        ? { view: 'storefront', vendorId }
        : { view: 'shops', canonicalPath: '/shops' };
    }
    const orderMatch = pathname.match(/^\/orders\/([A-Za-z0-9_-]+)\/(confirmation|track|failed)$/);
    if (orderMatch) {
      return {
        view: orderMatch[2] === 'confirmation'
          ? 'order-confirmation'
          : orderMatch[2] === 'failed' ? 'order-failed' : 'order-tracker',
        orderCode: orderMatch[1],
      };
    }
    const routes = {
      '/': 'splash',
      '/signup': 'signup',
      '/login': 'login',
      '/home': 'customer-home',
      '/shops': 'shops',
      '/cart': 'cart',
      '/order-failed': 'order-failed',
      '/orders': 'my-orders',
      '/notifications': 'notifications',
      '/profile': 'profile',
      '/vendor/profile': 'vendor-profile',
      '/vendor/home': 'vendor-home',
      '/vendor/menu': 'vendor-menu',
      '/vendor/queue': 'vendor-queue',
      '/admin/users': 'admin-users',
      '/admin/orders': 'admin-orders',
    };
    const view = routes[pathname];
    if (!view) {
      const fallbackView = !this.user
        ? 'splash'
        : this.appMode === 'vendor' ? 'vendor-home' : 'customer-home';
      const canonicalPath = fallbackView === 'vendor-home'
        ? '/vendor/home'
        : fallbackView === 'customer-home' ? '/home' : '/';
      return { view: fallbackView, canonicalPath };
    }
    return {
      view,
      shopSearch: params.get('q') || '',
      shopFilter: ['all', 'open', 'favorites'].includes(params.get('filter')) ? params.get('filter') : 'all',
      shopCategory: this.shopCategoryOptions.includes(params.get('category')) ? params.get('category') : 'all',
    };
  },
  initializeRouting() {
    const state = window.history.state;
    if (!state || state.dcChops !== true) {
      window.history.replaceState({ dcChops: true, index: 0, scrollY: 0 }, '', window.location.href);
    }
    window.history.scrollRestoration = 'manual';
    window.addEventListener('popstate', () => this.restoreFromLocation(true));
    this.restoreFromLocation(false);
  },
  restoreFromLocation(restoreScroll) {
    const route = this.routeFromLocation();
    this.view = route.view;
    if (route.view !== 'signup') this.showSignupPassword = false;
    if (route.view !== 'login') {
      this.showLoginPassword = false;
      this.loginNotice = '';
    }
    const vendorViews = ['vendor-home', 'vendor-profile', 'vendor-menu', 'vendor-queue'];
    const customerViews = ['customer-home', 'shops', 'cart', 'my-orders', 'notifications', 'profile'];
    if (vendorViews.includes(route.view)) this.persistAppMode('vendor');
    else if (customerViews.includes(route.view)) this.persistAppMode('customer');
    this.selectedVendor = route.vendorId
      ? this.vendors.find(vendor => vendor.id === route.vendorId) || null
      : null;
    if (route.orderCode) this.orderCode = route.orderCode;
    if (route.view === 'shops') {
      this.shopSearch = route.shopSearch || '';
      this.shopFilter = route.shopFilter || 'all';
      this.shopCategory = route.shopCategory || 'all';
    }
    if (route.canonicalPath) {
      const state = window.history.state || {};
      window.history.replaceState({ ...state, dcChops: true }, '', route.canonicalPath);
    }
    window.requestAnimationFrame(() => {
      const scrollY = restoreScroll ? (window.history.state?.scrollY || 0) : 0;
      window.scrollTo({ top: scrollY, behavior: restoreScroll ? 'auto' : 'smooth' });
      this.updateScrollFades();
      this.refreshIcons();
    });
  },
  saveCurrentHistoryState() {
    const state = window.history.state || {};
    window.history.replaceState({
      ...state,
      dcChops: true,
      scrollY: window.scrollY,
    }, '', window.location.href);
  },
  setView(view, options = {}) {
    const nextPath = this.pathForView(view);
    const currentPath = window.location.pathname + window.location.search;
    const replace = options.replace === true || (view === this.view && nextPath !== currentPath);
    if (view !== this.view || nextPath !== currentPath) {
      this.saveCurrentHistoryState();
      const currentState = window.history.state || {};
      const index = currentState.dcChops === true ? (currentState.index || 0) : 0;
      const nextState = {
        dcChops: true,
        index: replace ? index : index + 1,
        scrollY: 0,
      };
      if (replace) window.history.replaceState(nextState, '', nextPath);
      else window.history.pushState(nextState, '', nextPath);
    }
    if (view !== 'signup') this.showSignupPassword = false;
    if (view !== 'login') {
      this.showLoginPassword = false;
      this.loginNotice = '';
    }
    this.view = view;
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.updateScrollFades();
      this.refreshIcons();
    });
  },
  goBack() {
    const state = window.history.state;
    if (state?.dcChops === true && state.index > 0) {
      window.history.back();
      return;
    }
    const fallbackView = !this.user
      ? 'splash'
      : this.appMode === 'vendor' ? 'vendor-home' : 'customer-home';
    this.setView(fallbackView, { replace: true });
  },
  syncShopRoute() {
    if (this.view !== 'shops') return;
    const state = window.history.state || {};
    window.history.replaceState({
      ...state,
      dcChops: true,
      scrollY: window.scrollY,
    }, '', this.pathForView('shops'));
  },
  openStore(id) {
    this.selectedVendor = this.vendors.find(v => v.id === id);
    if (!this.selectedVendor) return;
    this.setView('storefront');
  },
  syncCatalog() {
    localStorage.setItem('dc_catalog', JSON.stringify({ vendors: this.vendors, menuItems: this.menuItems }));
  },
  syncOrders() {
    localStorage.setItem('dc_orders', JSON.stringify({ orders: this.orders, vendorOrders: this.vendorOrders }));
  },
  saveFavorites() {
    localStorage.setItem('dc_favorites', JSON.stringify({
      vendors: this.favoriteVendorIds,
      foods: this.favoriteFoodIds,
    }));
  },
  toggleFavoriteVendor(id) {
    this.favoriteVendorIds = this.favoriteVendorIds.includes(id)
      ? this.favoriteVendorIds.filter(favoriteId => favoriteId !== id)
      : [...this.favoriteVendorIds, id];
    this.saveFavorites();
  },
  toggleFavoriteFood(id) {
    this.favoriteFoodIds = this.favoriteFoodIds.includes(id)
      ? this.favoriteFoodIds.filter(favoriteId => favoriteId !== id)
      : [...this.favoriteFoodIds, id];
    this.saveFavorites();
  },
  addMenuItemToCart(item) {
    this.addToCart(item);
  },
  openDishCustomizer(item) {
    this.customizingItem = item;
    this.dishBuilder = {
      extraRice: 0, chicken: 0, fish: 0, eggs: 0, sauce: '', sides: [],
      extraSwallow: 0, swallowProtein: 'none', soup: '',
      drinkFlavor: 'Classic', extraPearls: false, noIce: false,
    };
  },
  adjustDishQuantity(option, change) {
    const quantities = {
      extraRice: this.dishBuilder.extraRice,
      chicken: this.dishBuilder.chicken,
      fish: this.dishBuilder.fish,
      eggs: this.dishBuilder.eggs,
      extraSwallow: this.dishBuilder.extraSwallow,
    };
    if (!Object.prototype.hasOwnProperty.call(quantities, option)) return;
    this.dishBuilder[option] = Math.max(0, Math.min(5, this.optionQuantity(quantities[option]) + change));
  },
  toggleDishSide(side) {
    this.dishBuilder.sides = this.dishBuilder.sides.includes(side)
      ? this.dishBuilder.sides.filter(item => item !== side)
      : [...this.dishBuilder.sides, side];
  },
  addCustomizedDish() {
    if (!this.customizingItem) return;
    const item = this.customizingItem;
    const builder = this.dishBuilder;
    const summary = [];
    if (item.template === 'rice') {
      if (this.optionQuantity(builder.extraRice)) summary.push(`${this.optionQuantity(builder.extraRice)} extra rice`);
      if (this.optionQuantity(builder.chicken)) summary.push(`${this.optionQuantity(builder.chicken)} chicken`);
      if (this.optionQuantity(builder.fish)) summary.push(`${this.optionQuantity(builder.fish)} fish`);
      if (this.optionQuantity(builder.eggs)) summary.push(`${this.optionQuantity(builder.eggs)} egg`);
      if (builder.sauce) summary.push(builder.sauce);
      summary.push(...builder.sides);
    } else if (item.template === 'swallow') {
      if (this.optionQuantity(builder.extraSwallow)) summary.push(`${this.optionQuantity(builder.extraSwallow)} extra swallow`);
      if (builder.swallowProtein !== 'none') summary.push(builder.swallowProtein);
      if (builder.soup) summary.push(`${builder.soup} soup`);
    } else if (item.template === 'drink') {
      summary.push(builder.drinkFlavor);
      if (builder.extraPearls) summary.push('extra pearls');
      if (builder.noIce) summary.push('no ice');
    }
    const added = this.addToCart({
      ...item,
      id: `${item.id}-${Date.now()}`,
      cartKey: `custom-${item.id}-${Date.now()}`,
      name: item.name,
      price: this.dishBuilderTotal,
      addonsSummary: summary.join(', '),
    });
    if (added) this.customizingItem = null;
  },

  // --- Auth ---
  doLogin() {
    if (!this.loginEmail || !this.loginPassword) {
      this.loginError = 'Please enter email and password';
      return;
    }
    this.loading = true;
    this.loginError = '';
    this.loginNotice = '';
    setTimeout(() => {
      this.loading = false;
      this.token = 'dc_token_' + Math.random().toString(36).slice(2);
      this.user = { name: 'Michael Owusu', email: this.loginEmail, role: this.appMode, phone: '+233 24 555 0192', isActive: true, emailVerified: true };
      localStorage.setItem('dc_token', this.token);
      localStorage.setItem('dc_user', JSON.stringify(this.user));
      if (this.appMode === 'vendor') this.setVendorScreenDefaults();
      this.setView(this.appMode === 'vendor' ? 'vendor-home' : 'customer-home', { replace: true });
    }, 800);
  },
  handleSignup() {
    if (!this.signupEmail || !this.signupPassword) {
      this.signupError = 'Please enter email and password';
      return;
    }
    this.loading = true;
    this.signupError = '';
    setTimeout(() => {
      this.loading = false;
      this.appMode = 'customer';
      localStorage.setItem('dc_active_mode', this.appMode);
      this.user = { name: this.signupFirstName + ' ' + this.signupLastName, email: this.signupEmail, role: this.appMode, phone: this.signupPhone || '+233 24 555 0192', isActive: true, emailVerified: false };
      this.profileName = this.user.name;
      this.profileEmail = this.user.email;
      this.profilePhone = this.user.phone;
      localStorage.setItem('dc_user', JSON.stringify(this.user));
      this.setView('customer-home', { replace: true });
    }, 800);
  },
  saveProfile() {
    if (this.user) {
      this.user = {
        ...this.user,
        name: this.profileName,
        email: this.profileEmail,
        phone: this.profilePhone,
      };
      localStorage.setItem('dc_user', JSON.stringify(this.user));
    }
    localStorage.setItem('dc_profile', JSON.stringify({
      name: this.profileName,
      email: this.profileEmail,
      phone: this.profilePhone,
      interfaceLanguage: this.interfaceLanguage,
      mealLanguage: this.mealLanguage,
}));
  },
  setAppMode(mode) {
    if (mode !== 'customer' && mode !== 'vendor') return;
    this.persistAppMode(mode);
    const view = mode === 'vendor' ? 'vendor-home' : 'customer-home';
    if (mode === 'vendor') this.setVendorScreenDefaults();
    this.setView(view, { replace: true });
  },
  persistAppMode(mode) {
    this.appMode = mode;
    localStorage.setItem('dc_active_mode', mode);
    if (this.user) {
      this.user = { ...this.user, role: mode };
      localStorage.setItem('dc_user', JSON.stringify(this.user));
    }
  },
  setVendorScreenDefaults() {
    const vendor = this.managedVendor;
    if (!vendor) return;
    this.vendorProfileDraft = { name: vendor.name, location: vendor.location, phone: vendor.phone };
    this.vendorOpen = vendor.active;
  },
  saveVendorProfile() {
    const vendor = this.managedVendor;
    const name = this.vendorProfileDraft.name.trim();
    const location = this.vendorProfileDraft.location.trim();
    const phone = this.vendorProfileDraft.phone.trim();
    if (!vendor || !name || !location || !phone) {
      this.vendorProfileError = 'Enter a store name, location, and phone number.';
      this.vendorProfileMessage = '';
      return;
    }
    vendor.name = name;
    vendor.location = location;
    vendor.phone = phone;
    vendor.active = this.vendorOpen;
    this.vendorProfileDraft = { name, location, phone };
    this.vendorProfileError = '';
    this.vendorProfileMessage = 'Store details saved.';
    this.syncCatalog();
  },
  toggleStoreOpen() {
    this.vendorOpen = !this.vendorOpen;
    if (this.managedVendor) {
      this.managedVendor.active = this.vendorOpen;
      this.syncCatalog();
    }
  },
  openMenuForm(item = null) {
    this.editingMenuItemId = item?.id ?? null;
    this.menuItemDraft = item
      ? { name: item.name, desc: item.desc, price: item.price, category: item.category || 'Meals', template: item.template || 'none', available: item.available }
      : { name: '', desc: '', price: '', category: 'Meals', template: 'none', available: true };
    this.menuFormError = '';
    this.menuFormMessage = '';
    this.menuFormOpen = true;
  },
  closeMenuForm() {
    this.menuFormOpen = false;
    this.menuFormError = '';
  },
  saveMenuItem() {
    const name = this.menuItemDraft.name.trim();
    const desc = this.menuItemDraft.desc.trim();
    const price = Number(this.menuItemDraft.price);
    if (!name || !desc || !Number.isFinite(price) || price <= 0) {
      this.menuFormError = 'Add a name, description, and price greater than zero.';
      return;
    }
    const values = {
      name,
      desc,
      price,
      category: this.menuItemDraft.category,
      template: this.menuItemDraft.template,
      available: Boolean(this.menuItemDraft.available),
    };
    if (this.editingMenuItemId !== null) {
      const item = this.menuItems.find(menuItem => menuItem.id === this.editingMenuItemId);
      if (!item) {
        this.menuFormError = 'This menu item no longer exists. Close the form and try again.';
        return;
      }
      Object.assign(item, values);
    } else {
      this.menuItems.push({ id: Date.now(), vendorId: this.vendorId, ...values });
    }
    this.syncCatalog();
    this.menuFormOpen = false;
    this.menuFormError = '';
    this.menuFormMessage = 'Menu saved.';
    this.refreshIcons();
  },
  deleteMenuItem(id) {
    if (!confirm('Remove this item from your menu?')) return;
    this.menuItems = this.menuItems.filter(item => item.id !== id);
    this.favoriteFoodIds = this.favoriteFoodIds.filter(favoriteId => favoriteId !== id);
    this.saveFavorites();
    this.syncCatalog();
  },
  toggleMenuItemAvailability(item) {
    item.available = !item.available;
    this.syncCatalog();
  },
  logout() {
    this.token = null; this.user = null;
    localStorage.removeItem('dc_token'); localStorage.removeItem('dc_user');
    this.appMode = 'customer';
    localStorage.setItem('dc_active_mode', this.appMode);
    this.setView('splash', { replace: true });
  },
  toggleDark() {
    this.dark = !this.dark;
    localStorage.setItem('dc_dark', this.dark);
    if (this.dark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  },

  // --- Cart ---
  addToCart(item) {
    const vendor = this.vendors.find(v => v.id === item.vendorId);
    if (!vendor) {
      alert('We could not identify the shop for this item. Please try again.');
      return false;
    }
    if (!vendor.active) {
      alert('This shop is closed and is not taking orders right now.');
      return false;
    }
    if (this.cart.vendorId && this.cart.vendorId !== item.vendorId) {
      const currentVendor = this.vendors.find(v => v.id === this.cart.vendorId);
      if (!currentVendor) {
        alert('We could not identify the shop for this item. Please try again.');
        return false;
      }
      if (!confirm('Start a new basket? Adding items from "' + vendor.name + '" will replace your current items from "' + currentVendor.name + '".')) return false;
      this.cart.items = [];
    }
    this.cart.vendorId = item.vendorId;
    this.cart.vendorName = vendor.name;
    const key = item.cartKey || item.id;
    const existing = this.cart.items.find(i => (i.cartKey || i.id) === key);
    if (existing) existing.qty++;
    else this.cart.items.push(Object.assign({}, item, { qty: 1 }));
    this.setView('cart');
    return true;
  },
  cartTotal() { return this.cart.items.reduce((s, i) => s + i.price * i.qty, 0); },
  formatMoney(n) { return 'GHS ' + n.toFixed(2); },
  removeFromCart(index) {
    this.cart.items.splice(index, 1);
  },
  clearCart() {
    this.cart = { items: [], vendorId: null, vendorName: '' };
    this.setView('customer-home');
  },

  // --- Order flow ---
  saveNotifications() {
    localStorage.setItem('dc_notifications', JSON.stringify(this.notifications));
  },
  addOrderNotification(order, status) {
    const updates = {
      payment_confirmed: {
        title: 'Payment confirmed',
        message: `${order.vendor} confirmed payment for your order.`,
      },
      confirmed: {
        title: 'Order confirmed',
        message: `${order.vendor} confirmed your order and is getting it ready.`,
      },
      preparing: {
        title: 'Your order is being prepared',
        message: `${order.vendor} has started preparing your order.`,
      },
      out_for_delivery: {
        title: 'Your order is on the way',
        message: `${order.vendor} has sent your order for delivery.`,
      },
      delivered: {
        title: 'Order delivered',
        message: `Your order from ${order.vendor} has been delivered.`,
      },
    };
    const update = updates[status];
    if (!update) return;

    this.notifications.unshift({
      id: `${order.code}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      orderCode: order.code,
      vendor: order.vendor,
      title: update.title,
      message: update.message,
      timestamp: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
      read: false,
    });
    this.saveNotifications();
  },
  markAllNotificationsRead() {
    this.notifications.forEach(notification => { notification.read = true; });
    this.saveNotifications();
  },
  openOrderNotification(notification) {
    notification.read = true;
    this.saveNotifications();
    if (this.orders.some(order => order.code === notification.orderCode)) {
      this.orderCode = notification.orderCode;
      this.setView('order-tracker');
      return;
    }
    this.setView('my-orders');
  },
  startPayment() {
    if (this.cart.items.length === 0) {
      this.checkoutError = 'Your basket is empty. Add some items before placing an order.';
      return;
    }
    this.checkoutError = '';
    const vendor = this.vendors.find(item => item.id === this.cart.vendorId);
    if (!vendor) {
      this.checkoutError = 'We could not find this shop. Please return to Shops and try again.';
      return;
    }
    if (!vendor.active) {
      this.checkoutError = 'This shop is closed and cannot accept your order right now.';
      return;
    }
    const code = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    this.orderCode = code;
    this.pendingPaymentOrder = {
      code,
      vendorId: vendor.id,
      vendor: vendor.name,
      date: 'Just now',
      createdAt: Date.now(),
      total: this.cartTotal(),
      paymentMethod: this.paymentMethod === 'momo' ? 'Mobile Money' : 'Card',
      location: this.deliveryLocation.trim(),
      items: this.cart.items.map(item => ({
        cartKey: item.cartKey || String(item.id),
        name: item.name,
        qty: item.qty,
        price: item.price,
        addonsSummary: item.addonsSummary || '',
      })),
      isRetry: false,
    };
    this.showPaymentModal = true;
  },
  placeOrder() {
    this.startPayment();
  },
  retryPayment(order) {
    if (!order || order.payment !== 'failed') return;
    const vendor = this.vendors.find(item => item.id === order.vendorId)
      || this.vendors.find(item => item.name === order.vendor);
    if (!vendor) {
      alert('This shop is no longer available, so payment cannot be retried.');
      return;
    }
    this.orderCode = order.code;
    this.pendingPaymentOrder = {
      ...order,
      vendorId: vendor.id,
      items: order.items.map(item => ({ ...item })),
      isRetry: true,
    };
    this.showPaymentModal = true;
  },
  retryLatestPayment() {
    const order = this.orders.find(item => item.code === this.orderCode && item.payment === 'failed')
      || this.orders.find(item => item.payment === 'failed');
    if (order) this.retryPayment(order);
  },
  cancelMockPayment() {
    this.showPaymentModal = false;
    this.pendingPaymentOrder = null;
  },
  completeMockPayment(result) {
    const pending = this.pendingPaymentOrder;
    if (!pending || !['success', 'failure'].includes(result)) return;
    let order;
    if (pending.isRetry) {
      order = this.orders.find(item => item.code === pending.code);
      if (!order) {
        this.checkoutError = 'The order for this payment attempt could not be found.';
        this.showPaymentModal = false;
        this.pendingPaymentOrder = null;
        return;
      }
    } else {
      order = { ...pending };
      delete order.isRetry;
    }
    order.payment = result === 'success' ? 'successful' : 'failed';
    order.status = result === 'success' ? 'pending' : 'cancelled';
    order.paymentConfirmed = false;
    order.createdAt = Date.now();
    order.date = result === 'success' ? 'Just now' : 'Payment failed just now';
    if (!pending.isRetry) this.orders.unshift(order);

    if (result === 'success') {
      const vendorOrder = this.vendorOrders.find(item => item.code === order.code);
      const vendorOrderValues = {
        vendorId: order.vendorId,
        customer: this.user?.name || this.profileName,
        phone: this.profilePhone,
        location: order.location,
        items: order.items.map(item => ({ ...item })),
        total: order.total,
        status: 'pending',
        payment: 'successful',
        paymentConfirmed: false,
        accepted: false,
        time: 'Just now',
        createdAt: order.createdAt,
      };
      if (vendorOrder) Object.assign(vendorOrder, vendorOrderValues);
      else this.vendorOrders.unshift({ code: order.code, ...vendorOrderValues });
      const retainedCartMatchesOrder = pending.isRetry
        && this.cart.vendorId === order.vendorId
        && this.cart.items.length === order.items.length
        && order.items.every(orderItem => this.cart.items.some(cartItem =>
          cartItem.name === orderItem.name
          && cartItem.qty === orderItem.qty
          && cartItem.price === orderItem.price
          && (cartItem.addonsSummary || '') === (orderItem.addonsSummary || '')
        ));
      if (!pending.isRetry || retainedCartMatchesOrder) {
        this.cart = { items: [], vendorId: null, vendorName: '' };
      }
      this.setView('order-confirmation');
    } else {
      this.setView('order-failed');
    }
    this.syncOrders();
    this.showPaymentModal = false;
    this.pendingPaymentOrder = null;
  },
  copyOrderCode() {
    navigator.clipboard.writeText(this.orderCode).then(() => alert('Copied: ' + this.orderCode));
  },

  // --- Status helpers ---
  statusColor(s) {
    const m = {
      pending: 'bg-light-secondary-container text-light-on-secondary-container',
      confirmed: 'bg-light-primary-container text-light-on-primary-container',
      preparing: 'bg-light-primary-container text-light-on-primary-container',
      out_for_delivery: 'bg-light-secondary-container text-light-on-secondary-container',
      delivered: 'bg-success bg-opacity-10 text-success',
      cancelled: 'bg-light-error-container text-light-on-error-container',
    };
    return m[s] || '';
  },
  nextStatus(s) {
    const order = ['confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    const i = order.indexOf(s);
    if (i < 0) return 'Start preparing';
    return order[i + 1]
      ? order[i + 1].split('_').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
      : 'Delivered';
  },
  confirmVendorPayment(order) {
    if (!order || order.payment !== 'successful' || order.paymentConfirmed) return;
    order.paymentConfirmed = true;
    const customerOrder = this.orders.find(item => item.code === order.code);
    if (customerOrder) {
      customerOrder.paymentConfirmed = true;
      this.addOrderNotification(customerOrder, 'payment_confirmed');
    }
    this.syncOrders();
  },
  acceptVendorOrder(order) {
    if (!order || !order.paymentConfirmed || order.accepted || order.status !== 'pending') return;
    order.accepted = true;
    order.status = 'confirmed';
    const customerOrder = this.orders.find(item => item.code === order.code);
    if (customerOrder && customerOrder.status !== 'cancelled') {
      customerOrder.status = 'confirmed';
      this.addOrderNotification(customerOrder, 'confirmed');
    }
    this.syncOrders();
  },
  advanceStatus(o) {
    if (!o || !o.accepted || ['delivered', 'cancelled'].includes(o.status)) return;
    const order = ['confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    const i = order.indexOf(o.status);
    if (i < 0 || i >= order.length - 1) return;
    o.status = order[i + 1];

    const customerOrder = this.orders.find(item => item.code === o.code);
    if (!customerOrder || customerOrder.status === 'cancelled') {
      this.syncOrders();
      return;
    }
    const customerStatusIndex = order.indexOf(customerOrder.status);
    if (customerStatusIndex < i + 1) {
      customerOrder.status = o.status;
      this.addOrderNotification(customerOrder, o.status);
    }
    this.syncOrders();
  },

}));
});
