document.addEventListener('alpine:init', () => {
Alpine.data('dcApp', () => ({
  // --- View / routing state ---
  view: 'splash',
  dark: false,
  loading: false,
  apiError: '',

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
  paymentMethod: 'momo',
  checkoutError: '',
  showPaymentModal: false,
  pendingPaymentOrder: null,

  // --- Order state ---
  orderCode: '',

  // --- Order tracker computed ---
  get orderStatus() {
    const latest = this.orders.find(order => order.code === this.orderCode) || this.orders[0];
    return latest ? latest.status : 'pending';
  },
  get trackingOrder() {
    return this.orders.find(order => order.code === this.orderCode) || this.orders[0] || null;
  },
  get orderHasPickupCode() {
    return this.trackingOrder?.fulfillmentType === 'pickup' && this.orderStatus === 'ready';
  },
  get orderStatusTitle() {
    const titles = {
      pending: 'Waiting for shop confirmation',
      confirmed: 'Shop confirmed your order',
      preparing: 'Your order is being prepared',
      ready: 'Your order is ready for pickup',
      collected: 'Order picked up',
    };
    return titles[this.orderStatus] || 'Order status';
  },
  get orderStatusMessage() {
    const messages = {
      pending: 'The shop will confirm your order shortly.',
      confirmed: 'The shop has confirmed your order and will start preparing it soon.',
      preparing: 'The shop is preparing your order.',
      ready: 'Show your pickup code to the shop when you collect your order.',
      collected: 'Your order has been collected. Enjoy your meal!',
    };
    return messages[this.orderStatus] || 'Check back for an update from the shop.';
  },
  get orderProgressText() {
    const stages = ['pending', 'confirmed', 'preparing', 'ready', 'collected'];
    const index = stages.indexOf(this.orderStatus);
    if (index < 0) return 'Order placed';
    const labels = {
      pending: 'Order received',
      confirmed: 'Shop confirmed',
      preparing: 'Preparing',
      ready: 'Ready for pickup',
      collected: 'Picked up',
    };
    return 'Step ' + (index + 1) + ' of 5 · ' + labels[this.orderStatus];
  },
  get orderProgressStep() {
    const stages = ['pending', 'confirmed', 'preparing', 'ready', 'collected'];
    const index = stages.indexOf(this.orderStatus);
    return index < 0 ? 1 : index + 1;
  },
  get orderPaymentText() {
    const latest = this.orders.find(order => order.code === this.orderCode) || this.orders[0];
    if (!latest || latest.payment === 'pending') return 'Payment Pending';
    if (latest.payment === 'failed') return 'Payment Failed';
    return 'Payment successful';
  },

  // --- Profile state ---
  profileName: '',
  profileEmail: '',
  profilePhone: '',
  interfaceLanguage: 'English',
  mealLanguage: 'English',
  vendorOpen: true,
  vendorProfile: null,
  ownedMenuItems: [],
  vendorCategories: ['Meals', 'Quick Meals', 'Snacks', 'Drinks'],
  vendorProfileDraft: {
    name: '', description: '', location: '', phone: '', categories: ['Meals'],
    openingTime: '08:00', closingTime: '20:00', prepMinutes: 20,
  },
  vendorSetupRequired: false,
  vendorProfileError: '',
  vendorProfileMessage: '',
  menuFormOpen: false,
  menuFormError: '',
  menuFormMessage: '',
  editingMenuItemId: null,
  menuItemDraft: {
    name: '', desc: '', price: '', category: 'Meals', template: 'none', available: true, customizationGroups: [],
  },
  vendorMenuSearch: '',
  vendorMenuCategory: 'all',
  customizingItem: null,
  customizationError: '',
  dishBuilder: {
    extraRice: 0, chicken: 0, fish: 0, eggs: 0, sauce: '', sides: [],
    extraSwallow: 0, swallowProtein: 'none', soup: '',
    drinkFlavor: 'Classic', extraPearls: false, noIce: false, customSelections: {}, customQuantities: {},
  },
  dishOptionPrices: { rice: 5, chicken: 15, fish: 15, egg: 4, sauce: 3, side: 5, swallow: 4, protein: 12, soup: 5, pearls: 5 },
  printOrderData: null,

  queueTab: 'New / Pending',
  shopSearch: '',
  shopFilter: 'all',
  shopCategory: 'all',
  favoriteVendorIds: [],
  favoriteFoodIds: [],
  vendors: [],
  menuItems: [],
  orders: [],
  vendorOrders: [],
  selectedVendor: null,

  // --- Computed / derived ---
  get vendorMenuItems() {
    const vendorId = this.view === 'vendor-menu' ? this.vendorId : (this.selectedVendor?.id ?? this.vendorId);
    const items = this.view === 'vendor-menu' ? this.ownedMenuItems : this.menuItems;
    return items.filter(item => item.vendorId === vendorId);
  },
  get filteredManagedMenuItems() {
    const query = this.vendorMenuSearch.trim().toLowerCase();
    return this.vendorMenuItems.filter(item => {
      const matchesQuery = !query || `${item.name} ${item.desc || ''}`.toLowerCase().includes(query);
      return matchesQuery && (this.vendorMenuCategory === 'all' || item.category === this.vendorMenuCategory);
    });
  },
  get managedVendor() {
    return this.vendorProfile;
  },
  get vendorId() {
    return this.vendorProfile?.id ?? null;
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
      'Ready for Pickup': ['ready'],
      'Completed': ['collected'],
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
      && order.status === 'pending'
      && !order.accepted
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
    for (const group of item.customizationGroups || []) {
      const selected = builder.customSelections[group.id];
      if (group.type === 'single') {
        const option = group.options.find(choice => String(choice.id) === String(selected));
        if (option) extras += Number(option.price) || 0;
      } else if (group.type === 'multiple') {
        const selectedIds = Array.isArray(selected) ? selected.map(String) : [];
        extras += group.options.reduce((total, option) =>
          selectedIds.includes(String(option.id)) ? total + (Number(option.price) || 0) : total, 0);
      } else if (group.type === 'quantity') {
        extras += group.options.reduce((total, option) => {
          const key = `${group.id}:${option.id}`;
          return total + this.optionQuantity(builder.customQuantities[key]) * (Number(option.price) || 0);
        }, 0);
      }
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
  async init() {
    this.dark = localStorage.getItem('dc_dark') === 'true';
    if (this.dark) document.documentElement.classList.add('dark');
    const savedMode = localStorage.getItem('dc_active_mode');
    this.appMode = savedMode === 'vendor' ? 'vendor' : 'customer';
    this.interfaceLanguage = localStorage.getItem('dc_interface_language') || 'English';
    this.mealLanguage = localStorage.getItem('dc_meal_language') || 'English';
    window.addEventListener('resize', () => {
      window.requestAnimationFrame(() => this.updateScrollFades());
    });
    try {
      await this.loadAppData();
    } catch (error) {
      this.apiError = error.message;
    }
    window.setInterval(() => this.refreshActiveData(), 15000);
    this.initializeRouting();
    this.refreshIcons();
  },
  async apiRequest(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    let body = options.body;
    if (body !== undefined && typeof body !== 'string') {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const response = await fetch(`/api${path}`, {
      ...options,
      body,
      headers,
      credentials: 'same-origin',
    });
    let payload = null;
    if (response.status !== 204) {
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('The server returned an unexpected response.');
      }
      payload = await response.json();
    }
    if (!response.ok) {
      const error = new Error(payload?.error || 'The request could not be completed.');
      error.status = response.status;
      error.code = payload?.code || 'REQUEST_FAILED';
      throw error;
    }
    this.apiError = '';
    return payload;
  },
  async loadAppData() {
    const account = await this.apiRequest('/auth/me');
    this.user = account.user;
    this.vendorProfile = account.shop;
    this.profileName = this.user?.name || '';
    this.profileEmail = this.user?.email || '';
    this.profilePhone = this.user?.phone || '';

    const [shops, menu] = await Promise.all([
      this.apiRequest('/shops'),
      this.apiRequest('/menu-items'),
    ]);
    this.vendors = shops.shops;
    this.menuItems = menu.items;
    await this.loadPrivateData();
  },
  async loadPrivateData() {
    if (!this.user) {
      this.favoriteVendorIds = [];
      this.favoriteFoodIds = [];
      this.orders = [];
      this.vendorOrders = [];
      this.notifications = [];
      this.ownedMenuItems = [];
      this.vendorProfile = null;
      this.vendorSetupRequired = false;
      return;
    }
    const [favorites, orders, notifications] = await Promise.all([
      this.apiRequest('/favorites'),
      this.apiRequest('/orders'),
      this.apiRequest('/notifications'),
    ]);
    this.favoriteVendorIds = favorites.vendorIds;
    this.favoriteFoodIds = favorites.foodIds;
    this.orders = orders.orders;
    this.notifications = notifications.notifications;
    this.vendorSetupRequired = this.appMode === 'vendor' && !this.vendorProfile;
    if (this.vendorProfile) {
      const [menu, vendorOrders] = await Promise.all([
        this.apiRequest('/vendor/menu'),
        this.apiRequest('/vendor/orders'),
      ]);
      this.ownedMenuItems = menu.items;
      this.vendorOrders = vendorOrders.orders;
      this.vendorProfileDraft = this.getVendorProfileDraft(this.vendorProfile);
      this.vendorOpen = this.vendorProfile.active;
    } else {
      this.ownedMenuItems = [];
      this.vendorOrders = [];
      this.setVendorScreenDefaults();
    }
  },
  async refreshActiveData() {
    if (!this.user) return;
    try {
      const [orders, notifications] = await Promise.all([
        this.apiRequest('/orders'),
        this.apiRequest('/notifications'),
      ]);
      this.orders = orders.orders;
      this.notifications = notifications.notifications;
      if (this.vendorProfile) {
        const vendorOrders = await this.apiRequest('/vendor/orders');
        this.vendorOrders = vendorOrders.orders;
      }
    } catch (error) {
      this.apiError = error.message;
    }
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
    const vendorViews = ['vendor-home', 'vendor-profile', 'vendor-menu', 'vendor-queue'];
    if (vendorViews.includes(route.view) && !this.managedVendor && route.view !== 'vendor-profile') {
      route.view = 'vendor-profile';
      route.canonicalPath = '/vendor/profile';
      this.vendorSetupRequired = true;
      this.setVendorScreenDefaults();
    } else if (route.view === 'vendor-profile') {
      this.vendorSetupRequired = !this.managedVendor;
      this.setVendorScreenDefaults();
    }
    this.view = route.view;
    if (route.view !== 'signup') this.showSignupPassword = false;
    if (route.view !== 'login') {
      this.showLoginPassword = false;
      this.loginNotice = '';
    }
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
    if (this.vendorSetupRequired && !this.managedVendor) {
      this.setAppMode('customer');
      return;
    }
    const state = window.history.state;
    if (state?.dcChops === true && state.index > 0) {
      window.history.back();
      return;
    }
    const fallbackView = !this.user
      ? 'splash'
      : this.appMode === 'vendor'
        ? (this.managedVendor ? 'vendor-home' : 'vendor-profile')
        : 'customer-home';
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
  async toggleFavoriteVendor(id) {
    if (!this.user) {
      this.setView('login');
      this.loginNotice = 'Sign in to save favourite shops.';
      return;
    }
    const favorite = !this.favoriteVendorIds.includes(id);
    try {
      await this.apiRequest(`/favorites/vendors/${id}`, { method: 'PUT', body: { favorite } });
      this.favoriteVendorIds = favorite
        ? [...this.favoriteVendorIds, id]
        : this.favoriteVendorIds.filter(favoriteId => favoriteId !== id);
    } catch (error) {
      this.apiError = error.message;
    }
  },
  async toggleFavoriteFood(id) {
    if (!this.user) {
      this.setView('login');
      this.loginNotice = 'Sign in to save favourite dishes.';
      return;
    }
    const favorite = !this.favoriteFoodIds.includes(id);
    try {
      await this.apiRequest(`/favorites/menu-items/${id}`, { method: 'PUT', body: { favorite } });
      this.favoriteFoodIds = favorite
        ? [...this.favoriteFoodIds, id]
        : this.favoriteFoodIds.filter(favoriteId => favoriteId !== id);
    } catch (error) {
      this.apiError = error.message;
    }
  },
  addMenuItemToCart(item) {
    this.addToCart(item);
  },
  hasCustomizations(item) {
    return Boolean(item && ((item.template && item.template !== 'none') || item.customizationGroups?.length));
  },
  openDishCustomizer(item) {
    this.customizingItem = item;
    this.customizationError = '';
    this.dishBuilder = {
      extraRice: 0, chicken: 0, fish: 0, eggs: 0, sauce: '', sides: [],
      extraSwallow: 0, swallowProtein: 'none', soup: '',
      drinkFlavor: 'Classic', extraPearls: false, noIce: false, customSelections: {}, customQuantities: {},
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
  selectCustomOption(group, option) {
    const current = this.dishBuilder.customSelections[group.id];
    if (option === null && group.required) return;
    this.dishBuilder.customSelections[group.id] = option === null
      ? null
      : !group.required && String(current) === String(option.id) ? null : option.id;
    this.customizationError = '';
  },
  toggleCustomOption(group, option) {
    const current = Array.isArray(this.dishBuilder.customSelections[group.id])
      ? this.dishBuilder.customSelections[group.id].map(String)
      : [];
    const optionId = String(option.id);
    this.dishBuilder.customSelections[group.id] = current.includes(optionId)
      ? current.filter(id => id !== optionId)
      : [...current, optionId];
    this.customizationError = '';
  },
  customOptionSelected(group, option) {
    const selected = this.dishBuilder.customSelections[group.id];
    return group.type === 'single'
      ? String(selected) === String(option.id)
      : Array.isArray(selected) && selected.map(String).includes(String(option.id));
  },
  customOptionQuantity(group, option) {
    return this.optionQuantity(this.dishBuilder.customQuantities[`${group.id}:${option.id}`]);
  },
  adjustCustomOptionQuantity(group, option, change) {
    const key = `${group.id}:${option.id}`;
    this.dishBuilder.customQuantities[key] = Math.max(
      0,
      Math.min(5, this.customOptionQuantity(group, option) + change),
    );
    this.customizationError = '';
  },
  requiredCustomizationsSelected(item) {
    return (item.customizationGroups || []).every(group => {
      if (!group.required) return true;
      const selection = this.dishBuilder.customSelections[group.id];
      if (group.type === 'single') return selection !== undefined && selection !== null && selection !== '';
      if (group.type === 'multiple') return Array.isArray(selection) && selection.length > 0;
      return group.options.some(option => this.customOptionQuantity(group, option) > 0);
    });
  },
  addCustomizedDish() {
    if (!this.customizingItem) return;
    const item = this.customizingItem;
    if (!this.requiredCustomizationsSelected(item)) {
      this.customizationError = 'Choose an option for each required section.';
      return;
    }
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
    for (const group of item.customizationGroups || []) {
      const selected = builder.customSelections[group.id];
      if (group.type === 'single') {
        const option = group.options.find(choice => String(choice.id) === String(selected));
        if (option) summary.push(`${group.name}: ${option.name}`);
      } else if (group.type === 'multiple') {
        const selectedIds = Array.isArray(selected) ? selected.map(String) : [];
        for (const option of group.options) {
          if (selectedIds.includes(String(option.id))) summary.push(`${group.name}: ${option.name}`);
        }
      } else if (group.type === 'quantity') {
        for (const option of group.options) {
          const quantity = this.customOptionQuantity(group, option);
          if (quantity) summary.push(`${group.name}: ${quantity} × ${option.name}`);
        }
      }
    }
    const templateSelections = item.template === 'rice'
      ? {
        extraRice: this.optionQuantity(builder.extraRice),
        chicken: this.optionQuantity(builder.chicken),
        fish: this.optionQuantity(builder.fish),
        eggs: this.optionQuantity(builder.eggs),
        sauce: builder.sauce,
        sides: [...builder.sides],
      }
      : item.template === 'swallow'
        ? {
          extraSwallow: this.optionQuantity(builder.extraSwallow),
          swallowProtein: builder.swallowProtein,
          soup: builder.soup,
        }
        : item.template === 'drink'
          ? {
            drinkFlavor: builder.drinkFlavor,
            extraPearls: Boolean(builder.extraPearls),
            noIce: Boolean(builder.noIce),
          }
          : {};
    const customSelections = {};
    for (const group of item.customizationGroups || []) {
      if (group.type === 'quantity') {
        customSelections[group.id] = Object.fromEntries(group.options.map(option => [
          String(option.id),
          this.customOptionQuantity(group, option),
        ]));
      } else if (group.type === 'multiple') {
        customSelections[group.id] = builder.customSelections[group.id] || [];
      } else {
        customSelections[group.id] = builder.customSelections[group.id] ?? null;
      }
    }
    const added = this.addToCart({
      ...item,
      id: `${item.id}-${Date.now()}`,
      menuItemId: item.id,
      cartKey: `custom-${item.id}-${Date.now()}`,
      name: item.name,
      price: this.dishBuilderTotal,
      addonsSummary: summary.join(', '),
      templateSelections,
      customSelections,
    });
    if (added) {
      this.customizingItem = null;
      this.customizationError = '';
    }
  },

  // --- Auth ---
  async doLogin() {
    if (!this.loginEmail || !this.loginPassword) {
      this.loginError = 'Please enter email and password';
      return;
    }
    this.loading = true;
    this.loginError = '';
    this.loginNotice = '';
    try {
      const account = await this.apiRequest('/auth/login', {
        method: 'POST',
        body: { email: this.loginEmail, password: this.loginPassword },
      });
      this.user = account.user;
      this.vendorProfile = account.shop;
      this.profileName = this.user.name;
      this.profileEmail = this.user.email;
      this.profilePhone = this.user.phone;
      await this.loadPrivateData();
      if (this.appMode === 'vendor') {
        this.vendorSetupRequired = !this.managedVendor;
        this.setVendorScreenDefaults();
      }
      const nextView = this.appMode === 'vendor'
        ? (this.vendorSetupRequired ? 'vendor-profile' : 'vendor-home')
        : 'customer-home';
      this.setView(nextView, { replace: true });
    } catch (error) {
      this.loginError = error.message;
    } finally {
      this.loading = false;
    }
  },
  async handleSignup() {
    if (!this.signupEmail || !this.signupPassword) {
      this.signupError = 'Please enter email and password';
      return;
    }
    this.loading = true;
    this.signupError = '';
    try {
      const account = await this.apiRequest('/auth/signup', {
        method: 'POST',
        body: {
          firstName: this.signupFirstName,
          lastName: this.signupLastName,
          email: this.signupEmail,
          password: this.signupPassword,
          phone: this.signupPhone ? `+233 ${this.signupPhone}` : '',
        },
      });
      this.appMode = 'customer';
      localStorage.setItem('dc_active_mode', this.appMode);
      this.user = account.user;
      this.vendorProfile = null;
      this.profileName = this.user.name;
      this.profileEmail = this.user.email;
      this.profilePhone = this.user.phone;
      await this.loadPrivateData();
      this.setView('customer-home', { replace: true });
    } catch (error) {
      this.signupError = error.message;
    } finally {
      this.loading = false;
    }
  },
  async saveProfile() {
    if (!this.user) return;
    try {
      const account = await this.apiRequest('/me/profile', {
        method: 'PATCH',
        body: {
          name: this.profileName,
          email: this.profileEmail,
          phone: this.profilePhone,
        },
      });
      this.user = account.user;
      this.profileName = this.user.name;
      this.profileEmail = this.user.email;
      this.profilePhone = this.user.phone;
      localStorage.setItem('dc_interface_language', this.interfaceLanguage);
      localStorage.setItem('dc_meal_language', this.mealLanguage);
    } catch (error) {
      this.apiError = error.message;
    }
  },
  setAppMode(mode) {
    if (mode !== 'customer' && mode !== 'vendor') return;
    if (!this.user) {
      this.setView('login');
      this.loginNotice = 'Sign in to switch workspaces.';
      return;
    }
    this.persistAppMode(mode);
    if (mode === 'vendor') {
      this.vendorSetupRequired = !this.managedVendor;
      this.setVendorScreenDefaults();
      this.setView(this.vendorSetupRequired ? 'vendor-profile' : 'vendor-home', { replace: true });
      return;
    }
    this.vendorSetupRequired = false;
    this.setView('customer-home', { replace: true });
  },
  persistAppMode(mode) {
    this.appMode = mode;
    localStorage.setItem('dc_active_mode', mode);
  },
  getVendorProfileDraft(vendor = this.managedVendor) {
    return {
      name: vendor?.name || '',
      description: vendor?.description || '',
      location: vendor?.location || '',
      phone: vendor?.phone || '',
      categories: vendor?.categories?.length ? [...vendor.categories] : ['Meals'],
      openingTime: vendor?.openingTime || '08:00',
      closingTime: vendor?.closingTime || '20:00',
      prepMinutes: Number(vendor?.prepMinutes) || 20,
    };
  },
  setVendorScreenDefaults() {
    const vendor = this.managedVendor;
    this.vendorProfileDraft = {
      ...this.getVendorProfileDraft(vendor),
      phone: vendor?.phone || this.profilePhone || '',
    };
    this.vendorOpen = vendor ? vendor.active : true;
  },
  toggleVendorCategory(category) {
    const categories = this.vendorProfileDraft.categories || [];
    this.vendorProfileDraft.categories = categories.includes(category)
      ? categories.filter(value => value !== category)
      : [...categories, category];
    this.vendorProfileError = '';
  },
  async saveVendorProfile() {
    const vendor = this.managedVendor;
    const name = this.vendorProfileDraft.name.trim();
    const description = this.vendorProfileDraft.description.trim();
    const location = this.vendorProfileDraft.location.trim();
    const phone = this.vendorProfileDraft.phone.trim();
    const categories = (this.vendorProfileDraft.categories || []).filter(category => this.vendorCategories.includes(category));
    const openingTime = this.vendorProfileDraft.openingTime;
    const closingTime = this.vendorProfileDraft.closingTime;
    const prepMinutes = Number(this.vendorProfileDraft.prepMinutes);
    if (!this.user?.email) {
      this.vendorProfileError = 'Sign in before setting up a shop.';
      this.vendorProfileMessage = '';
      return;
    }
    if (!name || !location || !phone) {
      this.vendorProfileError = 'Enter a store name, location, and phone number.';
      this.vendorProfileMessage = '';
      return;
    }
    if (categories.length === 0 || !openingTime || !closingTime || ![10, 15, 20, 30, 45, 60].includes(prepMinutes)) {
      this.vendorProfileError = 'Choose at least one category, daily opening hours, and a preparation estimate.';
      this.vendorProfileMessage = '';
      return;
    }
    const profileValues = { name, description, location, phone, categories, openingTime, closingTime, prepMinutes, isOpen: vendor ? this.vendorOpen : true };
    try {
      const response = await this.apiRequest('/vendor/shop', { method: 'PUT', body: profileValues });
      this.vendorProfile = response.shop;
      this.vendors = [
        response.shop,
        ...this.vendors.filter(item => item.id !== response.shop.id),
      ];
      this.vendorProfileDraft = this.getVendorProfileDraft(response.shop);
      this.vendorOpen = response.shop.active;
      this.vendorProfileError = '';
      this.vendorProfileMessage = 'Store details saved.';
      this.vendorSetupRequired = false;
      await this.loadPrivateData();
      if (!vendor) this.setView('vendor-home', { replace: true });
    } catch (error) {
      this.vendorProfileError = error.message;
      this.vendorProfileMessage = '';
    }
  },
  async toggleStoreOpen() {
    if (!this.managedVendor) return;
    const nextOpen = !this.vendorOpen;
    try {
      const response = await this.apiRequest('/vendor/shop/open', {
        method: 'PATCH',
        body: { open: nextOpen },
      });
      this.vendorProfile = response.shop;
      this.vendorOpen = response.shop.active;
      this.vendors = this.vendors.map(item => item.id === response.shop.id ? response.shop : item);
    } catch (error) {
      this.apiError = error.message;
    }
  },
  openMenuForm(item = null) {
    this.editingMenuItemId = item?.id ?? null;
    this.menuItemDraft = item
      ? {
        name: item.name,
        desc: item.desc || '',
        price: item.price,
        category: item.category || 'Meals',
        template: item.template || 'none',
        available: item.available,
        customizationGroups: this.cloneCustomizationGroups(item.customizationGroups),
      }
      : { name: '', desc: '', price: '', category: 'Meals', template: 'none', available: true, customizationGroups: [] };
    this.menuFormError = '';
    this.menuFormMessage = '';
    this.menuFormOpen = true;
  },
  newCustomizationId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  },
  cloneCustomizationGroups(groups) {
    if (!Array.isArray(groups)) return [];
    return groups.map((group, index) => ({
      id: group.id || `group-${index}`,
      name: String(group.name || ''),
      type: ['single', 'multiple', 'quantity'].includes(group.type) ? group.type : 'multiple',
      required: Boolean(group.required),
      options: (Array.isArray(group.options) ? group.options : []).map((option, optionIndex) => ({
        id: option.id || `option-${index}-${optionIndex}`,
        name: String(option.name || ''),
        price: Number(option.price) || 0,
      })),
    }));
  },
  addCustomizationGroup() {
    this.menuItemDraft.customizationGroups.push({
      id: this.newCustomizationId('group'),
      name: '',
      type: 'multiple',
      required: false,
      options: [{ id: this.newCustomizationId('option'), name: '', price: 0 }],
    });
    this.menuFormError = '';
  },
  removeCustomizationGroup(index) {
    this.menuItemDraft.customizationGroups.splice(index, 1);
  },
  addCustomizationOption(group) {
    group.options.push({ id: this.newCustomizationId('option'), name: '', price: 0 });
    this.menuFormError = '';
  },
  removeCustomizationOption(group, index) {
    group.options.splice(index, 1);
  },
  closeMenuForm() {
    this.menuFormOpen = false;
    this.menuFormError = '';
  },
  async saveMenuItem() {
    const name = this.menuItemDraft.name.trim();
    const desc = this.menuItemDraft.desc.trim();
    const price = Number(this.menuItemDraft.price);
    if (!name || !desc || !Number.isFinite(price) || price <= 0) {
      this.menuFormError = 'Add a name, description, and price greater than zero.';
      return;
    }
    const customizationGroups = this.menuItemDraft.customizationGroups.map(group => ({
      ...group,
      name: group.name.trim(),
      options: group.options.map(option => ({
        ...option,
        name: option.name.trim(),
        price: Number(option.price),
      })),
    }));
    if (customizationGroups.some(group =>
      !group.name
      || group.options.length === 0
      || group.options.some(option => !option.name || !Number.isFinite(option.price) || option.price < 0)
    )) {
      this.menuFormError = 'Give each option group a name and add-ons with a valid name and price.';
      return;
    }
    const values = {
      name,
      desc,
      price,
      category: this.menuItemDraft.category,
      template: this.menuItemDraft.template,
      available: Boolean(this.menuItemDraft.available),
      customizationGroups,
    };
    try {
      const response = this.editingMenuItemId !== null
        ? await this.apiRequest(`/vendor/menu/${this.editingMenuItemId}`, { method: 'PUT', body: values })
        : await this.apiRequest('/vendor/menu', { method: 'POST', body: values });
      const savedItem = response.item;
      this.ownedMenuItems = [
        savedItem,
        ...this.ownedMenuItems.filter(item => item.id !== savedItem.id),
      ];
      this.menuItems = [
        ...this.menuItems.filter(item => item.id !== savedItem.id),
        ...(savedItem.available ? [savedItem] : []),
      ];
      this.menuFormOpen = false;
      this.menuFormError = '';
      this.menuFormMessage = 'Menu saved.';
      this.refreshIcons();
    } catch (error) {
      this.menuFormError = error.message;
    }
  },
  async deleteMenuItem(id) {
    if (!confirm('Remove this item from your menu?')) return;
    try {
      await this.apiRequest(`/vendor/menu/${id}`, { method: 'DELETE' });
      this.ownedMenuItems = this.ownedMenuItems.filter(item => item.id !== id);
      this.menuItems = this.menuItems.filter(item => item.id !== id);
      this.favoriteFoodIds = this.favoriteFoodIds.filter(favoriteId => favoriteId !== id);
    } catch (error) {
      this.apiError = error.message;
    }
  },
  async toggleMenuItemAvailability(item) {
    const available = !item.available;
    try {
      const response = await this.apiRequest(`/vendor/menu/${item.id}/availability`, {
        method: 'PATCH',
        body: { available },
      });
      this.ownedMenuItems = this.ownedMenuItems.map(value => value.id === item.id ? response.item : value);
      this.menuItems = [
        ...this.menuItems.filter(value => value.id !== item.id),
        ...(response.item.available ? [response.item] : []),
      ];
    } catch (error) {
      this.apiError = error.message;
    }
  },
  async logout() {
    try {
      await this.apiRequest('/auth/logout', { method: 'POST' });
      this.user = null;
      this.vendorProfile = null;
      this.orders = [];
      this.vendorOrders = [];
      this.notifications = [];
      this.favoriteVendorIds = [];
      this.favoriteFoodIds = [];
      this.ownedMenuItems = [];
      this.persistAppMode('customer');
      this.setView('splash', { replace: true });
    } catch (error) {
      this.apiError = error.message;
    }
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
    else this.cart.items.push(Object.assign({}, item, {
      menuItemId: item.menuItemId ?? item.id,
      qty: 1,
    }));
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
  async markAllNotificationsRead() {
    try {
      await this.apiRequest('/notifications/read-all', { method: 'PATCH' });
      this.notifications = this.notifications.map(notification => ({ ...notification, read: true }));
    } catch (error) {
      this.apiError = error.message;
    }
  },
  async openOrderNotification(notification) {
    try {
      await this.apiRequest(`/notifications/${notification.id}/read`, { method: 'PATCH' });
      notification.read = true;
      if (this.orders.some(order => order.code === notification.orderCode)) {
        this.orderCode = notification.orderCode;
        this.setView('order-tracker');
        return;
      }
      this.setView('my-orders');
    } catch (error) {
      this.apiError = error.message;
    }
  },
  startPayment() {
    if (this.cart.items.length === 0) {
      this.checkoutError = 'Your basket is empty. Add some items before placing an order.';
      return;
    }
    if (!this.user) {
      this.checkoutError = 'Sign in before placing an order.';
      this.setView('login');
      this.loginNotice = 'Sign in to complete your order.';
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
    this.pendingPaymentOrder = {
      vendorId: vendor.id,
      vendor: vendor.name,
      total: this.cartTotal(),
      paymentMethod: this.paymentMethod === 'momo' ? 'Mobile Money' : 'Card',
      items: this.cart.items.map(item => ({
        menuItemId: Number(item.menuItemId ?? item.id),
        quantity: Number(item.qty),
        selections: {
          template: item.templateSelections || {},
          groups: item.customSelections || {},
        },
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
  async completeMockPayment(result) {
    const pending = this.pendingPaymentOrder;
    if (!pending || !['success', 'failure'].includes(result)) return;
    this.loading = true;
    this.checkoutError = '';
    try {
      const response = pending.isRetry
        ? await this.apiRequest(`/orders/${encodeURIComponent(pending.code)}/demo-payment`, {
          method: 'POST',
          body: { result },
        })
        : await this.apiRequest('/orders', {
          method: 'POST',
          body: {
            vendorId: pending.vendorId,
            paymentMethod: this.paymentMethod,
            paymentResult: result,
            items: pending.items.map(item => ({
              menuItemId: item.menuItemId,
              quantity: item.quantity,
              selections: item.selections,
            })),
          },
        });
      const order = response.order;
      this.orderCode = order.code;
      this.orders = [order, ...this.orders.filter(item => item.code !== order.code)];
      if (result === 'success') {
        if (!pending.isRetry) {
          this.cart = { items: [], vendorId: null, vendorName: '' };
        }
        this.setView('order-confirmation');
      } else {
        this.setView('order-failed');
      }
      this.showPaymentModal = false;
      this.pendingPaymentOrder = null;
    } catch (error) {
      this.checkoutError = error.message;
      this.apiError = error.message;
    } finally {
      this.loading = false;
    }
  },
  copyOrderCode() {
    navigator.clipboard.writeText(this.orderCode).then(() => alert('Copied: ' + this.orderCode));
  },
  copyPickupCode() {
    const order = this.orders.find(item => item.code === this.orderCode);
    if (!order?.pickupCode || order.status !== 'ready') return;
    navigator.clipboard.writeText(order.pickupCode).then(() => alert('Pickup code copied.'));
  },

  // --- Status helpers ---
  statusColor(s) {
    const m = {
      pending: 'bg-light-secondary-container text-light-on-secondary-container',
      confirmed: 'bg-light-primary-container text-light-on-primary-container',
      preparing: 'bg-light-primary-container text-light-on-primary-container',
      ready: 'bg-light-secondary-container text-light-on-secondary-container',
      collected: 'bg-success bg-opacity-10 text-success',
    };
    return m[s] || '';
  },
  nextOrderStatus(order) {
    if (order.status === 'confirmed') return 'preparing';
    if (order.status === 'preparing') return 'ready';
    return null;
  },
  nextStatus(order) {
    const next = this.nextOrderStatus(order);
    if (next === 'preparing') return 'Start preparing';
    if (next === 'ready') return 'Ready for pickup';
    return '';
  },
  async acceptVendorOrder(order) {
    if (!order || order.payment !== 'successful' || order.accepted || order.status !== 'pending') return;
    try {
      const response = await this.apiRequest(`/vendor/orders/${encodeURIComponent(order.code)}/status`, {
        method: 'PATCH',
        body: { status: 'confirmed' },
      });
      this.vendorOrders = this.vendorOrders.map(item => item.code === order.code ? response.order : item);
    } catch (error) {
      this.apiError = error.message;
    }
  },
  async advanceStatus(o) {
    if (!o || !o.accepted) return;
    const next = this.nextOrderStatus(o);
    if (!next) return;
    try {
      const response = await this.apiRequest(`/vendor/orders/${encodeURIComponent(o.code)}/status`, {
        method: 'PATCH',
        body: { status: next },
      });
      this.vendorOrders = this.vendorOrders.map(item => item.code === o.code ? response.order : item);
    } catch (error) {
      this.apiError = error.message;
    }
  },
  async verifyPickupCode(order) {
    if (!order || order.fulfillmentType !== 'pickup' || order.status !== 'ready') return;
    try {
      const response = await this.apiRequest(`/vendor/orders/${encodeURIComponent(order.code)}/status`, {
        method: 'PATCH',
        body: { status: 'collected', pickupCode: order.pickupCodeEntry?.trim() || '' },
      });
      this.vendorOrders = this.vendorOrders.map(item => item.code === order.code ? response.order : item);
    } catch (error) {
      order.pickupCodeError = error.message;
    }
  },
  printableOrderTime(order) {
    if (Number.isFinite(Number(order.createdAt)) && Number(order.createdAt) > 0) {
      return new Date(Number(order.createdAt)).toLocaleString();
    }
    return order.time || order.date || 'Time unavailable';
  },
  printOrder(order) {
    if (!order?.code || !Array.isArray(order.items)) {
      console.error('Cannot print an order without an order reference and item list.');
      return;
    }
    this.printOrderData = order;
    window.requestAnimationFrame(() => window.print());
  },

}));
});
