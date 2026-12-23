document.addEventListener('alpine:init', () => {
Alpine.data('dcApp', () => ({
  // --- View / routing state ---
  view: 'splash',
  dark: false,
  loading: false,

  // --- Auth state ---
  user: null,
  token: null,
  signupError: '',
  loginError: '',
  signupRole: 'customer',
  signupFirstName: '',
  signupLastName: '',
  signupEmail: '',
  signupPhone: '',
  signupPassword: '',
  loginEmail: '',
  loginPassword: '',

  // --- Cart state ---
  cart: { items: [], vendorId: null, vendorName: '' },
  deliveryLocation: '',
  paymentMethod: 'momo',
  momoPhone: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',

  // --- Order state ---
  orderCode: 'ORD-84920',

  // --- Order tracker computed ---
  get orderStatus() {
    const latest = this.orders[0];
    return latest ? latest.status : 'pending';
  },
  get orderProgressText() {
    const order = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    const s = this.orderStatus;
    const i = order.indexOf(s);
    if (i < 0) return 'Order Placed';
    return 'Step ' + (i + 1) + ' of 5 Â· ' + (s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' '));
  },
  get orderPaymentText() {
    const latest = this.orders[0];
    return latest && latest.payment === 'successful' ? 'Paid via Mobile Money' : 'Payment Pending';
  },

  // --- Profile state ---
  profileName: 'Michael Owusu',
  profileEmail: 'michaelowusu@gmail.com',
  profilePhone: '+233 24 555 0192',
  vendorOpen: true,

  // --- Order mode (standard/custom) ---
  orderMode: 'custom',

  // --- Mock data ---
  vendors: [
    { id: 1, name: 'Iklina Kitchen', location: 'Central University Cafeteria', phone: '+233 24 555 0101', active: true, rating: 4.8 },
    { id: 2, name: 'Check Check City', location: 'Central University Cafeteria', phone: '+233 24 555 0102', active: true, rating: 4.6 },
    { id: 3, name: 'Joesam Kitchen', location: 'Central University Cafeteria', phone: '+233 24 555 0103', active: false, rating: 4.4 },
    { id: 4, name: 'Perfect Kitchen', location: 'Blue Hostel Junction', phone: '+233 24 555 0104', active: true, rating: 4.9 },
  ],
  menuItems: [
    { id: 101, vendorId: 1, name: 'Fried Rice Plate', price: 40.00, desc: 'Rice, Fried Chicken, Boiled Egg, Salad & Shito', available: true },
    { id: 102, vendorId: 1, name: 'Jollof with Chicken', price: 35.00, desc: 'Smoky party jollof with grilled chicken', available: true },
    { id: 103, vendorId: 1, name: 'Waakye & Stew', price: 25.00, desc: 'Rice and beans with stew, egg, and spaghetti', available: false },
    { id: 201, vendorId: 2, name: 'Wok-Fried Rice', price: 30.00, desc: 'Freshly wok-fried rice with vegetables', available: true },
    { id: 202, vendorId: 2, name: 'Spicy Wings', price: 28.00, desc: 'Crispy spicy chicken wings with dip', available: true },
  ],
  orders: [
    { code: 'ORD-84920', vendor: 'Iklina Kitchen', date: 'Today 12:45 PM', total: 40.00, status: 'delivered', payment: 'successful' },
    { code: 'ORD-84918', vendor: 'Check Check City', date: 'Yesterday 6:20 PM', total: 30.00, status: 'preparing', payment: 'successful' },
    { code: 'ORD-84915', vendor: 'Perfect Kitchen', date: 'Mon 1:10 PM', total: 55.00, status: 'cancelled', payment: 'failed' },
  ],
  vendorOrders: [
    { code: 'ORD-84920', customer: 'Michael Owusu', phone: '+233 24 555 0192', location: 'Male Hostel Block C', items: [{ name: 'Fried Rice Plate', qty: 1, price: 40.00 }], total: 40.00, status: 'pending', payment: 'successful', time: '12:45 PM' },
    { code: 'ORD-84918', customer: 'Ama Serwaa', phone: '+233 24 555 0193', location: 'Female Hostel Annex', items: [{ name: 'Wok-Fried Rice', qty: 2, price: 30.00 }], total: 60.00, status: 'confirmed', payment: 'successful', time: '12:10 PM' },
    { code: 'ORD-84915', customer: 'Kwame Nkrumah', phone: '+233 24 555 0194', location: 'North Gate', items: [{ name: 'Jollof with Chicken', qty: 1, price: 35.00 }], total: 35.00, status: 'preparing', payment: 'successful', time: '11:55 AM' },
  ],
  adminUsers: [
    { name: 'Michael Owusu', role: 'customer', active: true },
    { name: 'Iklina Kitchen', role: 'vendor', active: true },
    { name: 'Ama Serwaa', role: 'customer', active: true },
    { name: 'Perfect Kitchen', role: 'vendor', active: false },
  ],
  adminOrders: [
    { code: 'ORD-84920', vendor: 'Iklina Kitchen', customer: 'Michael Owusu', total: 40.00, status: 'delivered', payment: 'successful', ref: 'PAY_99281' },
    { code: 'ORD-84918', vendor: 'Check Check City', customer: 'Ama Serwaa', total: 60.00, status: 'preparing', payment: 'successful', ref: 'PAY_99280' },
    { code: 'ORD-84915', vendor: 'Perfect Kitchen', customer: 'Kwame Nkrumah', total: 35.00, status: 'cancelled', payment: 'failed', ref: 'PAY_99279' },
  ],

  selectedVendor: null,

  // --- Computed / derived ---
        get standardItems() {
          return [
            { id: 1, name: 'Standard Fried Rice Plate', price: 40.00, desc: 'Rice, Fried Chicken, Boiled Egg, Salad & Shito', qty: 1, image: 'https://placehold.co/640x360/11371E/ffffff?text=Standard+Fried+Rice+Plate' },
          ];
        },
  get customItems() {
    return [
      { id: 10, name: 'Cup of Rice', price: 5.00, desc: 'A small bowl of rice', qty: 1, icon: 'rice_bowl' },
      { id: 11, name: 'Chicken', price: 15.00, desc: 'Fried chicken', qty: 1, icon: 'kebab_dining' },
      { id: 12, name: 'Eggs', price: 4.00, desc: 'Boiled eggs', qty: 1, icon: 'egg' },
      { id: 13, name: 'Salad', price: 5.00, desc: 'With ketchup and mayonnaise', qty: 1, icon: 'eco' },
    ];
  },
  get addons() {
    return [
      { name: 'Shito', active: false },
      { name: 'Green sauce', active: false },
      { name: 'Stew', active: false },
    ];
  },
  get vendorMenuItems() {
    return this.selectedVendor ? this.menuItems.filter(m => m.vendorId === this.selectedVendor.id) : [];
  },

  // --- Lifecycle ---
  init() {
    this.dark = localStorage.getItem('dc_dark') === 'true';
    if (this.dark) document.documentElement.classList.add('dark');
    const saved = localStorage.getItem('dc_user');
    if (saved) this.user = JSON.parse(saved);
    const savedToken = localStorage.getItem('dc_token');
    if (savedToken) this.token = savedToken;
    const savedProfile = localStorage.getItem('dc_profile');
    if (savedProfile) {
      const p = JSON.parse(savedProfile);
      this.profileName = p.name || this.profileName;
      this.profileEmail = p.email || this.profileEmail;
      this.profilePhone = p.phone || this.profilePhone;
    }
    if (this.token && !this.user) {
      this.user = { name: 'Michael Owusu', email: 'michaelowusu@gmail.com', role: 'customer', phone: '+233 24 555 0192', isActive: true, emailVerified: true };
      localStorage.setItem('dc_user', JSON.stringify(this.user));
    }
  },

  // --- Navigation ---
  setView(v) { this.view = v; },
  openStore(id) {
    this.selectedVendor = this.vendors.find(v => v.id === id);
    this.setView('storefront');
  },

  // --- Auth ---
  doLogin() {
    if (!this.loginEmail || !this.loginPassword) {
      this.loginError = 'Please enter email and password';
      return;
    }
    this.loading = true;
    this.loginError = '';
    setTimeout(() => {
      this.loading = false;
      this.token = 'dc_token_' + Math.random().toString(36).slice(2);
      this.user = { name: 'Michael Owusu', email: this.loginEmail, role: 'customer', phone: '+233 24 555 0192', isActive: true, emailVerified: true };
      localStorage.setItem('dc_token', this.token);
      localStorage.setItem('dc_user', JSON.stringify(this.user));
      this.setView('customer-home');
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
      this.user = { name: this.signupFirstName + ' ' + this.signupLastName, email: this.signupEmail, role: this.signupRole, phone: this.signupPhone || '+233 24 555 0192', isActive: true, emailVerified: false };
      localStorage.setItem('dc_user', JSON.stringify(this.user));
      this.setView(this.signupRole === 'vendor' ? 'vendor-profile' : 'customer-home');
    }, 800);
  },
  saveProfile() {
    localStorage.setItem('dc_profile', JSON.stringify({
      name: this.profileName,
      email: this.profileEmail,
      phone: this.profilePhone,
}));
  },
  logout() {
    this.token = null; this.user = null;
    localStorage.removeItem('dc_token'); localStorage.removeItem('dc_user');
    this.setView('splash');
  },
  toggleDark() {
    this.dark = !this.dark;
    localStorage.setItem('dc_dark', this.dark);
    if (this.dark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  },

  // --- Cart ---
  addToCart(item) {
    if (this.cart.vendorId && this.cart.vendorId !== item.vendorId) {
      if (!confirm('Start a new basket? Adding items from "' + this.vendors.find(v => v.id === item.vendorId).name + '" will replace your current items from "' + this.vendors.find(v => v.id === this.cart.vendorId).name + '".')) return;
    }
    this.cart.vendorId = item.vendorId;
    this.cart.vendorName = this.vendors.find(v => v.id === item.vendorId).name;
    const existing = this.cart.items.find(i => i.id === item.id);
    if (existing) existing.qty++;
    else this.cart.items.push(Object.assign({}, item, { qty: 1 }));
    this.setView('cart');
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
  goCheckout() {
    // Merge standard/custom selections into cart
    this.standardItems.forEach(i => {
      if (i.qty > 0) this.addToCartFromSpec(i);
    });
    this.customItems.forEach(i => {
      if (i.qty > 0) this.addToCartFromSpec(i);
    });
    this.addons.forEach(a => {
      if (a.active) {
        this.cart.items.push({ id: 'addon-' + a.name, name: a.name, price: 3.00, vendorId: this.selectedVendor.id, qty: 1 });
      }
    });
    this.setView('cart');
  },
  addToCartFromSpec(spec) {
    const existing = this.cart.items.find(i => i.id === spec.id);
    if (existing) existing.qty += spec.qty;
    else this.cart.items.push(Object.assign({}, spec, { vendorId: this.selectedVendor.id }));
  },
  placeOrder() {
    if (this.cart.items.length === 0) {
      alert('Your basket is empty. Add some items before placing an order.');
      return;
    }
    this.orderCode = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    this.orders.unshift({
      code: this.orderCode,
      vendor: this.cart.vendorName,
      date: 'Just now',
      total: this.cartTotal(),
      status: 'pending',
      payment: 'successful',
    });
    this.cart = { items: [], vendorId: null, vendorName: '' };
    this.setView('order-tracker');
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
    const order = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    const i = order.indexOf(s);
    if (i < 0) return 'Pending';
    return order[i + 1] ? order[i + 1].charAt(0).toUpperCase() + order[i + 1].slice(1).replace('_', ' ') : 'Delivered';
  },
  advanceStatus(o) {
    const order = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    const i = order.indexOf(o.status);
    if (i < order.length - 1) o.status = order[i + 1];
  },

  // --- Standard/custom steppers ---
  increaseStd(i) { i.qty++; },
  decreaseStd(i) { if (i.qty > 1) i.qty--; },
  increaseCust(i) { i.qty++; },
  decreaseCust(i) { if (i.qty > 1) i.qty--; },
  toggleAddon(a) { a.active = !a.active; },
}));
});
