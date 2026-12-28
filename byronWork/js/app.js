function deltaChopsApp() {
  return {
    // --- App Shell State ---
    mode: 'customer',          // 'customer' | 'vendor'
    activeTab: 'home',         // 'home' | 'shops' | 'orders' | 'messages' | 'profile' | 'menu'
    customerAuthScreen: 'signup', // null | 'signup' | 'signin'
    customerAuthMode: 'signup',   // 'signup' | 'signin'
    vendorAuthScreen: null,    // null | 'signup' | 'signin'
    vendorAuthMode: 'signup',  // 'signup' | 'signin'
    showAccountMenu: false,
    showSettingsModal: false,
    darkMode: false,
    language: 'EN',
    interfaceLanguage: 'English',
    defaultMealLanguage: 'English',
    searchQuery: '',
    selectedCategory: 'All Spots',
    shopCategory: 'All',
    selectedShopId: null,
    customizingDish: null,     // Active dish in the "Specify Order" builder view
    selectedChatShopId: null,
    vendorShopId: 1,
    vendorFilter: 'NEW',       // 'NEW' | 'COMPLETED' | 'CANCELLED'
    showAddDishModal: false,
    editingDishId: null,
    customerName: 'Byron Obu-Simpson',
    customerEmail: 'byron@central.edu.gh',
    customerPhone: '+233 55 987 6543',
    deliveryLocation: 'Pentagon Hall Block B',
    orderNote: '',
    checkoutNotice: '',
    customerAuthNotice: '',
    vendorAuthNotice: '',
    vendorProfileNotice: '',
    duplicateVendorPrompt: null, // { shopId, businessName, email } | null
    likedShopIds: [1],         // User-liked kitchen/shop IDs (drives Favorite Spot)

    // --- Customer Auth Form State ---
    customerAuth: {
      fullName: '',
      email: '',
      phonePrefix: '+233',
      phone: '',
      hostel: '',
      password: '',
    },
    customers: [
      {
        fullName: 'Byron Obu-Simpson',
        email: 'byron@central.edu.gh',
        phone: '+233 55 987 6543',
        hostel: 'Pentagon Hall Block B',
        password: 'password123',
      },
    ],

    // --- Vendor Profile Draft ---
    vendorProfileDraft: {
      name: 'Iklina Kitchen',
      location: 'Central University Cafeteria',
      phone: '055 123 4567',
    },

    // --- Customer Orders, Checkout & Paystack Mock State ---
    customerOrderFilter: 'ALL',  // 'ALL' | 'IN_PROGRESS' | 'COMPLETED'
    showCheckoutModal: false,
    paymentMethod: 'momo',       // 'momo' | 'card'
    showPaystackModal: false,
    pendingPaystackOrder: null,  // Holds the order snapshot while Paystack modal is open
    trackingOrderId: null,       // Active order ID inside "Track Order" modal

    // --- Customization Templates ---
    templateOptions: [
      { value: 'none', label: 'None — Quick Add (Snacks / Shawarma)' },
      { value: 'rice', label: 'Rice Meal (Cups, Chicken, Fish, Eggs, Sauce, Sides)' },
      { value: 'swallow', label: 'Banku / Swallow (Balls, Fish, Meat, Soup)' },
      { value: 'drink', label: 'Drink Flavors (Boba / Milk Tea)' },
    ],

    // --- Dish Builder ("Specify Order") State ---
    dishBuilder: {
      shopId: null,
      dishId: null,
      name: '',
      desc: '',
      category: 'Dishes',
      template: 'rice',
      basePrice: 0,
      cups: 1,
      balls: 2,
      chicken: 0,
      fish: 0,
      meat: 0,
      eggs: 0,
      sauce: null,
      sides: [],
      flavor: null,
      extraPearls: false,
      noIce: false,
    },

    ricePrices: { cup: 5, chicken: 15, fish: 15, eggs: 4 },
    swallowPrices: { ball: 5, fish: 15, meat: 15 },

    riceSauces: [
      { name: 'Shito', price: 5 },
      { name: 'Green sauce', price: 5 },
      { name: 'Stew', price: 5 },
    ],
    riceSides: [
      { name: 'Salad', price: 5 },
      { name: 'Plantain', price: 5 },
    ],

    swallowSoups: [
      { name: 'Okro', price: 5 },
      { name: 'Pepper', price: 5 },
      { name: 'Groundnut soup', price: 8 },
    ],

    drinkFlavors: ['Pink / Strawberry', 'Chocolate', 'Vanilla', 'Classic'],
    extraPearlsPrice: 5,

    // --- Draft Settings State ---
    settingsDraft: {
      name: 'Byron Obu-Simpson',
      interfaceLanguage: 'English',
      defaultMealLanguage: 'English',
    },

    // --- Vendor Auth Form State ---
    vendorAuth: {
      firstName: '',
      lastName: '',
      businessName: '',
      email: '',
      phonePrefix: '+233',
      phone: '',
      password: '',
    },

    // --- Static Options & Filters ---
    categories: ['All Spots', 'Dishes', 'Snacks', 'Drinks', 'Fruits', 'Quick Meal'],
    dishCategories: ['Dishes', 'Quick Meal', 'Snacks', 'Drinks', 'Fruits'],
    shopCategories: ['All', 'New', 'Dishes', 'Snacks', 'Drinks', 'Fruits', 'Quick Meal'],
    languages: ['EN', 'FR', 'TW'],
    languageOptions: ['English', 'French', 'Twi'],

    // --- Home & Directory Data ---
    popularSpots: [
      {
        id: 1,
        shopId: 1,
        name: 'IKLINA KITCHEN',
        description: 'Campus jollof, fried rice, banku & grilled sides.',
        category: 'Dishes',
        image: 'assets/iklina-popular.jpg',
      },
      {
        id: 2,
        shopId: 4,
        name: 'Boba Booth',
        description: 'Milk teas, boba flavors & crispy spring rolls.',
        category: 'Drinks',
        image: 'assets/boba-booth.jpg',
      },
    ],

    shops: [
      {
        id: 1,
        name: 'Iklina Kitchen',
        ownerEmail: 'iklina@deltaclops.local',
        location: 'Central University Cafeteria',
        phone: '055 123 4567',
        category: 'Dishes',
        isNew: false,
        isOpen: true,
        menu: [],
      },
      {
        id: 2,
        name: 'Check Check Family',
        ownerEmail: 'checkcheck@deltaclops.local',
        location: 'off campus',
        phone: '024 555 0192',
        category: 'Dishes',
        isNew: false,
        isOpen: true,
        menu: [
          { id: 'cc-1', name: 'FRIED RICE', desc: 'Campus fried rice bowl', price: 20, category: 'Dishes', available: true, template: 'rice' },
          { id: 'cc-2', name: 'JOLLOF RICE', desc: 'Smoky party jollof rice', price: 20, category: 'Dishes', available: true, template: 'rice' },
          { id: 'cc-3', name: 'Noodles - small', desc: 'Sausage & chicken stir-fry', price: 40, category: 'Quick Meal', available: true, template: 'none' },
        ],
      },
      {
        id: 3,
        name: 'Ranas Restaurant',
        ownerEmail: 'ranas@deltaclops.local',
        location: 'off campus',
        phone: '020 888 2210',
        category: 'Quick Meal',
        isNew: true,
        isOpen: true,
        menu: [
          { id: 'rn-1', name: 'Chicken Shawarma', desc: 'Garlic sauce, fries, veggies', price: 55, category: 'Quick Meal', available: true, template: 'none' },
          { id: 'rn-2', name: 'Beef Burger', desc: 'Cheese, lettuce, toasted bun', price: 60, category: 'Quick Meal', available: true, template: 'none' },
        ],
      },
      {
        id: 4,
        name: 'Boba Booth',
        ownerEmail: 'bobabooth@deltaclops.local',
        location: 'off campus',
        phone: '059 441 7780',
        category: 'Drinks',
        isNew: false,
        isOpen: true,
        menu: [
          { id: 'bb-1', name: 'Classic Boba Tea', desc: 'Choose your flavor & ice preference', price: 35, category: 'Drinks', available: true, template: 'drink' },
          { id: 'bb-2', name: 'Spring Rolls', desc: 'Crispy veggie snack (pack of 3)', price: 25, category: 'Snacks', available: true, template: 'none' },
          { id: 'bb-3', name: 'Meat Pie', desc: 'Freshly baked flaky pastry', price: 15, category: 'Snacks', available: true, template: 'none' },
        ],
      },
    ],

    // --- Cart, Orders & Messages Data ---
    cart: [],
    placedOrders: [
      {
        id: 'ORD-48246',
        shopId: 1,
        shop: 'Iklina Kitchen',
        summary: '1x FRIED RICE (2 cups, 1 chicken)',
        addonsSummary: 'Green sauce + Plantain',
        note: '',
        location: 'Boys Hostel',
        itemsCount: 1,
        total: 35,
        status: 'COMPLETED',
        paymentStatus: 'CONFIRMED',
        paymentMethod: 'momo',
        timestamp: 'Today, 12:15 PM',
      },
      {
        id: 'ORD-71863',
        shopId: 2,
        shop: 'Check Check Family',
        summary: '2x JOLLOF RICE (1 cup, 1 chicken)',
        addonsSummary: 'Shito + Salad',
        note: '',
        location: 'Pentagon Hall Block B',
        itemsCount: 2,
        total: 70,
        status: 'PAYMENT_FAILED',
        paymentStatus: 'FAILED',
        paymentMethod: 'momo',
        timestamp: 'Yesterday, 11:15 PM',
      },
    ],
    messagesByShop: {},

    newDish: {
      name: '',
      price: '',
      category: 'Dishes',
      description: '',
      available: true,
      template: 'rice',
    },

    vendorOrders: [
      {
        id: 'ORD-84913',
        shopId: 1,
        customer: 'Abena Osei',
        item: 'JOLLOF RICE (2 cups, 1 chicken, 1 egg)',
        addonsSummary: 'Shito + Salad, Plantain',
        note: '',
        location: 'Pentagon Hall Block B',
        itemsCount: 1,
        total: 44,
        timeAgo: '9 mins ago',
        status: 'NEW',
        paymentStatus: 'PAID_PENDING_VENDOR',
        paymentConfirmed: false,
        paymentMethod: 'momo',
        accepted: false,
      },
      {
        id: 'ORD-71863',
        shopId: 1,
        customer: 'Freddy Johnson',
        item: 'BANKU (2 balls, 1 fish)',
        addonsSummary: 'Okro',
        note: '',
        location: 'Blue Hostel Junction',
        itemsCount: 1,
        total: 30,
        timeAgo: '57 mins ago',
        status: 'CANCELLED',
        paymentStatus: 'FAILED',
        paymentConfirmed: false,
        paymentMethod: 'card',
        accepted: false,
      },
      {
        id: 'ORD-48246',
        shopId: 1,
        customer: 'Hajia 4you',
        item: 'FRIED RICE (2 cups, 1 chicken)',
        addonsSummary: 'Green sauce + Plantain',
        note: '',
        location: 'Boys Hostel',
        itemsCount: 1,
        total: 35,
        timeAgo: '2 hrs ago',
        status: 'COMPLETED',
        paymentStatus: 'CONFIRMED',
        paymentConfirmed: true,
        paymentMethod: 'momo',
        accepted: true,
      },
    ],

    vendorDishes: [
      { id: 'd1', shopId: 1, name: 'JOLLOF RICE', desc: 'Campus jollof, customizable sides', size: 'Standard', category: 'Dishes', price: 20, available: true, template: 'rice' },
      { id: 'd2', shopId: 1, name: 'FRIED RICE', desc: 'Fried rice with customizable sides', size: 'Standard', category: 'Dishes', price: 20, available: true, template: 'rice' },
      { id: 'd3', shopId: 1, name: 'BANKU', desc: 'Hot banku balls with soup & fish/meat', size: '2 balls', category: 'Dishes', price: 25, available: true, template: 'swallow' },
      { id: 'd4', shopId: 1, name: 'WAAKYE', desc: 'Gari, salad, plantain, proteins', size: 'Standard', category: 'Dishes', price: 25, available: false, template: 'rice' },
      { id: 'd5', shopId: 1, name: 'CHICKEN SHAWARMA', desc: 'Wrapped with fries and creamy dip', size: 'Standard', category: 'Quick Meal', price: 50, available: true, template: 'none' },
      { id: 'd6', shopId: 1, name: 'BOBA MILK TEA', desc: 'Sweet milk tea with tapioca pearls', size: 'Cup', category: 'Drinks', price: 35, available: true, template: 'drink' },
    ],

    // --- Computed Getters ---
    get filteredPopularSpots() {
      const q = this.searchQuery.toLowerCase();
      return this.popularSpots.filter((spot) => {
        const matchesCat = this.selectedCategory === 'All Spots' || spot.category === this.selectedCategory;
        const matchesSearch = spot.name.toLowerCase().includes(q) || spot.description.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      });
    },

    get categoryDishes() {
      if (this.selectedCategory === 'All Spots') return [];
      const q = this.searchQuery.toLowerCase();
      const allDishes = [];
      this.shops.forEach((shop) => {
        this.getShopMenu(shop).forEach((dish) => {
          const dishCat = dish.category || shop.category;
          const matchesCat = dishCat === this.selectedCategory;
          const matchesSearch =
            !q ||
            dish.name.toLowerCase().includes(q) ||
            (dish.desc || '').toLowerCase().includes(q) ||
            shop.name.toLowerCase().includes(q);
          if (matchesCat && matchesSearch) {
            allDishes.push({ ...dish, shopId: shop.id, shopName: shop.name });
          }
        });
      });
      return allDishes;
    },

    get filteredShops() {
      const q = this.searchQuery.toLowerCase();
      return this.shops.filter((shop) => {
        const matchesCat =
          this.shopCategory === 'All' ||
          (this.shopCategory === 'New' ? Boolean(shop.isNew) : shop.category === this.shopCategory);
        const matchesSearch = shop.name.toLowerCase().includes(q) || shop.location.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      });
    },

    get newShops() {
      return this.shops.filter((shop) => shop.isNew);
    },

    get likedShops() {
      return this.shops.filter((shop) => this.isShopLiked(shop.id));
    },

    get favoriteSpotSummary() {
      const liked = this.likedShops;
      if (liked.length === 0) {
        return { primary: 'None liked yet', subtitle: 'Tap ♥ on a shop', count: 0 };
      }
      const primary = liked[0].name;
      const extraCount = liked.length - 1;
      return {
        primary,
        subtitle: extraCount > 0 ? `+${extraCount} more liked` : 'Liked kitchen',
        count: liked.length,
      };
    },

    get activeShop() {
      return this.shops.find((s) => Number(s.id) === Number(this.selectedShopId)) || null;
    },

    get activeVendorShop() {
      return this.shops.find((s) => Number(s.id) === Number(this.vendorShopId)) || null;
    },

    get activeChatShop() {
      return this.shops.find((s) => Number(s.id) === Number(this.selectedChatShopId)) || null;
    },

    get activeChatMessages() {
      if (!this.selectedChatShopId) return [];
      return this.messagesByShop[this.selectedChatShopId] || [];
    },

    get totalUnreadMessages() {
      return Object.values(this.messagesByShop).flat().filter((m) => m.unread).length;
    },

    get cartTotal() {
      return this.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    },

    get cartItemsCount() {
      return this.cart.reduce((sum, item) => sum + item.qty, 0);
    },

    get filteredCustomerOrders() {
      if (this.customerOrderFilter === 'IN_PROGRESS') {
        return this.placedOrders.filter(
          (o) => o.status === 'PENDING_PAYMENT_CONFIRMATION' || o.status === 'CONFIRMED'
        );
      }
      if (this.customerOrderFilter === 'COMPLETED') {
        return this.placedOrders.filter((o) => o.status === 'COMPLETED');
      }
      return this.placedOrders;
    },

    get activeTrackingOrder() {
      return this.placedOrders.find((o) => o.id === this.trackingOrderId) || null;
    },

    get latestCustomerOrder() {
      return this.placedOrders.length > 0 ? this.placedOrders[0] : null;
    },

    get weeklySpendTotal() {
      return this.placedOrders
        .filter((o) => o.status !== 'PAYMENT_FAILED')
        .reduce((sum, o) => sum + Number(o.total || 0), 0);
    },

    get currentVendorDishes() {
      return this.vendorDishes.filter((d) => Number(d.shopId) === Number(this.vendorShopId));
    },

    get filteredVendorOrders() {
      return this.vendorOrders.filter(
        (order) => order.status === this.vendorFilter && Number(order.shopId) === Number(this.vendorShopId)
      );
    },

    get vendorNewOrdersCount() {
      return this.vendorOrders.filter(
        (order) => order.status === 'NEW' && Number(order.shopId) === Number(this.vendorShopId)
      ).length;
    },

    get vendorTodayRevenue() {
      return this.vendorOrders
        .filter(
          (order) =>
            Number(order.shopId) === Number(this.vendorShopId) &&
            order.status !== 'CANCELLED' &&
            order.paymentStatus !== 'FAILED'
        )
        .reduce((sum, order) => sum + Number(order.total || 0), 0);
    },

    get availableDishesCount() {
      return this.currentVendorDishes.filter((d) => d.available).length;
    },

    get activeVendorShopName() {
      return this.activeVendorShop?.name || 'Your Kitchen';
    },

    get isVendorStoreOpen() {
      return this.activeVendorShop ? this.activeVendorShop.isOpen !== false : true;
    },

    get builderTotal() {
      const b = this.dishBuilder;

      if (b.template === 'rice') {
        const comp =
          b.cups * this.ricePrices.cup +
          b.chicken * this.ricePrices.chicken +
          b.fish * this.ricePrices.fish +
          b.eggs * this.ricePrices.eggs;
        const sauceObj = this.riceSauces.find((s) => s.name === b.sauce);
        const sidesCost = b.sides.reduce((sum, name) => {
          const s = this.riceSides.find((x) => x.name === name);
          return sum + (s ? s.price : 0);
        }, 0);
        return comp + (sauceObj ? sauceObj.price : 0) + sidesCost;
      }

      if (b.template === 'swallow') {
        const comp =
          b.balls * this.swallowPrices.ball +
          b.fish * this.swallowPrices.fish +
          b.meat * this.swallowPrices.meat;
        const soupObj = this.swallowSoups.find((s) => s.name === b.sauce);
        return comp + (soupObj ? soupObj.price : 0);
      }

      if (b.template === 'drink') {
        return Number(b.basePrice || 0) + (b.extraPearls ? this.extraPearlsPrice : 0);
      }

      return Number(b.basePrice || 0);
    },

    // --- Customer Auth Methods ---
    submitCustomerAuth() {
      this.customerAuthNotice = '';
      const email = this.customerAuth.email.trim().toLowerCase();
      const password = this.customerAuth.password.trim();

      if (this.customerAuthMode === 'signup') {
        const fullName = this.customerAuth.fullName.trim();
        const phone = this.customerAuth.phone.trim();
        const hostel = this.customerAuth.hostel.trim();

        if (!fullName || !email || !phone || !password) {
          this.customerAuthNotice = 'Please fill in your name, email, phone number, and password.';
          return;
        }

        const exists = this.customers.some((c) => c.email.toLowerCase() === email);
        if (exists) {
          this.customerAuthNotice = 'An account with this email already exists. Switch to Sign in.';
          return;
        }

        const formattedPhone = `${this.customerAuth.phonePrefix} ${phone}`;
        this.customers.push({ fullName, email, phone: formattedPhone, hostel, password });

        this.customerName = fullName;
        this.customerEmail = email;
        this.customerPhone = formattedPhone;
        this.deliveryLocation = hostel || this.deliveryLocation;
        this.customerAuthScreen = null;
        this.mode = 'customer';
        this.activeTab = 'home';
        this.checkoutNotice = `Welcome to Delta Chops, ${fullName}!`;
        return;
      }

      if (!email || !password) {
        this.customerAuthNotice = 'Enter your email and password to sign in.';
        return;
      }

      const matched = this.customers.find(
        (c) => c.email.toLowerCase() === email && c.password === password
      );
      if (!matched) {
        this.customerAuthNotice = 'Invalid email or password. Try again or sign up.';
        return;
      }

      this.customerName = matched.fullName;
      this.customerEmail = matched.email;
      this.customerPhone = matched.phone;
      this.deliveryLocation = matched.hostel || this.deliveryLocation;
      this.customerAuthScreen = null;
      this.mode = 'customer';
      this.activeTab = 'home';
    },

    // --- Vendor Profile Methods ---
    syncVendorProfileDraft() {
      const shop = this.activeVendorShop;
      if (!shop) return;
      this.vendorProfileDraft = {
        name: shop.name || '',
        location: shop.location || '',
        phone: shop.phone || '',
      };
      this.vendorProfileNotice = '';
    },

    toggleStorefrontStatus() {
      const shop = this.activeVendorShop;
      if (!shop) return;
      shop.isOpen = shop.isOpen === false ? true : false;
      this.vendorProfileNotice = shop.isOpen
        ? `${shop.name} is now Open to customers.`
        : `${shop.name} is now Closed. New orders are paused.`;
    },

    saveVendorProfile() {
      const shop = this.activeVendorShop;
      if (!shop) return;
      const name = this.vendorProfileDraft.name.trim();
      const location = this.vendorProfileDraft.location.trim();
      const phone = this.vendorProfileDraft.phone.trim();

      if (!name) {
        this.vendorProfileNotice = 'Store name cannot be empty.';
        return;
      }

      shop.name = name;
      shop.location = location || shop.location;
      shop.phone = phone;
      this.vendorProfileNotice = 'Business details saved!';
    },

    // --- Normalization & UI Helpers ---
    isShopLiked(shopId) {
      return this.likedShopIds.some((id) => Number(id) === Number(shopId));
    },

    toggleShopLike(shopId) {
      const numericId = Number(shopId);
      const idx = this.likedShopIds.findIndex((id) => Number(id) === numericId);
      if (idx >= 0) {
        this.likedShopIds.splice(idx, 1);
      } else {
        this.likedShopIds.unshift(numericId);
      }
    },

    normalizeKey(value) {
      return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
    },

    findMatchingShop(businessName, email) {
      const normName = this.normalizeKey(businessName);
      const normEmail = this.normalizeKey(email);
      if (!normName || !normEmail) return null;
      return (
        this.shops.find(
          (shop) =>
            this.normalizeKey(shop.name) === normName &&
            this.normalizeKey(shop.ownerEmail) === normEmail
        ) || null
      );
    },

    formatPrice(value) {
      return `GHS ${Number(value || 0).toFixed(2)}`;
    },

    formatTimeNow() {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    },

    formatTimestampNow() {
      return `Today, ${this.formatTimeNow()}`;
    },

    getOrderStatusLabel(status) {
      const map = {
        PAYMENT_FAILED: 'Payment Failed',
        PENDING_PAYMENT_CONFIRMATION: 'Awaiting Vendor Confirmation',
        CONFIRMED: 'In Progress • Accepted',
        COMPLETED: 'Transaction Completed',
      };
      return map[status] || status;
    },

    getOrderStatusClass(status) {
      if (status === 'PAYMENT_FAILED') {
        return this.darkMode ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-red-100 text-red-700';
      }
      if (status === 'COMPLETED') {
        return this.darkMode ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-emerald-100 text-emerald-800';
      }
      return this.darkMode ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-[#F5E8C7] text-[#0F2E1A]';
    },

    getTemplateLabel(template) {
      const map = {
        none: 'Quick Add',
        rice: 'Rice Builder',
        swallow: 'Swallow Builder',
        drink: 'Drink Flavors',
      };
      return map[template] || 'Quick Add';
    },

    getShopMenu(shop) {
      if (!shop) return [];
      const vendorOwned = this.vendorDishes.filter((d) => Number(d.shopId) === Number(shop.id));
      if (Number(shop.id) === Number(this.vendorShopId) || vendorOwned.length > 0) return vendorOwned;
      return shop.menu || [];
    },

    getShopMessages(shopId) {
      return this.messagesByShop[shopId] || [];
    },

    getShopUnreadCount(shopId) {
      return this.getShopMessages(shopId).filter((m) => m.unread).length;
    },

    // --- Dish Action: Direct Add vs. Builder ---
    handleDishClick(dish, shopId) {
      if (dish.available === false) return;
      const shop = this.shops.find((s) => Number(s.id) === Number(shopId));
      if (shop && shop.isOpen === false) {
        this.checkoutNotice = `${shop.name} is currently closed and not accepting orders.`;
        return;
      }
      const tpl = dish.template || 'none';
      if (tpl === 'none') {
        this.quickAddDishToCart(dish, shopId);
        return;
      }
      this.openDishBuilder(dish, shopId);
    },

    quickAddDishToCart(dish, shopId) {
      const resolvedShopId = shopId || dish.shopId || this.selectedShopId || this.vendorShopId;
      const cartKey = `${dish.id}::direct`;
      const existing = this.cart.find((c) => c.cartKey === cartKey);
      if (existing) {
        existing.qty += 1;
      } else {
        this.cart.push({
          cartKey,
          id: dish.id,
          shopId: resolvedShopId,
          name: dish.name,
          addonsSummary: 'Standard item',
          price: Number(dish.price || 0),
          qty: 1,
        });
      }
      this.checkoutNotice = `${dish.name} added to cart!`;
    },

    openDishBuilder(dish, shopId) {
      if (dish.available === false) return;
      this.customizingDish = dish;
      this.dishBuilder = {
        shopId: shopId || dish.shopId || this.selectedShopId || this.vendorShopId,
        dishId: dish.id,
        name: dish.name,
        desc: dish.desc || '',
        category: dish.category || 'Dishes',
        template: dish.template || 'rice',
        basePrice: Number(dish.price || 0),
        cups: 1,
        balls: 2,
        chicken: 0,
        fish: 0,
        meat: 0,
        eggs: 0,
        sauce: null,
        sides: [],
        flavor: this.drinkFlavors[0],
        extraPearls: false,
        noIce: false,
      };
    },

    closeDishBuilder() {
      this.customizingDish = null;
    },

    adjustBuilderQty(field, delta) {
      const next = (this.dishBuilder[field] || 0) + delta;
      if (field === 'cups' || field === 'balls') {
        this.dishBuilder[field] = Math.max(1, next);
      } else {
        this.dishBuilder[field] = Math.max(0, next);
      }
    },

    selectExclusiveSauce(sauceName) {
      this.dishBuilder.sauce = this.dishBuilder.sauce === sauceName ? null : sauceName;
    },

    toggleExtraSide(sideName) {
      const idx = this.dishBuilder.sides.indexOf(sideName);
      if (idx >= 0) this.dishBuilder.sides.splice(idx, 1);
      else this.dishBuilder.sides.push(sideName);
    },

    addBuiltDishToCartAndCheckout() {
      const b = this.dishBuilder;
      let displayName = b.name;
      let addonsSummary = 'None';

      if (b.template === 'rice') {
        const parts = [`${b.cups} cup${b.cups > 1 ? 's' : ''}`];
        if (b.chicken > 0) parts.push(`${b.chicken} chicken`);
        if (b.fish > 0) parts.push(`${b.fish} fish`);
        if (b.eggs > 0) parts.push(`${b.eggs} egg${b.eggs > 1 ? 's' : ''}`);
        displayName = `${b.name} (${parts.join(', ')})`;

        const addons = [];
        if (b.sauce) addons.push(b.sauce);
        if (b.sides.length > 0) addons.push(...b.sides);
        addonsSummary = addons.length > 0 ? addons.join(' + ') : 'None';
      } else if (b.template === 'swallow') {
        const parts = [`${b.balls} ball${b.balls > 1 ? 's' : ''}`];
        if (b.fish > 0) parts.push(`${b.fish} fish`);
        if (b.meat > 0) parts.push(`${b.meat} meat/chicken`);
        displayName = `${b.name} (${parts.join(', ')})`;
        addonsSummary = b.sauce || 'No soup selected';
      } else if (b.template === 'drink') {
        displayName = `${b.name} (${b.flavor || 'Classic'})`;
        const extras = [];
        if (b.extraPearls) extras.push('Extra Pearls');
        if (b.noIce) extras.push('No Ice');
        addonsSummary = extras.length > 0 ? extras.join(', ') : 'Regular';
      }

      this.cart.push({
        cartKey: `${b.dishId}::${Date.now()}`,
        id: b.dishId,
        shopId: b.shopId,
        name: displayName,
        addonsSummary,
        price: this.builderTotal,
        qty: 1,
      });

      this.customizingDish = null;
      this.openCheckoutModal();
    },

    // --- Account Menu & Settings ---
    openSettingsModal() {
      this.showAccountMenu = false;
      this.settingsDraft = {
        name: this.customerName,
        interfaceLanguage: this.interfaceLanguage,
        defaultMealLanguage: this.defaultMealLanguage,
      };
      this.showSettingsModal = true;
    },

    saveSettingsModal() {
      const cleanedName = (this.settingsDraft.name || '').trim();
      if (cleanedName) this.customerName = cleanedName;
      this.interfaceLanguage = this.settingsDraft.interfaceLanguage;
      this.defaultMealLanguage = this.settingsDraft.defaultMealLanguage;
      const codeMap = { English: 'EN', French: 'FR', Twi: 'TW' };
      this.language = codeMap[this.interfaceLanguage] || 'EN';
      this.showSettingsModal = false;
    },

    cycleLanguage() {
      const idx = this.languages.indexOf(this.language);
      this.language = this.languages[(idx + 1) % this.languages.length];
      const nameMap = { EN: 'English', FR: 'French', TW: 'Twi' };
      this.interfaceLanguage = nameMap[this.language] || 'English';
    },

    toggleDarkMode() {
      this.darkMode = !this.darkMode;
    },

    signOut() {
      this.showAccountMenu = false;
      this.showSettingsModal = false;
      this.showCheckoutModal = false;
      this.showPaystackModal = false;
      this.trackingOrderId = null;
      this.customizingDish = null;
      this.duplicateVendorPrompt = null;
      this.vendorAuthNotice = '';
      this.vendorProfileNotice = '';
      this.customerAuthNotice = '';
      this.cart = [];
      this.selectedShopId = null;
      this.selectedChatShopId = null;
      this.mode = 'customer';
      this.vendorAuthScreen = null;
      this.customerAuthScreen = 'signin';
      this.customerAuthMode = 'signin';
      this.activeTab = 'home';
      this.checkoutNotice = 'You have been signed out.';
    },

    // --- Navigation & Vendor Onboarding ---
    toggleMode() {
      this.showAccountMenu = false;
      this.showSettingsModal = false;
      this.showCheckoutModal = false;
      this.showPaystackModal = false;
      this.trackingOrderId = null;
      this.customizingDish = null;
      this.selectedShopId = null;
      this.selectedChatShopId = null;
      this.vendorAuthNotice = '';
      this.vendorProfileNotice = '';
      this.duplicateVendorPrompt = null;

      if (this.mode === 'customer') {
        this.mode = 'vendor';
        this.customerAuthScreen = null;
        this.vendorAuthScreen = 'signup';
        this.vendorAuthMode = 'signup';
        this.activeTab = 'orders';
      } else {
        this.mode = 'customer';
        this.vendorAuthScreen = null;
        this.activeTab = 'home';
      }
    },

    openVendorOnboarding(screen = 'signup') {
      this.showAccountMenu = false;
      this.showSettingsModal = false;
      this.showCheckoutModal = false;
      this.showPaystackModal = false;
      this.trackingOrderId = null;
      this.customizingDish = null;
      this.mode = 'vendor';
      this.customerAuthScreen = null;
      this.vendorAuthScreen = screen;
      this.vendorAuthMode = screen;
      this.vendorAuthNotice = '';
      this.vendorProfileNotice = '';
      this.duplicateVendorPrompt = null;
      this.selectedShopId = null;
      this.selectedChatShopId = null;
      this.activeTab = 'orders';
    },

    confirmSwitchToVendorLogin() {
      if (!this.duplicateVendorPrompt) return;
      this.vendorAuth.email = this.duplicateVendorPrompt.email;
      this.vendorAuth.businessName = this.duplicateVendorPrompt.businessName;
      this.vendorAuthMode = 'signin';
      this.vendorAuthNotice = 'Switched to Sign in with your existing details.';
      this.duplicateVendorPrompt = null;
    },

    dismissDuplicateVendorPrompt() {
      this.duplicateVendorPrompt = null;
      this.vendorAuthNotice = 'Update your business name or email to register a new shop.';
    },

    submitVendorAuth() {
      this.vendorAuthNotice = '';
      this.duplicateVendorPrompt = null;

      const email = this.vendorAuth.email.trim();
      const businessName = this.vendorAuth.businessName.trim();

      if (this.vendorAuthMode === 'signup') {
        if (!this.vendorAuth.firstName.trim() || !businessName || !email) {
          this.vendorAuthNotice = 'Please fill in your first name, business name, and email.';
          return;
        }

        const existingShop = this.findMatchingShop(businessName, email);
        if (existingShop) {
          this.duplicateVendorPrompt = {
            shopId: existingShop.id,
            businessName: existingShop.name,
            email,
          };
          return;
        }

        const newShopId = Math.max(0, ...this.shops.map((s) => s.id)) + 1;
        this.shops.unshift({
          id: newShopId,
          name: businessName,
          ownerEmail: email,
          location: 'Campus Vendor',
          phone: '',
          category: 'Dishes',
          isNew: true,
          isOpen: true,
          menu: [],
        });
        this.vendorShopId = newShopId;
        this.syncVendorProfileDraft();
        this.vendorFilter = 'NEW';
        this.vendorAuthScreen = null;
        this.activeTab = 'menu';
        this.openAddDishModal();
        return;
      }

      if (!email) {
        this.vendorAuthNotice = 'Please enter your vendor email to sign in.';
        return;
      }

      const normEmail = this.normalizeKey(email);
      const normName = this.normalizeKey(businessName);
      const matched =
        this.findMatchingShop(businessName, email) ||
        this.shops.find(
          (s) =>
            this.normalizeKey(s.ownerEmail) === normEmail &&
            (!normName || this.normalizeKey(s.name) === normName)
        );

      if (!matched) {
        this.vendorAuthNotice = 'No vendor account found with those details. Check your email or switch to Sign up.';
        return;
      }

      this.vendorShopId = matched.id;
      this.syncVendorProfileDraft();
      this.vendorAuthScreen = null;
      this.activeTab = 'orders';
    },

    openShop(shopId) {
      const exists = this.shops.some((s) => Number(s.id) === Number(shopId));
      this.selectedShopId = exists ? shopId : this.shops[0]?.id || null;
      this.customizingDish = null;
      this.checkoutNotice = '';
      this.activeTab = 'shops';
    },

    openSpot(spot) {
      if (!spot) return;
      if (spot.shopId && this.shops.some((s) => Number(s.id) === Number(spot.shopId))) {
        this.openShop(spot.shopId);
        return;
      }
      const normalized = spot.name.toLowerCase();
      const matchedShop = this.shops.find(
        (s) => s.name.toLowerCase().includes(normalized) || normalized.includes(s.name.toLowerCase().split(' ')[0])
      );
      this.openShop(matchedShop ? matchedShop.id : this.shops[0]?.id || null);
    },

    openShopChat(shopId) {
      this.showAccountMenu = false;
      this.trackingOrderId = null;
      this.customizingDish = null;
      this.mode = 'customer';
      this.customerAuthScreen = null;
      this.vendorAuthScreen = null;
      this.activeTab = 'messages';
      this.selectedChatShopId = shopId;
      this.markChatRead(shopId);
    },

    markChatRead(shopId) {
      const msgs = this.messagesByShop[shopId];
      if (!msgs) return;
      msgs.forEach((m) => { m.unread = false; });
    },

    clearShopChat(shopId) {
      this.messagesByShop[shopId] = [];
    },

    pushShopMessage(shopId, html) {
      if (!this.messagesByShop[shopId]) this.messagesByShop[shopId] = [];
      const isCurrentlyViewing =
        this.mode === 'customer' && this.activeTab === 'messages' && Number(this.selectedChatShopId) === Number(shopId);
      this.messagesByShop[shopId].push({
        id: 'm-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        html,
        time: this.formatTimeNow(),
        unread: !isCurrentlyViewing,
      });
    },

    // --- Cart, Checkout & Mock Paystack Flow ---
    updateCartQty(cartKey, delta) {
      const idx = this.cart.findIndex((c) => c.cartKey === cartKey);
      if (idx === -1) return;
      this.cart[idx].qty += delta;
      if (this.cart[idx].qty <= 0) this.cart.splice(idx, 1);
      if (this.cart.length === 0) this.showCheckoutModal = false;
    },

    openCheckoutModal() {
      if (this.cart.length === 0) return;
      this.showCheckoutModal = true;
    },

    startPaystackCheckout() {
      if (this.cart.length === 0) return;

      const shopId = this.cart[0].shopId || this.selectedShopId || this.vendorShopId;
      const shopObj = this.shops.find((s) => Number(s.id) === Number(shopId));
      const shopName = shopObj ? shopObj.name : 'Campus Spot';
      const custName = this.customerName.trim() || 'Customer';
      const summary = this.cart.map((i) => `${i.qty}x ${i.name}`).join(', ');
      const addonsSummary = this.cart.map((i) => i.addonsSummary).filter(Boolean).join(' | ') || 'None';
      const note = this.orderNote.trim();
      const total = this.cartTotal;
      const itemsCount = this.cartItemsCount;
      const orderId = 'ORD-' + Math.floor(10000 + Math.random() * 90000);

      this.pendingPaystackOrder = {
        id: orderId,
        shopId,
        shop: shopName,
        customer: custName,
        summary,
        addonsSummary,
        note,
        location: this.deliveryLocation.trim() || 'Campus Pickup',
        itemsCount,
        total,
        paymentMethod: this.paymentMethod,
        isRetry: false,
      };

      this.showCheckoutModal = false;
      this.showPaystackModal = true;
    },

    retryPayment(order) {
      if (!order || order.status !== 'PAYMENT_FAILED') return;
      this.pendingPaystackOrder = {
        ...order,
        customer: this.customerName.trim() || 'Customer',
        isRetry: true,
      };
      this.showPaystackModal = true;
    },

    completeMockPaystack(outcome) {
      const p = this.pendingPaystackOrder;
      if (!p) return;

      const timestamp = this.formatTimestampNow();

      if (outcome === 'failed') {
        if (p.isRetry) {
          const idx = this.placedOrders.findIndex((o) => o.id === p.id);
          if (idx !== -1) {
            this.placedOrders[idx] = { ...this.placedOrders[idx], status: 'PAYMENT_FAILED', paymentStatus: 'FAILED', timestamp };
          }
        } else {
          this.placedOrders.unshift({
            id: p.id,
            shopId: p.shopId,
            shop: p.shop,
            summary: p.summary,
            addonsSummary: p.addonsSummary,
            note: p.note,
            location: p.location,
            itemsCount: p.itemsCount,
            total: p.total,
            status: 'PAYMENT_FAILED',
            paymentStatus: 'FAILED',
            paymentMethod: p.paymentMethod,
            timestamp,
          });
        }
        this.checkoutNotice = `Payment failed for ${p.id}. You can retry from All Orders.`;
        this.customerOrderFilter = 'ALL';
      } else {
        if (p.isRetry) {
          const idx = this.placedOrders.findIndex((o) => o.id === p.id);
          if (idx !== -1) {
            this.placedOrders[idx] = {
              ...this.placedOrders[idx],
              status: 'PENDING_PAYMENT_CONFIRMATION',
              paymentStatus: 'PAID_PENDING_VENDOR',
              timestamp,
            };
          }
        } else {
          this.placedOrders.unshift({
            id: p.id,
            shopId: p.shopId,
            shop: p.shop,
            summary: p.summary,
            addonsSummary: p.addonsSummary,
            note: p.note,
            location: p.location,
            itemsCount: p.itemsCount,
            total: p.total,
            status: 'PENDING_PAYMENT_CONFIRMATION',
            paymentStatus: 'PAID_PENDING_VENDOR',
            paymentMethod: p.paymentMethod,
            timestamp,
          });
        }

        const existingVendorIdx = this.vendorOrders.findIndex((o) => o.id === p.id);
        if (existingVendorIdx === -1) {
          this.vendorOrders.unshift({
            id: p.id,
            shopId: p.shopId,
            customer: p.customer,
            item: p.summary,
            addonsSummary: p.addonsSummary,
            note: p.note,
            location: p.location,
            itemsCount: p.itemsCount,
            total: p.total,
            timeAgo: 'Just now',
            status: 'NEW',
            paymentStatus: 'PAID_PENDING_VENDOR',
            paymentConfirmed: false,
            paymentMethod: p.paymentMethod,
            accepted: false,
          });
        }

        this.pushShopMessage(
          p.shopId,
          `Payment received for <strong>${p.id}</strong> (${this.formatPrice(p.total)}). <strong>${p.shop}</strong> is confirming your payment before accepting.`
        );

        if (!p.isRetry) {
          this.cart = [];
          this.orderNote = '';
        }
        this.checkoutNotice = `Payment submitted for ${p.id}! Waiting for ${p.shop} to confirm payment.`;
        this.customerOrderFilter = 'IN_PROGRESS';
      }

      this.pendingPaystackOrder = null;
      this.showPaystackModal = false;
      this.activeTab = 'orders';
    },

    openTrackOrder(orderId) {
      this.trackingOrderId = orderId;
    },

    // --- Vendor Actions (Pay-First: Confirm Payment -> Accept -> Complete) ---
    confirmVendorPayment(orderId) {
      const idx = this.vendorOrders.findIndex(
        (o) => o.id === orderId && Number(o.shopId) === Number(this.vendorShopId)
      );
      if (idx === -1) return;
      const order = this.vendorOrders[idx];
      if (order.paymentConfirmed) return;

      this.vendorOrders[idx] = {
        ...order,
        paymentConfirmed: true,
        paymentStatus: 'CONFIRMED',
      };

      const custIdx = this.placedOrders.findIndex((o) => o.id === orderId);
      if (custIdx !== -1) {
        this.placedOrders[custIdx] = {
          ...this.placedOrders[custIdx],
          paymentStatus: 'CONFIRMED',
        };
      }

      this.pushShopMessage(
        order.shopId,
        `Your payment for order <strong>${order.id}</strong> has been confirmed! The kitchen can now accept your order.`
      );
    },

    acceptOrder(orderId) {
      const idx = this.vendorOrders.findIndex(
        (o) => o.id === orderId && Number(o.shopId) === Number(this.vendorShopId)
      );
      if (idx === -1) return;
      const order = this.vendorOrders[idx];
      if (!order.paymentConfirmed || order.accepted) return;

      this.vendorOrders[idx] = { ...order, accepted: true };

      const custIdx = this.placedOrders.findIndex((o) => o.id === orderId);
      if (custIdx !== -1) {
        this.placedOrders[custIdx] = {
          ...this.placedOrders[custIdx],
          status: 'CONFIRMED',
        };
      }

      this.pushShopMessage(
        order.shopId,
        `Your order (<strong>${order.id}</strong>) has been accepted and is being worked on!`
      );
    },

    completeOrder(orderId) {
      const idx = this.vendorOrders.findIndex(
        (o) => o.id === orderId && Number(o.shopId) === Number(this.vendorShopId)
      );
      if (idx === -1) return;
      const order = this.vendorOrders[idx];
      if (!order.paymentConfirmed || order.status === 'COMPLETED') return;

      this.vendorOrders[idx] = { ...order, accepted: true, status: 'COMPLETED' };

      const custIdx = this.placedOrders.findIndex((o) => o.id === orderId);
      if (custIdx !== -1) {
        this.placedOrders[custIdx] = {
          ...this.placedOrders[custIdx],
          status: 'COMPLETED',
          paymentStatus: 'CONFIRMED',
        };
      }

      this.pushShopMessage(
        order.shopId,
        `Your food is ready! Order number: <strong>${order.id}</strong>.`
      );
    },

    toggleDishAvailability(dishId) {
      const dish = this.vendorDishes.find((d) => d.id === dishId);
      if (!dish) return;
      dish.available = !dish.available;
    },

    openAddDishModal() {
      this.editingDishId = null;
      this.newDish = { name: '', price: '', category: 'Dishes', description: '', available: true, template: 'rice' };
      this.showAddDishModal = true;
    },

    openEditDishModal(dish) {
      this.editingDishId = dish.id;
      this.newDish = {
        name: dish.name,
        price: String(dish.price),
        category: dish.category || 'Dishes',
        description: dish.desc || '',
        available: dish.available !== false,
        template: dish.template || 'none',
      };
      this.showAddDishModal = true;
    },

    saveNewDish() {
      const priceNum = parseFloat(this.newDish.price);
      if (!this.newDish.name.trim() || Number.isNaN(priceNum) || priceNum <= 0) return;

      if (this.editingDishId) {
        const dish = this.vendorDishes.find((d) => d.id === this.editingDishId);
        if (dish) {
          dish.name = this.newDish.name.trim().toUpperCase();
          dish.desc = this.newDish.description.trim() || dish.desc || 'Freshly prepared campus item';
          dish.category = this.newDish.category || 'Dishes';
          dish.price = priceNum;
          dish.available = this.newDish.available;
          dish.template = this.newDish.template || 'none';
        }
      } else {
        this.vendorDishes.unshift({
          id: 'd-' + Date.now(),
          shopId: this.vendorShopId,
          name: this.newDish.name.trim().toUpperCase(),
          desc: this.newDish.description.trim() || 'Freshly prepared campus item',
          size: 'Standard',
          category: this.newDish.category || 'Dishes',
          price: priceNum,
          available: this.newDish.available,
          template: this.newDish.template || 'none',
        });
      }

      this.editingDishId = null;
      this.newDish = { name: '', price: '', category: 'Dishes', description: '', available: true, template: 'rice' };
      this.showAddDishModal = false;
    },

    deleteDish(dishId) {
      this.vendorDishes = this.vendorDishes.filter((d) => d.id !== dishId);
      this.cart = this.cart.filter((item) => item.id !== dishId);
    },
  };
}