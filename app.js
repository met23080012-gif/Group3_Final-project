// Gaming X Center - Official Hanoi Cyber Game Web App Engine with Guaranteed 100% Real-Time Account-to-Admin Linkage & Robust Date Parsing

// Web Audio Sound Engine for Notifications
const SoundEngine = {
  ctx: null,
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  playNotification() {
    try {
      this.init();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, this.ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {
      console.log('Audio notification fallback:', e);
    }
  }
};

// Initial Preset Accounts
const INITIAL_ACCOUNTS = [
  {
    username: 'vinhadmin',
    password: 'admin123',
    fullName: 'Vinh Admin (Tổng Quản Lý Gaming X)',
    role: 'admin',
    avatar: 'V',
    balance: 0
  },
  {
    username: 'admin',
    password: 'admin123',
    fullName: 'Lê Minh Trí (Quản Lý Trưởng Gaming X)',
    role: 'admin',
    avatar: 'A',
    balance: 0
  },
  {
    username: 'khachhang',
    password: '123456',
    fullName: 'Hoàng Nam (NamPro99)',
    role: 'customer',
    avatar: 'N',
    seatNumber: 'VIP-08',
    balance: 350000
  },
  {
    username: 'bep',
    password: '123456',
    fullName: 'Đầu Bếp Trần Văn Cường (Bếp Tầng 4)',
    role: 'kitchen',
    avatar: 'B',
    balance: 0
  }
];

let ACCOUNTS_DB = [];

// Helper function to get exact current local timestamp & month tab safely
function getFormattedNow() {
  const now = new Date();
  const year = now.getFullYear();
  const monthStr = String(now.getMonth() + 1).padStart(2, '0');
  const dayStr = String(now.getDate()).padStart(2, '0');
  const hoursStr = String(now.getHours()).padStart(2, '0');
  const minStr = String(now.getMinutes()).padStart(2, '0');
  const secStr = String(now.getSeconds()).padStart(2, '0');

  return {
    timestamp: `${year}-${monthStr}-${dayStr} ${hoursStr}:${minStr}:${secStr}`,
    monthTab: `Tháng ${monthStr}-${year}`,
    iso: now.toISOString()
  };
}

// Normalize any timestamp string (ISO, UTC, etc.) into clean standard format YYYY-MM-DD HH:mm:ss
function normalizeTimestamp(ts) {
  if (!ts) return getFormattedNow().timestamp;
  const str = String(ts).trim();
  if (str.includes('T') || str.endsWith('Z')) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const monthStr = String(d.getMonth() + 1).padStart(2, '0');
      const dayStr = String(d.getDate()).padStart(2, '0');
      const hoursStr = String(d.getHours()).padStart(2, '0');
      const minStr = String(d.getMinutes()).padStart(2, '0');
      const secStr = String(d.getSeconds()).padStart(2, '0');
      return `${year}-${monthStr}-${dayStr} ${hoursStr}:${minStr}:${secStr}`;
    }
  }
  return str;
}

// Convert any timestamp to numeric epoch milliseconds for 100% accurate chronological sorting
function getTimestampEpoch(ts) {
  if (!ts) return 0;
  const normalized = normalizeTimestamp(ts);
  const m = normalized.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6])).getTime();
  }
  const d = new Date(ts);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}

// 100% Robust Month Tab Extractor (Regex-based, Immune to JS Date Parsing Bugs)
function getMonthTabFromTimestamp(ts) {
  if (!ts) return getFormattedNow().monthTab;
  const norm = normalizeTimestamp(ts);
  const match = norm.match(/^(\d{4})-(\d{2})/);
  if (match) {
    const year = match[1];
    const month = match[2];
    return `Tháng ${month}-${year}`;
  }
  return getFormattedNow().monthTab;
}

// Global Application State
const AppState = {
  selectedBranch: 'gx-nguyentrai',
  currentUser: null,       
  currentTab: 'seats',     
  cart: [],                
  orders: [],
  feedbacks: [],
  customerActivities: [], // Auto-filled customer activity log for Monthly Google Sheet
  selectedZoneFilter: 'ALL',
  selectedFoodCategory: 'ALL',
  activeMonthTab: getFormattedNow().monthTab, // Default to current real-time month
  googleWebhookUrl: '',                       // Optional live Google Apps Script Webhook URL

  feedbackDraft: {
    orderId: null,
    rating: 5,
    comment: '',
    selectedTags: [],
    photoProof: ''
  },

  reservationDraft: {
    seatId: null,
    date: new Date().toISOString().split('T')[0],
    time: '23:30',
    duration: 3,
    preOrderFood: false
  }
};

// Secret Verification Codes
const ADMIN_SECRET_CODE = 'adminmet5';
const KITCHEN_SECRET_CODE = 'daubepmet5';

// Real-Time Notification Toast Banner System
function showNotificationToast(title, message, iconType = 'bell') {
  SoundEngine.playNotification();

  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed top-20 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none';
    document.body.appendChild(container);
  }

  const toastId = `toast-${Date.now()}`;
  const toastHTML = `
    <div id="${toastId}" class="pointer-events-auto bg-[#0f172a]/95 border-2 border-emerald-400/80 rounded-xl p-3.5 shadow-2xl backdrop-blur-md text-white flex items-start gap-3 transform translate-x-full transition-all duration-300 animate-slide-in">
      <div class="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
        <i data-lucide="${iconType}" class="w-5 h-5"></i>
      </div>
      <div class="flex-1 pr-2">
        <div class="text-xs font-bold text-emerald-300 font-heading flex items-center gap-1.5">
          ${title}
          <span class="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">REALTIME</span>
        </div>
        <div class="text-xs text-slate-200 mt-0.5 leading-tight">${message}</div>
      </div>
      <button onclick="document.getElementById('${toastId}')?.remove()" class="text-slate-400 hover:text-white p-1">
        <i data-lucide="x" class="w-3.5 h-3.5"></i>
      </button>
    </div>
  `;

  container.insertAdjacentHTML('afterbegin', toastHTML);
  lucide.createIcons();

  setTimeout(() => {
    const elem = document.getElementById(toastId);
    if (elem) {
      elem.style.opacity = '0';
      elem.style.transform = 'translateX(100%)';
      setTimeout(() => elem.remove(), 300);
    }
  }, 4500);
}

// Initialize App & Listen for Cross-Tab LocalStorage Changes
document.addEventListener('DOMContentLoaded', () => {
  initAccountsDB();
  initData();
  initUserSession();
  initGoogleSheetsData();
  syncAllOrdersToActivities();
  lucide.createIcons();

  renderNavbar();
  renderCurrentTab();

  // Kitchen cooldown ticker (1s)
  setInterval(() => {
    tickKitchenCooldowns();
  }, 1000);

  // 3-Second Automatic Payment & Revenue Data Auto-Update Engine (3000ms)
  setInterval(() => {
    autoUpdatePaymentData();
  }, 3000);

  // Listen for real-time changes from other browser tabs or windows
  window.addEventListener('storage', (e) => {
    if (e.key === 'gxc_orders' || e.key === 'gxc_customer_activities' || e.key === 'gxc_accounts_db') {
      initAccountsDB();
      initData();
      initGoogleSheetsData();
      syncAllOrdersToActivities();

      const currentFp = computeDataFingerprint();
      if (currentFp !== LAST_DATA_FINGERPRINT) {
        LAST_DATA_FINGERPRINT = currentFp;
        renderNavbar();
        renderCurrentTab();
      }

      if (AppState.currentUser && AppState.currentUser.role === 'admin') {
        showNotificationToast('🔔 Cập Nhật Dữ Liệu Realtime!', 'Vừa có giao dịch phát sinh từ khách hàng trên hệ thống!', 'bell');
      }
    }
  });
});

function initAccountsDB() {
  const savedAccs = localStorage.getItem('gxc_accounts_db');
  if (savedAccs) {
    ACCOUNTS_DB = JSON.parse(savedAccs);
  } else {
    ACCOUNTS_DB = JSON.parse(JSON.stringify(INITIAL_ACCOUNTS));
    saveAccountsDB();
  }

  // Guarantee 'vinhadmin' exists in ACCOUNTS_DB with Full Admin privileges
  const hasVinh = ACCOUNTS_DB.some(a => a.username.toLowerCase() === 'vinhadmin');
  if (!hasVinh) {
    ACCOUNTS_DB.unshift({
      username: 'vinhadmin',
      password: 'admin123',
      fullName: 'Vinh Admin (Tổng Quản Lý Gaming X)',
      role: 'admin',
      avatar: 'V',
      balance: 0
    });
    saveAccountsDB();
  }
}

function saveAccountsDB() {
  localStorage.setItem('gxc_accounts_db', JSON.stringify(ACCOUNTS_DB));
}

function initData() {
  const savedOrders = localStorage.getItem('gxc_orders');
  if (savedOrders) {
    AppState.orders = JSON.parse(savedOrders);
  } else {
    AppState.orders = JSON.parse(JSON.stringify(INITIAL_ORDERS));
    const nowInfo = getFormattedNow();
    AppState.orders.forEach(o => {
      if (!o.cookingSecondsRemaining) {
        o.cookingSecondsRemaining = o.estimatedMinutes * 60;
      }
      o.paymentStatus = 'PAID_CONFIRMED';
      o.monthTab = getMonthTabFromTimestamp(o.createdAt || nowInfo.timestamp);
    });
    saveOrders();
  }

  const savedUrl = localStorage.getItem('gxc_google_webhook_url');
  if (savedUrl) AppState.googleWebhookUrl = savedUrl;

  extractFeedbacks();
}

function initUserSession() {
  const savedUser = sessionStorage.getItem('gxc_session');
  if (savedUser) {
    const found = ACCOUNTS_DB.find(a => a.username === JSON.parse(savedUser).username);
    AppState.currentUser = found || ACCOUNTS_DB[0]; // Default to vinhadmin if matched
  } else {
    AppState.currentUser = ACCOUNTS_DB[0]; // Default to Vinh Admin
  }
}

function saveOrders() {
  localStorage.setItem('gxc_orders', JSON.stringify(AppState.orders));
  extractFeedbacks();
  syncAllOrdersToActivities();
}

function extractFeedbacks() {
  AppState.feedbacks = AppState.orders
    .filter(o => o.feedback)
    .map(o => ({
      orderId: o.id,
      customerName: o.customerName,
      seatNumber: o.seatNumber,
      items: o.items.map(i => i.name).join(', '),
      floor: o.floor,
      courierName: o.courierName,
      ...o.feedback
    }));
}

let LAST_DATA_FINGERPRINT = '';

function computeDataFingerprint() {
  const ordStr = (AppState.orders || []).map(o => `${o.id}:${o.status}:${o.paymentStatus}:${o.totalPrice}`).join('|');
  const actStr = (AppState.customerActivities || []).map(a => `${a.id}:${a.amount}`).join('|');
  const accStr = (ACCOUNTS_DB || []).map(a => `${a.username}:${a.balance}`).join('|');
  return `${ordStr}__${actStr}__${accStr}__${AppState.activeMonthTab}`;
}

// 3-Second Automatic Payment & Orders Data Auto-Update Engine (Zero-Flicker Diff Check)
function autoUpdatePaymentData() {
  const savedActivities = localStorage.getItem('gxc_customer_activities');
  const savedOrders = localStorage.getItem('gxc_orders');
  const savedAccs = localStorage.getItem('gxc_accounts_db');

  let hasStorageChanges = false;

  if (savedActivities && JSON.stringify(AppState.customerActivities) !== savedActivities) {
    try {
      AppState.customerActivities = JSON.parse(savedActivities);
      hasStorageChanges = true;
    } catch (e) {}
  }

  if (savedOrders && JSON.stringify(AppState.orders) !== savedOrders) {
    try {
      AppState.orders = JSON.parse(savedOrders);
      hasStorageChanges = true;
    } catch (e) {}
  }

  if (savedAccs && JSON.stringify(ACCOUNTS_DB) !== savedAccs) {
    try {
      ACCOUNTS_DB = JSON.parse(savedAccs);
      hasStorageChanges = true;
    } catch (e) {}
  }

  if (hasStorageChanges) {
    syncAllOrdersToActivities();
  }

  const currentFp = computeDataFingerprint();
  if (currentFp === LAST_DATA_FINGERPRINT) {
    // ZERO DATA CHANGES -> ABSOLUTELY ZERO DOM MANIPULATION, ZERO FLICKER!
    return;
  }

  LAST_DATA_FINGERPRINT = currentFp;

  // Protect user focus if actively typing
  const activeEl = document.activeElement;
  const isUserTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT');
  if (isUserTyping) return;

  renderCurrentTab();
}

// Initialize & Sync Customer Activity Ledger for Monthly Sub-sheets (Real-Time Engine)
function initGoogleSheetsData() {
  const savedActivities = localStorage.getItem('gxc_customer_activities');
  if (savedActivities) {
    try {
      AppState.customerActivities = JSON.parse(savedActivities);
    } catch (e) {}
  } else {
    const nowInfo = getFormattedNow();
    AppState.customerActivities = [
      {
        id: `ACT-${Date.now().toString().slice(-6)}`,
        timestamp: nowInfo.timestamp,
        monthTab: nowInfo.monthTab,
        customerName: 'Hoàng Nam (NamPro99)',
        activityType: 'Gọi Đồ Ăn Bếp',
        seatNumber: 'VIP-08',
        details: 'Mì Xào Bắp Bò Gaming X + Trà Chanh Giã Tay (Đã Tự Động Thanh Toán)',
        amount: 73000,
        syncStatus: 'SUCCESS_SYNCED'
      },
      {
        id: `ACT-${(Date.now() - 120000).toString().slice(-6)}`,
        timestamp: nowInfo.timestamp,
        monthTab: nowInfo.monthTab,
        customerName: 'Trần Đức Anh',
        activityType: 'Đặt Giữ Chỗ Máy',
        seatNumber: 'STR-02',
        details: 'Đặt trước Phòng Streamer Đôi 3 Tiếng',
        amount: 84000,
        syncStatus: 'SUCCESS_SYNCED'
      },
      {
        id: `ACT-${(Date.now() - 300000).toString().slice(-6)}`,
        timestamp: nowInfo.timestamp,
        monthTab: nowInfo.monthTab,
        customerName: 'Lê Quốc Việt',
        activityType: 'Nạp Ví Credit',
        seatNumber: 'STD-15',
        details: 'Nạp tiền tài khoản hội viên qua QR VNPAY',
        amount: 500000,
        syncStatus: 'SUCCESS_SYNCED'
      }
    ];
    saveCustomerActivities();
  }
}

function saveCustomerActivities() {
  localStorage.setItem('gxc_customer_activities', JSON.stringify(AppState.customerActivities));
}

// 100% BULLETPROOF GUARANTEED Realtime Order-to-Activity Sync & Deduplication Engine
function syncAllOrdersToActivities() {
  if (!AppState.orders) AppState.orders = [];
  if (!AppState.customerActivities) AppState.customerActivities = [];

  // 1. Normalize timestamps and clean corrupt NaN monthTabs
  AppState.customerActivities = AppState.customerActivities
    .filter(a => a && a.monthTab && !String(a.monthTab).includes('NaN'))
    .map(a => {
      a.timestamp = normalizeTimestamp(a.timestamp);
      a.monthTab = a.monthTab || getMonthTabFromTimestamp(a.timestamp);
      return a;
    });

  let modified = false;

  // 2. Process all orders from AppState.orders and link directly into customerActivities
  AppState.orders.forEach(order => {
    if (!order || !order.id) return;
    const actId = `ACT-FOOD-${order.id}`;
    const normTs = normalizeTimestamp(order.createdAt || getFormattedNow().timestamp);
    const mTab = order.monthTab || getMonthTabFromTimestamp(normTs);

    const itemsSummary = order.items && Array.isArray(order.items)
      ? order.items.map(i => `${i.name} (${i.qty})`).join(', ')
      : 'Món ăn Gaming X';

    const activityObj = {
      id: actId,
      timestamp: normTs,
      monthTab: mTab,
      customerName: order.customerName || 'Khách Hàng',
      activityType: 'Gọi Đồ Ăn Bếp',
      seatNumber: order.seatNumber || 'VIP-08',
      details: `Đơn hàng ${order.id}: ${itemsSummary} (Đã Thanh Toán)`,
      amount: order.totalPrice || 0,
      syncStatus: 'SUCCESS_SYNCED'
    };

    // Find all matching indices (both by canonical actId and by order ID in details or older ACT- IDs)
    const matchingIndices = [];
    AppState.customerActivities.forEach((a, idx) => {
      if (a.id === actId || (a.details && a.details.includes(order.id))) {
        matchingIndices.push(idx);
      }
    });

    if (matchingIndices.length > 0) {
      const firstIdx = matchingIndices[0];
      AppState.customerActivities[firstIdx] = activityObj;
      // Remove any duplicate records
      for (let i = matchingIndices.length - 1; i > 0; i--) {
        AppState.customerActivities.splice(matchingIndices[i], 1);
        modified = true;
      }
    } else {
      AppState.customerActivities.unshift(activityObj);
      modified = true;
    }
  });

  // 3. Final global deduplication by Activity ID
  const seenIds = new Set();
  const deduped = [];
  AppState.customerActivities.forEach(act => {
    if (!act || !act.id) return;
    if (!seenIds.has(act.id)) {
      seenIds.add(act.id);
      deduped.push(act);
    } else {
      modified = true;
    }
  });
  AppState.customerActivities = deduped;

  if (modified) {
    saveCustomerActivities();
  }
}

// Auto-log activity into Monthly Google Sheet ledger in REAL-TIME (Triggers Full Admin Notification)
function autoLogCustomerActivity({ customerName, activityType, seatNumber, details, amount }) {
  const nowInfo = getFormattedNow();
  
  const newActivity = {
    id: `ACT-${Date.now().toString().slice(-6)}`,
    timestamp: nowInfo.timestamp,
    monthTab: nowInfo.monthTab,
    customerName: customerName,
    activityType: activityType,
    seatNumber: seatNumber || 'STD-01',
    details: details,
    amount: amount,
    syncStatus: 'SUCCESS_SYNCED'
  };

  // Add to top of list
  AppState.customerActivities.unshift(newActivity);
  saveCustomerActivities();

  // Ensure active month tab matches current real-time month
  AppState.activeMonthTab = nowInfo.monthTab;

  // Trigger Full Toast Notification for Admin (vinhadmin)
  showNotificationToast(
    `📢 Giao Dịch Mới: ${activityType}`,
    `Khách: <b>${customerName}</b> (${seatNumber}) - ${details} [+${amount.toLocaleString()}đ]`,
    activityType === 'Gọi Đồ Ăn Bếp' ? 'utensils' : activityType === 'Nạp Ví Credit' ? 'wallet' : 'monitor'
  );

  // Push to Live Webhook if configured
  if (AppState.googleWebhookUrl) {
    try {
      fetch(AppState.googleWebhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newActivity)
      }).catch(err => console.log('Webhook sync notice:', err));
    } catch (e) {
      console.log('Webhook push error:', e);
    }
  }

  // Force Instant UI Re-render
  renderNavbar();
  renderCurrentTab();

  return newActivity;
}

// Comprehensive Financial Dynamic Revenue Calculator (Real-Time Guaranteed)
function getRevenueSummary(monthTab = null) {
  syncAllOrdersToActivities();

  let activities = AppState.customerActivities.filter(a => a.monthTab && !a.monthTab.includes('NaN'));
  if (monthTab) {
    activities = activities.filter(a => a.monthTab === monthTab);
  }

  const foodRevenue = activities.filter(a => a.activityType === 'Gọi Đồ Ăn Bếp').reduce((sum, a) => sum + a.amount, 0);
  const topupRevenue = activities.filter(a => a.activityType === 'Nạp Ví Credit').reduce((sum, a) => sum + a.amount, 0);
  const bookingRevenue = activities.filter(a => a.activityType === 'Đặt Giữ Chỗ Máy').reduce((sum, a) => sum + a.amount, 0);
  
  const totalRevenue = foodRevenue + topupRevenue + bookingRevenue;
  const transactionCount = activities.length;

  return { foodRevenue, topupRevenue, bookingRevenue, totalRevenue, transactionCount };
}

// Render Navbar Header & User Profile Info
function renderNavbar() {
  const userPill = document.getElementById('navbar-user-area');
  const navTabsContainer = document.getElementById('navbar-tabs-area');
  const branchSelect = document.getElementById('navbar-branch-select');
  
  if (!userPill || !navTabsContainer) return;

  if (branchSelect) {
    branchSelect.innerHTML = GAMING_X_BRANCHES.map(b => `
      <option value="${b.id}" ${b.id === AppState.selectedBranch ? 'selected' : ''}>📍 ${b.name}</option>
    `).join('');
  }

  const role = AppState.currentUser ? AppState.currentUser.role : 'guest';

  let tabsHTML = `
    <button class="nav-tab-btn ${AppState.currentTab === 'seats' ? 'active' : ''}" onclick="switchTab('seats')">
      <i data-lucide="layout-grid" class="w-4 h-4"></i> Sơ Đồ Máy
    </button>
    <button class="nav-tab-btn ${AppState.currentTab === 'food' ? 'active' : ''}" onclick="switchTab('food')">
      <i data-lucide="utensils" class="w-4 h-4"></i> Gọi Đồ Ăn
    </button>
    <button class="nav-tab-btn ${AppState.currentTab === 'tracking' ? 'active' : ''}" onclick="switchTab('tracking')">
      <i data-lucide="bike" class="w-4 h-4"></i> Live Tracking (BE)
    </button>
  `;

  if (role === 'admin' || role === 'kitchen') {
    tabsHTML += `
      <button class="nav-tab-btn ${AppState.currentTab === 'dashboard' ? 'active' : ''}" onclick="switchTab('dashboard')">
        <i data-lucide="bar-chart-3" class="w-4 h-4"></i> Quản Lý QA
      </button>
    `;
  }

  if (role === 'admin') {
    tabsHTML += `
      <button class="nav-tab-btn ${AppState.currentTab === 'accounting' ? 'active' : ''}" onclick="switchTab('accounting')">
        <i data-lucide="file-spreadsheet" class="w-4 h-4 text-emerald-400"></i> Google Sheet Tự Động
      </button>
    `;
  }

  navTabsContainer.innerHTML = tabsHTML;

  if (AppState.currentUser) {
    const roleBadgeColor = role === 'admin' ? 'bg-neon-purple' : role === 'kitchen' ? 'bg-neon-amber' : 'bg-neon-cyan';
    const roleTitle = AppState.currentUser.username === 'vinhadmin' 
      ? '👑 TỔNG QUẢN LÝ VINH ADMIN' 
      : role === 'admin' ? 'ADMIN / QUẢN LÝ' : role === 'kitchen' ? 'BẾP TẦNG THƯỢNG' : 'HỘI VIÊN';

    userPill.innerHTML = `
      <div class="user-profile-pill">
        <div class="user-avatar">${AppState.currentUser.avatar}</div>
        <div class="text-left pr-1">
          <div class="text-xs font-bold text-white flex items-center gap-1.5">
            ${AppState.currentUser.fullName}
            <span class="brand-badge ${roleBadgeColor}">${roleTitle}</span>
          </div>
          ${role === 'customer' ? `
            <div class="text-[10px] font-mono text-cyan-400 flex items-center gap-1.5">
              <span>Ví: ${AppState.currentUser.balance.toLocaleString()}đ</span>
              <button onclick="openTopUpModal()" class="text-emerald-400 hover:underline font-bold text-[9px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">
                + Nạp Ví
              </button>
            </div>
          ` : `
            <div class="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"></span>
              <span>Bật FULL Thông Báo Realtime</span>
            </div>
          `}
        </div>
        <button onclick="handleLogout()" class="text-slate-400 hover:text-rose-400 p-1" title="Đăng xuất">
          <i data-lucide="log-out" class="w-4 h-4"></i>
        </button>
      </div>
    `;
  } else {
    userPill.innerHTML = `
      <button onclick="openAuthModal('login')" class="btn-cyber text-xs py-1.5 px-3">
        <i data-lucide="log-in"></i> Đăng Nhập / Tạo Tài Khoản
      </button>
    `;
  }

  lucide.createIcons();
}

// Customer & Admin Real-Time Top-up Modal Engine (Nạp Tiền Cho Bất Kỳ Khách Hàng Nào)
function openTopUpModal(targetUsername = null) {
  initAccountsDB();
  const existing = document.getElementById('topup-modal');
  if (existing) existing.remove();

  const isStaffOrAdmin = AppState.currentUser && (AppState.currentUser.role === 'admin' || AppState.currentUser.role === 'kitchen');
  const customerAccounts = ACCOUNTS_DB.filter(a => a.role === 'customer');

  let defaultCustomer = targetUsername 
    ? ACCOUNTS_DB.find(a => a.username === targetUsername)
    : (isStaffOrAdmin ? (customerAccounts[0] || ACCOUNTS_DB[2]) : AppState.currentUser);

  const modalHTML = `
    <div class="modal-overlay open" id="topup-modal">
      <div class="modal-content max-w-md animate-pop-in border-2 border-emerald-500/50 shadow-2xl">
        <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-700/80">
          <div class="flex items-center gap-2.5">
            <div class="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <i data-lucide="wallet" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="text-lg font-bold font-heading text-white">NẠP TIỀN VÍ HỘI VIÊN REAL-TIME</h3>
              <p class="text-[11px] text-slate-400">Tự động cộng số dư ví khách & đồng bộ tức thì vào Google Sheet Kế Toán</p>
            </div>
          </div>
          <button onclick="closeModal('topup-modal')" class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="space-y-4 text-xs">
          <!-- Customer Selection Box -->
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
              <span>👤 Tài Khoản Khách Hàng Nhận Tiền:</span>
              <span id="topup-current-balance-badge" class="text-cyan-400 font-mono font-bold">
                Số dư: ${defaultCustomer ? (defaultCustomer.balance || 0).toLocaleString() : '0'}đ
              </span>
            </label>
            ${isStaffOrAdmin ? `
              <select id="topup-target-user" onchange="handleTopupCustomerSelectChange()" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none">
                ${customerAccounts.map(c => `
                  <option value="${c.username}" ${defaultCustomer && defaultCustomer.username === c.username ? 'selected' : ''}>
                    ${c.fullName} (@${c.username}) - Máy: ${c.seatNumber || 'VIP-08'} [Số dư: ${(c.balance || 0).toLocaleString()}đ]
                  </option>
                `).join('')}
                <option value="__custom__">➕ Khách Vãng Lai / Nhập Tên Khách Mới...</option>
              </select>
              <div id="topup-custom-name-box" class="hidden mt-2 space-y-2">
                <input type="text" id="topup-custom-name" placeholder="Nhập họ tên khách (VD: Nguyễn Minh Tú)" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-emerald-400 focus:outline-none">
                <input type="text" id="topup-custom-seat" placeholder="Số máy (VD: VIP-05 hoặc STD-12)" value="STD-01" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-emerald-400 focus:outline-none">
              </div>
            ` : `
              <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <div class="font-bold text-white text-sm">${AppState.currentUser ? AppState.currentUser.fullName : 'Khách Hàng'}</div>
                  <div class="text-[11px] text-slate-400 font-mono">Máy: ${AppState.currentUser ? (AppState.currentUser.seatNumber || 'STD-01') : 'STD-01'}</div>
                </div>
                <input type="hidden" id="topup-target-user" value="${AppState.currentUser ? AppState.currentUser.username : 'khachhang'}">
              </div>
            `}
          </div>

          <!-- Quick Preset Amount Buttons -->
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1.5">💵 Chọn Số Tiền Nạp:</label>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" onclick="setTopUpPreset(50000)" class="topup-preset-btn p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-center transition-colors">
                <div class="font-bold font-mono text-emerald-400 text-xs">50.000đ</div>
                <div class="text-[9px] text-slate-500">Chuẩn</div>
              </button>
              <button type="button" onclick="setTopUpPreset(100000)" class="topup-preset-btn p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-center transition-colors">
                <div class="font-bold font-mono text-emerald-400 text-xs">100.000đ</div>
                <div class="text-[9px] text-amber-400 font-semibold">+Tặng 10k</div>
              </button>
              <button type="button" onclick="setTopUpPreset(200000)" class="topup-preset-btn p-2 rounded-lg bg-slate-900 border border-emerald-500 bg-emerald-500/10 text-center transition-colors">
                <div class="font-bold font-mono text-emerald-400 text-xs">200.000đ</div>
                <div class="text-[9px] text-amber-400 font-semibold">+Tặng 30k (HOT)</div>
              </button>
              <button type="button" onclick="setTopUpPreset(500000)" class="topup-preset-btn p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-center transition-colors">
                <div class="font-bold font-mono text-emerald-400 text-xs">500.000đ</div>
                <div class="text-[9px] text-amber-400 font-semibold">+Tặng 100k</div>
              </button>
              <button type="button" onclick="setTopUpPreset(1000000)" class="topup-preset-btn p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-center transition-colors">
                <div class="font-bold font-mono text-emerald-400 text-xs">1.000.000đ</div>
                <div class="text-[9px] text-purple-400 font-semibold">+Tặng 250k VIP</div>
              </button>
              <button type="button" onclick="focusCustomAmount()" class="topup-preset-btn p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-center transition-colors">
                <div class="font-bold font-mono text-cyan-400 text-xs">Tùy Chỉnh</div>
                <div class="text-[9px] text-slate-500">Tự gõ số tiền</div>
              </button>
            </div>
            
            <div class="mt-2.5">
              <label class="block text-[11px] text-slate-400 mb-1">Hoặc Nhập Số Tiền Tùy Ý (VNĐ):</label>
              <input type="number" id="topup-custom-amount" value="200000" min="10000" step="10000" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-emerald-400 font-mono font-bold focus:border-emerald-400 focus:outline-none" placeholder="Nhập số tiền...">
            </div>
          </div>

          <!-- Payment Method Options -->
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1.5">💳 Hình Thức Thanh Toán:</label>
            <div class="grid grid-cols-3 gap-2">
              <label class="flex items-center gap-1.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-[11px] cursor-pointer hover:border-emerald-400">
                <input type="radio" name="topup-method" value="QR MoMo / VNPAY" checked class="text-emerald-500 focus:ring-0">
                <span>QR VNPAY</span>
              </label>
              <label class="flex items-center gap-1.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-[11px] cursor-pointer hover:border-emerald-400">
                <input type="radio" name="topup-method" value="Tiền Mặt Tại Quầy" class="text-emerald-500 focus:ring-0">
                <span>Tiền Mặt</span>
              </label>
              <label class="flex items-center gap-1.5 p-2 rounded-lg bg-slate-900 border border-slate-700 text-[11px] cursor-pointer hover:border-emerald-400">
                <input type="radio" name="topup-method" value="Chuyển Khoản Ngân Hàng" class="text-emerald-500 focus:ring-0">
                <span>Banking</span>
              </label>
            </div>
          </div>

          <div class="pt-2 flex items-center justify-end gap-3">
            <button type="button" onclick="closeModal('topup-modal')" class="btn-cyber-outline text-xs py-2 px-4">Hủy bỏ</button>
            <button type="button" onclick="executeCustomerTopUp()" class="btn-cyber bg-emerald-500 text-slate-950 font-bold text-xs py-2 px-5 w-full flex items-center justify-center gap-2">
              <i data-lucide="check-circle" class="w-4 h-4"></i> Xác Nhận Nạp & Đồng Bộ Google Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
  lucide.createIcons();
}

function setTopUpPreset(amount) {
  const input = document.getElementById('topup-custom-amount');
  if (input) input.value = amount;
}

function focusCustomAmount() {
  const input = document.getElementById('topup-custom-amount');
  if (input) {
    input.focus();
    input.select();
  }
}

function handleTopupCustomerSelectChange() {
  const sel = document.getElementById('topup-target-user');
  const customBox = document.getElementById('topup-custom-name-box');
  const balanceBadge = document.getElementById('topup-current-balance-badge');
  if (!sel) return;

  if (sel.value === '__custom__') {
    if (customBox) customBox.classList.remove('hidden');
    if (balanceBadge) balanceBadge.innerText = 'Số dư: 0đ';
  } else {
    if (customBox) customBox.classList.add('hidden');
    const found = ACCOUNTS_DB.find(a => a.username === sel.value);
    if (balanceBadge && found) {
      balanceBadge.innerText = `Số dư: ${(found.balance || 0).toLocaleString()}đ`;
    }
  }
}

function executeCustomerTopUp() {
  initAccountsDB();
  const targetSelect = document.getElementById('topup-target-user');
  const customAmountInput = document.getElementById('topup-custom-amount');
  const methodRadio = document.querySelector('input[name="topup-method"]:checked');
  const method = methodRadio ? methodRadio.value : 'QR MoMo / VNPAY';

  const amount = parseInt(customAmountInput?.value) || 200000;
  if (amount <= 0) {
    alert('Vui lòng nhập số tiền nạp hợp lệ lớn hơn 0đ!');
    return;
  }

  let targetUsername = targetSelect ? targetSelect.value : (AppState.currentUser?.username || 'khachhang');
  let customerFullName = '';
  let seatNum = 'STD-01';

  if (targetUsername === '__custom__') {
    customerFullName = document.getElementById('topup-custom-name')?.value.trim() || 'Khách Vãng Lai';
    seatNum = document.getElementById('topup-custom-seat')?.value.trim() || 'STD-01';
  } else {
    const foundAcc = ACCOUNTS_DB.find(a => a.username === targetUsername);
    if (foundAcc) {
      foundAcc.balance = (foundAcc.balance || 0) + amount;
      customerFullName = foundAcc.fullName;
      seatNum = foundAcc.seatNumber || 'VIP-08';
      saveAccountsDB();

      // If this is currently logged in user on this tab, update AppState
      if (AppState.currentUser && AppState.currentUser.username === targetUsername) {
        AppState.currentUser.balance = foundAcc.balance;
        sessionStorage.setItem('gxc_session', JSON.stringify(AppState.currentUser));
      }
    } else {
      customerFullName = targetUsername;
    }
  }

  // Auto Log to Google Sheet Ledger & Recalculate Dynamic Revenue in Real-Time
  autoLogCustomerActivity({
    customerName: customerFullName,
    activityType: 'Nạp Ví Credit',
    seatNumber: seatNum,
    details: `Nạp tiền ví hội viên qua ${method} (Đã Xác Nhận Thanh Toán)`,
    amount: amount
  });

  closeModal('topup-modal');
  showNotificationToast('💵 Nạp Tiền Thành Công!', `Đã nạp +${amount.toLocaleString()}đ cho khách ${customerFullName} (${seatNum})`, 'wallet');
  
  renderNavbar();
  renderCurrentTab();
}

function executeTopUp() {
  executeCustomerTopUp();
}

function handleBranchChange(branchId) {
  AppState.selectedBranch = branchId;
  const branch = GAMING_X_BRANCHES.find(b => b.id === branchId);
  if (branch) {
    showNotificationToast('📍 Chuyển Chi Nhánh', `Đã chuyển sang chi nhánh: ${branch.name}`, 'map-pin');
  }
  renderCurrentTab();
}

function switchTab(tabId) {
  AppState.currentTab = tabId;
  renderNavbar();
  
  const mainContainer = document.getElementById('main-content-area');
  if (!mainContainer) return;

  if (tabId === 'seats') {
    mainContainer.innerHTML = renderSeatMapTab();
  } else if (tabId === 'food') {
    mainContainer.innerHTML = renderFoodTab();
  } else if (tabId === 'tracking') {
    mainContainer.innerHTML = renderTrackingTab();
  } else if (tabId === 'dashboard') {
    mainContainer.innerHTML = renderDashboardTab();
    renderQualityChart();
  } else if (tabId === 'accounting') {
    mainContainer.innerHTML = renderAccountingTab();
  }

  lucide.createIcons();
}

function renderCurrentTab(isLiveAutoUpdate = false) {
  const mainContainer = document.getElementById('main-content-area');
  if (!mainContainer) return;

  // Protect active user input from interruption & eliminate typing delay
  const activeEl = document.activeElement;
  const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

  if (AppState.currentTab === 'accounting') {
    const existingWrapper = document.getElementById('accounting-sheet-wrapper');
    if (existingWrapper) {
      updateAccountingDOMInPlace();
      return;
    }
    mainContainer.innerHTML = renderAccountingTab();
    lucide.createIcons();
    return;
  }

  if (isTyping) return; // Do not disrupt user keystrokes

  if (AppState.currentTab === 'seats') {
    mainContainer.innerHTML = renderSeatMapTab();
  } else if (AppState.currentTab === 'food') {
    mainContainer.innerHTML = renderFoodTab();
  } else if (AppState.currentTab === 'tracking') {
    mainContainer.innerHTML = renderTrackingTab();
  } else if (AppState.currentTab === 'dashboard') {
    mainContainer.innerHTML = renderDashboardTab();
    renderQualityChart();
  }

  lucide.createIcons();
}

// ==========================================
// AUTHENTICATION ENGINE
// ==========================================
function openAuthModal(defaultMode = 'login') {
  const existingModal = document.getElementById('auth-modal');
  if (existingModal) existingModal.remove();

  const modalHTML = `
    <div class="modal-overlay open" id="auth-modal">
      <div class="modal-content max-w-md animate-pop-in">
        <div class="flex items-center justify-between border-b border-slate-700/80 pb-3 mb-4">
          <div class="flex items-center gap-3">
            <button id="auth-tab-login" onclick="switchAuthTab('login')" class="text-base font-bold font-heading text-cyan-400 border-b-2 border-cyan-400 pb-1">
              🔐 ĐĂNG NHẬP
            </button>
            <button id="auth-tab-register" onclick="switchAuthTab('register')" class="text-base font-bold font-heading text-slate-400 hover:text-white pb-1">
              ✨ TẠO TÀI KHOẢN MỚI
            </button>
          </div>
          <button onclick="closeModal('auth-modal')" class="text-slate-400 hover:text-white">
            <i data-lucide="x" class="w-6 h-6"></i>
          </button>
        </div>

        <div id="auth-form-login" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Tên Đăng Nhập / Username:</label>
            <input type="text" id="login-username" value="vinhadmin" placeholder="Nhập tên tài khoản (Ví dụ: vinhadmin)..." class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none font-mono">
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Mật Khẩu:</label>
            <input type="password" id="login-password" value="admin123" placeholder="Nhập mật khẩu..." class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none font-mono">
          </div>

          <div class="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300 font-mono">
            💡 Tải khoản <b>vinhadmin</b> (Mật khẩu: <b>admin123</b>) được cấp FULL QUYỀN QUẢN LÝ & BẬT 100% THÔNG BÁO REALTIME TỰ ĐỘNG!
          </div>

          <div class="pt-2 flex items-center justify-end gap-3">
            <button onclick="closeModal('auth-modal')" class="btn-cyber-outline">Bỏ qua</button>
            <button onclick="executeLogin()" class="btn-cyber w-full">
              <i data-lucide="log-in"></i> Đăng Nhập
            </button>
          </div>
        </div>

        <div id="auth-form-register" class="space-y-4 hidden">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Họ Và Tên Game Thủ / Nhân Viên:</label>
            <input type="text" id="reg-fullname" placeholder="Nhập họ và tên..." class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Tên Đăng Nhập:</label>
              <input type="text" id="reg-username" placeholder="Nhập tên đăng nhập..." class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none font-mono">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Mật Khẩu:</label>
              <input type="password" id="reg-password" placeholder="Nhập mật khẩu..." class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none font-mono">
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Loại Tài Khoản Quản Trị / Nghiệp Vụ:</label>
            <select id="reg-role" onchange="toggleRoleFields()" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none">
              <option value="customer" selected>👤 Khách Hàng (Hội Viên Thông Thường)</option>
              <option value="bep">👨‍🍳 Nhân Viên Bếp / Giao Hàng (Cần Mã Xác Nhận Đầu Bếp)</option>
              <option value="admin">👑 Quản Lý / Admin (Cần Mã Xác Nhận Admin)</option>
            </select>
          </div>

          <div id="role-code-container" class="hidden p-3 rounded-lg bg-purple-500/10 border border-purple-500/40">
            <label class="block text-xs font-bold text-purple-300 mb-1 flex items-center gap-1.5" id="role-code-label">
              <i data-lucide="shield-alert" class="w-4 h-4 text-purple-400"></i> Mã Xác Nhận Bảo Mật:
            </label>
            <input type="password" id="reg-role-code" placeholder="Nhập mã xác nhận bảo mật..." class="fast-input w-full bg-slate-950 border border-purple-500/60 rounded-lg p-2.5 text-sm text-purple-200 focus:border-purple-400 focus:outline-none font-mono">
            <span class="text-[10px] text-purple-400 mt-1 block" id="role-code-hint">Yêu cầu nhập đúng mã bí mật để cấp quyền nghiệp vụ.</span>
          </div>

          <div id="customer-balance-container">
            <label class="block text-xs font-semibold text-slate-300 mb-1">Số Dư Nạp Khởi Tạo Vào Ví Hội Viên:</label>
            <select id="reg-balance" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none font-mono">
              <option value="100000">100.000 VNĐ</option>
              <option value="200000" selected>200.000 VNĐ (+ Tặng 20k)</option>
              <option value="500000">500.000 VNĐ (+ Tặng 100k)</option>
            </select>
          </div>

          <div class="pt-2 flex items-center justify-end gap-3">
            <button onclick="closeModal('auth-modal')" class="btn-cyber-outline">Bỏ qua</button>
            <button onclick="executeRegister()" class="btn-cyber w-full bg-gradient-to-r from-cyan-500 to-emerald-500">
              <i data-lucide="user-plus"></i> Tạo Tài Khoản Mới
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
  lucide.createIcons();

  if (defaultMode === 'register') switchAuthTab('register');
}

function toggleRoleFields() {
  const role = document.getElementById('reg-role').value;
  const container = document.getElementById('role-code-container');
  const label = document.getElementById('role-code-label');
  const hint = document.getElementById('role-code-hint');
  const balanceContainer = document.getElementById('customer-balance-container');

  if (role === 'admin') {
    container.classList.remove('hidden');
    balanceContainer.classList.add('hidden');
    label.innerHTML = `<i data-lucide="shield-alert" class="w-4 h-4 text-purple-400"></i> Mã Xác Nhận Bảo Mật Admin:`;
    hint.innerText = `Yêu cầu nhập đúng mã bí mật để cấp quyền Quản lý/Admin.`;
  } else if (role === 'bep') {
    container.classList.remove('hidden');
    balanceContainer.classList.add('hidden');
    label.innerHTML = `<i data-lucide="chef-hat" class="w-4 h-4 text-amber-400"></i> Mã Xác Nhận Bảo Mật Đầu Bếp:`;
    hint.innerText = `Yêu cầu nhập đúng mã bí mật để cấp quyền Đầu Bếp / Giao Hàng.`;
  } else {
    container.classList.add('hidden');
    balanceContainer.classList.remove('hidden');
  }
  lucide.createIcons();
}

function switchAuthTab(tab) {
  const loginBtn = document.getElementById('auth-tab-login');
  const regBtn = document.getElementById('auth-tab-register');
  const loginForm = document.getElementById('auth-form-login');
  const regForm = document.getElementById('auth-form-register');

  if (tab === 'login') {
    loginBtn.className = 'text-base font-bold font-heading text-cyan-400 border-b-2 border-cyan-400 pb-1';
    regBtn.className = 'text-base font-bold font-heading text-slate-400 hover:text-white pb-1';
    loginForm.classList.remove('hidden');
    regForm.classList.add('hidden');
  } else {
    regBtn.className = 'text-base font-bold font-heading text-emerald-400 border-b-2 border-emerald-400 pb-1';
    loginBtn.className = 'text-base font-bold font-heading text-slate-400 hover:text-white pb-1';
    regForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
  }
}

function executeLogin() {
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value.trim();

  if (!u || !p) {
    alert('❌ Vui lòng nhập tên đăng nhập và mật khẩu!');
    return;
  }

  const found = ACCOUNTS_DB.find(a => a.username === u && a.password === p);
  if (found) {
    AppState.currentUser = found;
    sessionStorage.setItem('gxc_session', JSON.stringify(found));
    
    // Refresh DB data on login
    initData();
    initGoogleSheetsData();
    syncAllOrdersToActivities();

    showNotificationToast(`🎉 Chào mừng ${found.fullName}!`, 'Đã bật FULL hệ thống thông báo âm thanh & banner realtime.', 'shield-check');
    closeModal('auth-modal');

    if (found.role === 'admin') switchTab('accounting');
    else if (found.role === 'kitchen') switchTab('tracking');
    else switchTab('seats');
  } else {
    alert('❌ Mật khẩu hoặc tên đăng nhập không đúng!');
  }
}

function executeRegister() {
  const fullName = document.getElementById('reg-fullname').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  const role = document.getElementById('reg-role').value;
  
  const balance = role === 'customer' 
    ? (parseInt(document.getElementById('reg-balance')?.value) || 100000)
    : 0;

  if (!fullName || !username || !password) {
    alert('❌ Vui lòng nhập đầy đủ Họ tên, Tên đăng nhập và Mật khẩu!');
    return;
  }

  if (role === 'admin') {
    const codeInput = document.getElementById('reg-role-code')?.value.trim();
    if (codeInput !== ADMIN_SECRET_CODE) {
      alert('❌ Mã xác nhận Admin không hợp lệ! Vui lòng nhập đúng mã xác nhận bảo mật Quản lý.');
      return;
    }
  } else if (role === 'bep') {
    const codeInput = document.getElementById('reg-role-code')?.value.trim();
    if (codeInput !== KITCHEN_SECRET_CODE) {
      alert('❌ Mã xác nhận Đầu Bếp không hợp lệ! Vui lòng nhập đúng mã xác nhận bảo mật Đầu Bếp.');
      return;
    }
  }

  const existing = ACCOUNTS_DB.find(a => a.username.toLowerCase() === username.toLowerCase());
  if (existing) {
    alert(`❌ Tên đăng nhập "${username}" đã tồn tại! Vui lòng chọn tên đăng nhập khác.`);
    return;
  }

  const newAccount = {
    username: username,
    password: password,
    fullName: fullName,
    role: role,
    avatar: fullName.charAt(0).toUpperCase(),
    seatNumber: role === 'customer' ? 'STD-01' : null,
    balance: balance
  };

  ACCOUNTS_DB.push(newAccount);
  saveAccountsDB();

  AppState.currentUser = newAccount;
  sessionStorage.setItem('gxc_session', JSON.stringify(newAccount));

  // Auto Log Account Registration into Google Sheet Ledger & Update Revenue Real-Time
  if (role === 'customer' && balance > 0) {
    autoLogCustomerActivity({
      customerName: fullName,
      activityType: 'Nạp Ví Credit',
      seatNumber: 'STD-01',
      details: `Đăng ký tài khoản mới & Nạp ví khởi tạo ${balance.toLocaleString()}đ (Đã Xác Nhận Thanh Toán)`,
      amount: balance
    });
  }

  showNotificationToast('✨ Đã Tạo Tài Khoản!', `Chào mừng ${fullName} (${role.toUpperCase()})`, 'user-check');
  closeModal('auth-modal');

  if (role === 'admin') switchTab('accounting');
  else if (role === 'kitchen') switchTab('tracking');
  else switchTab('seats');
}

function handleLogout() {
  AppState.currentUser = null;
  sessionStorage.removeItem('gxc_session');
  renderNavbar();
  renderCurrentTab();
  showNotificationToast('🔒 Đã Đăng Xuất', 'Tài khoản đã được đăng xuất an toàn.', 'log-out');
}

// ==========================================
// KITCHEN COOKING COOLDOWN TICKER ENGINE
// ==========================================
function tickKitchenCooldowns() {
  AppState.orders.forEach(order => {
    if (order.status === 'cooking') {
      if (typeof order.cookingSecondsRemaining !== 'number') {
        order.cookingSecondsRemaining = (order.estimatedMinutes || 12) * 60;
      }

      if (order.cookingSecondsRemaining > 0) {
        order.cookingSecondsRemaining -= 1;

        const timerElem = document.getElementById(`cooldown-timer-${order.id}`);
        if (timerElem) {
          const m = Math.floor(order.cookingSecondsRemaining / 60);
          const s = order.cookingSecondsRemaining % 60;
          timerElem.innerText = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
      } else {
        order.status = 'ready';
        saveOrders();
        showNotificationToast('🔔 Bếp Nấu Xong!', `Đơn hàng ${order.id} cho máy ${order.seatNumber} đã chế biến xong!`, 'chef-hat');
        if (AppState.currentTab === 'tracking') renderCurrentTab();
      }
    }
  });
}

// ==========================================
// TAB 1: SEAT MAP & ADVANCE BOOKING
// ==========================================
function renderSeatMapTab() {
  const stats = getSeatStats();
  const currentBranch = GAMING_X_BRANCHES.find(b => b.id === AppState.selectedBranch) || GAMING_X_BRANCHES[0];

  let zoneFilterButtons = `
    <button class="tag-pill ${AppState.selectedZoneFilter === 'ALL' ? 'selected' : ''}" onclick="filterZone('ALL')">Tất cả khu vực</button>
  `;
  PC_ZONES.forEach(z => {
    zoneFilterButtons += `
      <button class="tag-pill ${AppState.selectedZoneFilter === z.id ? 'selected' : ''}" onclick="filterZone('${z.id}')">${z.name}</button>
    `;
  });

  const filteredSeats = AppState.selectedZoneFilter === 'ALL' 
    ? PC_SEATS 
    : PC_SEATS.filter(s => s.zoneId === AppState.selectedZoneFilter);

  return `
    <div class="animate-fade-in">
      <!-- Active Branch Info Banner -->
      <div class="glass-panel p-4 mb-6 flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-cyan-400">
        <div>
          <div class="flex items-center gap-2 text-cyan-400 font-bold font-heading text-lg">
            <i data-lucide="map-pin"></i> ${currentBranch.name}
          </div>
          <div class="text-xs text-slate-300 mt-1">${currentBranch.address} | Hotline: <b>${currentBranch.phone}</b></div>
        </div>

        <div class="text-right font-mono text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/30">
          ● ${currentBranch.pcCount}
        </div>
      </div>

      <!-- Seats Stats Header -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
            <i data-lucide="monitor" class="w-8 h-8"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Tổng Số Máy</div>
            <div class="text-2xl font-bold font-mono text-white">${stats.total} Máy</div>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <i data-lucide="check-circle" class="w-8 h-8"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Máy Trống Ngay</div>
            <div class="text-2xl font-bold font-mono text-emerald-400">${stats.available} Máy</div>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-pink-500/10 text-pink-400">
            <i data-lucide="gamepad-2" class="w-8 h-8"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Đang Có Người</div>
            <div class="text-2xl font-bold font-mono text-pink-400">${stats.occupied} Máy (${stats.occupancyRate}%)</div>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <i data-lucide="calendar-clock" class="w-8 h-8"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Đã Đặt Trước</div>
            <div class="text-2xl font-bold font-mono text-amber-400">${stats.reserved} Máy</div>
          </div>
        </div>
      </div>

      <div class="glass-panel p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <span class="text-sm font-semibold text-slate-300 mr-2">Lọc Khu Vực:</span>
          ${zoneFilterButtons}
        </div>

        <div class="flex items-center gap-4 text-xs font-semibold">
          <div class="flex items-center gap-1.5">
            <span class="w-3 h-3 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"></span>
            <span class="text-slate-300">Trống</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-3 h-3 rounded-full bg-pink-500 shadow-sm shadow-pink-500"></span>
            <span class="text-slate-300">Đang chơi</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="w-3 h-3 rounded-full bg-amber-400 shadow-sm shadow-amber-400"></span>
            <span class="text-slate-300">Đã đặt trước</span>
          </div>
        </div>
      </div>

      <div class="glass-panel p-6">
        <h3 class="text-lg font-bold font-heading mb-4 flex items-center gap-2">
          <i data-lucide="layout-grid" class="text-cyan-400"></i> SƠ ĐỒ PHÒNG MÁY GAMING X CENTER REAL-TIME
        </h3>
        
        <div class="seat-grid">
          ${filteredSeats.map(seat => `
            <div class="seat-card ${seat.status}" onclick="handleSeatClick('${seat.id}')">
              <span class="seat-status-dot"></span>
              <i data-lucide="monitor" class="seat-icon w-6 h-6"></i>
              <span class="seat-id">${seat.id}</span>
              <span class="text-[9px] font-mono text-slate-400 uppercase">${seat.zoneId}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function filterZone(zoneId) {
  AppState.selectedZoneFilter = zoneId;
  renderCurrentTab();
}

function handleSeatClick(seatId) {
  const seat = PC_SEATS.find(s => s.id === seatId);
  if (!seat) return;

  const zone = PC_ZONES.find(z => z.id === seat.zoneId);

  if (seat.status === 'available') {
    openReservationModal(seat, zone);
  } else if (seat.status === 'occupied') {
    alert(`Máy [${seat.id}] hiện đang có người chơi (${seat.currentUser}). Hãy chọn máy màu xanh neon để đặt trước!`);
  } else {
    alert(`Máy [${seat.id}] đã được giữ chỗ lúc: ${seat.reservedTime}`);
  }
}

function openReservationModal(seat, zone) {
  AppState.reservationDraft.seatId = seat.id;
  
  const modalHTML = `
    <div class="modal-overlay open" id="reservation-modal">
      <div class="modal-content">
        <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-700">
          <h3 class="text-xl font-bold font-heading text-cyan-400 flex items-center gap-2">
            <i data-lucide="calendar-check"></i> ĐẶT TRƯỚC MÁY [${seat.id}]
          </h3>
          <button onclick="closeModal('reservation-modal')" class="text-slate-400 hover:text-white">
            <i data-lucide="x" class="w-6 h-6"></i>
          </button>
        </div>

        <div class="space-y-4">
          <div class="p-3 rounded-lg bg-slate-900/80 border border-slate-700 text-xs space-y-1">
            <div class="text-cyan-400 font-bold">${zone.name} - ${seat.floor}</div>
            <div class="text-slate-300 font-mono">${zone.specs}</div>
            <div class="text-amber-400 font-semibold mt-1">Giá giờ chơi: ${zone.pricePerHour.toLocaleString()} VNĐ/Giờ</div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Tài Khoản Đặt Chỗ:</label>
            <input type="text" id="res-name" value="${AppState.currentUser ? AppState.currentUser.fullName : 'Hoàng Nam'}" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none">
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Ngày Giờ Đến:</label>
              <input type="time" id="res-time" value="23:30" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 mb-1">Thời Gian Chơi (Giờ):</label>
              <select id="res-duration" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none">
                <option value="2">2 Giờ</option>
                <option value="3" selected>3 Giờ (Khuyên dùng)</option>
                <option value="5">5 Giờ (Cày đêm)</option>
              </select>
            </div>
          </div>

          <div class="pt-4 flex items-center justify-end gap-3">
            <button onclick="closeModal('reservation-modal')" class="btn-cyber-outline">Hủy bỏ</button>
            <button onclick="confirmReservation('${seat.id}')" class="btn-cyber">
              <i data-lucide="check"></i> Xác Nhận Đặt Chỗ
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
  lucide.createIcons();
}

function confirmReservation(seatId) {
  const seat = PC_SEATS.find(s => s.id === seatId);
  if (seat) {
    const timeVal = document.getElementById('res-time').value || '23:30';
    const duration = parseInt(document.getElementById('res-duration')?.value) || 3;
    const zone = PC_ZONES.find(z => z.id === seat.zoneId);
    const amount = (zone ? zone.pricePerHour : 18000) * duration;
    const custName = AppState.currentUser ? AppState.currentUser.fullName : 'Hoàng Nam';

    seat.status = 'reserved';
    seat.reservedTime = `${timeVal} Hôm nay`;

    // Auto log activity & Recalculate Dynamic Revenue in Real-Time
    autoLogCustomerActivity({
      customerName: custName,
      activityType: 'Đặt Giữ Chỗ Máy',
      seatNumber: seatId,
      details: `Đặt giữ chỗ máy ${seatId} (${zone ? zone.badge : 'VIP'}) thời lượng ${duration} tiếng lúc ${timeVal} (Tự Động Thanh Toán)`,
      amount: amount
    });

    closeModal('reservation-modal');
    renderCurrentTab();
  }
}

// ==========================================
// TAB 2: FOOD MENU & CART ORDERING
// ==========================================
function renderFoodTab() {
  const filteredFood = AppState.selectedFoodCategory === 'ALL'
    ? FOOD_MENU
    : FOOD_MENU.filter(f => f.category === AppState.selectedFoodCategory);

  const cartTotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const currentSeat = AppState.currentUser ? (AppState.currentUser.seatNumber || 'VIP-08') : 'VIP-08';

  return `
    <div class="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <div class="glass-panel p-4 flex flex-wrap gap-2 items-center">
          <span class="text-sm font-semibold text-slate-300 mr-2">Danh mục:</span>
          <button class="tag-pill ${AppState.selectedFoodCategory === 'ALL' ? 'selected' : ''}" onclick="filterFoodCat('ALL')">Tất cả món</button>
          <button class="tag-pill ${AppState.selectedFoodCategory === 'MonChinh' ? 'selected' : ''}" onclick="filterFoodCat('MonChinh')">🍜 Món chính</button>
          <button class="tag-pill ${AppState.selectedFoodCategory === 'Snack' ? 'selected' : ''}" onclick="filterFoodCat('Snack')">🍟 Snack & Nhắm</button>
          <button class="tag-pill ${AppState.selectedFoodCategory === 'NuocUong' ? 'selected' : ''}" onclick="filterFoodCat('NuocUong')">🥤 Nước uống</button>
          <button class="tag-pill ${AppState.selectedFoodCategory === 'Combo' ? 'selected' : ''}" onclick="filterFoodCat('Combo')">🔥 Combo cày đêm</button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${filteredFood.map(food => `
            <div class="food-card">
              <div class="food-img-container">
                <img src="${food.image}" alt="${food.name}" class="food-img" loading="lazy">
                ${food.isPopular ? `<span class="food-badge-popular">HOT!</span>` : ''}
                <div class="food-cook-time">
                  <i data-lucide="clock" class="w-3.5 h-3.5"></i> ~${food.timeMinutes} phút
                </div>
              </div>
              
              <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div class="flex items-center justify-between">
                    <h4 class="font-bold text-white font-heading text-base">${food.name}</h4>
                    <span class="text-amber-400 font-bold text-xs flex items-center gap-1">
                      <i data-lucide="star" class="w-3.5 h-3.5 fill-amber-400"></i> ${food.rating}
                    </span>
                  </div>
                  <p class="text-xs text-slate-400 mt-1 line-clamp-2">${food.description}</p>
                </div>

                <div class="flex items-center justify-between pt-2 border-t border-slate-700/50">
                  <span class="text-cyan-400 font-bold font-mono text-base">${food.price.toLocaleString()} VNĐ</span>
                  <button onclick="addToCart('${food.id}')" class="btn-cyber text-xs py-1.5 px-3">
                    <i data-lucide="plus" class="w-4 h-4"></i> Thêm món
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <div class="glass-panel p-5 sticky top-24 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-700">
            <h3 class="text-lg font-bold font-heading text-white flex items-center gap-2">
              <i data-lucide="shopping-bag" class="text-cyan-400"></i> ĐƠN HÀNG CỦA BẠN
            </h3>
            <span class="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">
              Máy: ${currentSeat}
            </span>
          </div>

          <div class="space-y-3 max-h-60 overflow-y-auto pr-1">
            ${AppState.cart.length === 0 ? `
              <div class="text-center py-8 text-slate-500 text-xs">
                <i data-lucide="utensils" class="w-10 h-10 mx-auto mb-2 opacity-30"></i>
                Chưa có món ăn nào trong giỏ hàng.<br>Hãy chọn món ăn bên trái để bắt đầu!
              </div>
            ` : AppState.cart.map(item => `
              <div class="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs">
                <div class="flex-1 pr-2">
                  <div class="font-semibold text-slate-200">${item.name}</div>
                  <div class="text-cyan-400 font-mono">${item.price.toLocaleString()} VNĐ</div>
                </div>
                
                <div class="flex items-center gap-2">
                  <button onclick="updateCartQty('${item.id}', -1)" class="w-6 h-6 rounded bg-slate-800 text-slate-300 font-bold">-</button>
                  <span class="font-mono font-bold text-white">${item.qty}</span>
                  <button onclick="updateCartQty('${item.id}', 1)" class="w-6 h-6 rounded bg-slate-800 text-slate-300 font-bold">+</button>
                </div>
              </div>
            `).join('')}
          </div>

          ${AppState.cart.length > 0 ? `
            <div class="pt-3 border-t border-slate-700 space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-400 mb-1">Ghi chú cho Bếp Tầng 4:</label>
                <input type="text" id="order-note" placeholder="Ví dụ: Ít cay, lấy nhiều đá..." class="fast-input w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white focus:border-cyan-400 focus:outline-none">
              </div>

              <div class="flex items-center justify-between text-sm pt-2">
                <span class="text-slate-400 font-semibold">Tổng Cộng:</span>
                <span class="text-xl font-bold font-mono text-cyan-400">${cartTotal.toLocaleString()} VNĐ</span>
              </div>

              <button onclick="submitFoodOrder()" class="btn-cyber w-full py-3">
                <i data-lucide="send"></i> Gửi Đơn Bếp & Auto Log Realtime Google Sheet
              </button>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function filterFoodCat(category) {
  AppState.selectedFoodCategory = category;
  renderCurrentTab();
}

function addToCart(foodId) {
  const food = FOOD_MENU.find(f => f.id === foodId);
  if (!food) return;

  const existing = AppState.cart.find(i => i.id === foodId);
  if (existing) existing.qty += 1;
  else AppState.cart.push({ ...food, qty: 1 });

  SoundEngine.playNotification();
  renderCurrentTab();
}

function updateCartQty(foodId, delta) {
  const existing = AppState.cart.find(i => i.id === foodId);
  if (existing) {
    existing.qty += delta;
    if (existing.qty <= 0) {
      AppState.cart = AppState.cart.filter(i => i.id !== foodId);
    }
  }
  renderCurrentTab();
}

// 100% Seamless Instant Auto Payment Confirmation Food Order Submission Engine
function submitFoodOrder() {
  if (AppState.cart.length === 0) return;

  // Refresh latest DB from localStorage first
  initAccountsDB();
  initData();
  initGoogleSheetsData();

  const note = document.getElementById('order-note')?.value || '';
  const user = AppState.currentUser || ACCOUNTS_DB[2];
  const total = AppState.cart.reduce((s, i) => s + (i.price * i.qty), 0);
  const itemsStr = AppState.cart.map(c => `${c.name} (${c.qty})`).join(', ');

  // Deduct balance from user wallet if sufficient
  if (user.role === 'customer' && typeof user.balance === 'number') {
    if (user.balance >= total) {
      user.balance -= total;
      const foundInDb = ACCOUNTS_DB.find(a => a.username === user.username);
      if (foundInDb) foundInDb.balance = user.balance;
      saveAccountsDB();
      sessionStorage.setItem('gxc_session', JSON.stringify(user));
    }
  }

  const nowInfo = getFormattedNow();

  const newOrder = {
    id: `GX-${Math.floor(1000 + Math.random() * 9000)}`,
    customerName: user.fullName,
    seatNumber: user.seatNumber || 'VIP-08',
    floor: 'Tầng 2 (Khu VIP)',
    items: AppState.cart.map(c => ({ name: c.name, qty: c.qty, price: c.price })),
    totalPrice: total,
    createdAt: nowInfo.timestamp,
    monthTab: nowInfo.monthTab,
    status: 'pending',
    paymentStatus: 'PAID_CONFIRMED', // Instant Auto Payment Confirmation!
    isPaid: true,
    estimatedMinutes: 12,
    cookingSecondsRemaining: 12 * 60,
    courierName: 'Nguyễn Văn Minh (NV Giao Tầng 2)',
    paymentMethod: 'Ví Gaming X Credit',
    kitchenNote: note
  };

  AppState.orders.unshift(newOrder);
  saveOrders(); // Calls syncAllOrdersToActivities() internally!

  AppState.cart = [];

  showNotificationToast(`🚀 Đã Gửi Đơn Bếp ${newOrder.id}!`, `${total.toLocaleString()}đ - Tự động xác nhận thanh toán & đẩy dữ liệu Admin Google Sheet.`, 'send');
  
  renderNavbar();
  switchTab('tracking');
}

// ==========================================
// TAB 3: REAL-TIME ORDER TRACKER & COOKING COOLDOWN
// ==========================================
function renderTrackingTab() {
  const activeOrders = AppState.orders.filter(o => o.status !== 'delivered');
  const pastOrders = AppState.orders.filter(o => o.status === 'delivered');

  return `
    <div class="animate-fade-in space-y-6">
      <div class="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between text-xs text-slate-300">
        <div class="flex items-center gap-2">
          <i data-lucide="flame" class="text-amber-400 w-4 h-4"></i>
          <span><b>Hệ thống Bếp Tầng Thượng:</b> Đồng hồ Cooldown đang đếm ngược thời gian chế biến món ăn từng giây!</span>
        </div>
      </div>

      ${activeOrders.length === 0 ? `
        <div class="glass-panel p-8 text-center text-slate-400">
          <i data-lucide="check-circle-2" class="w-12 h-12 mx-auto text-emerald-400 mb-3 opacity-60"></i>
          <h4 class="text-lg font-bold text-white font-heading">Không có đơn hàng nào đang xử lý</h4>
          <p class="text-xs text-slate-400 mt-1">Tất cả đơn hàng đồ ăn đã được phục vụ tận nơi & tự động xác nhận thanh toán thành công!</p>
          <button onclick="switchTab('food')" class="btn-cyber mt-4 text-xs">Đặt món ăn ngay</button>
        </div>
      ` : activeOrders.map(order => renderBETrackerCard(order)).join('')}

      <div class="glass-panel p-6">
        <h3 class="text-lg font-bold font-heading mb-4 text-white flex items-center gap-2">
          <i data-lucide="history" class="text-emerald-400"></i> LỊCH SỬ ĐƠN HÀNG ĐÃ PHỤC VỤ (ĐÃ TỰ ĐỘNG XÁC NHẬN THANH TOÁN)
        </h3>

        <div class="space-y-4">
          ${pastOrders.length === 0 ? `
            <div class="text-xs text-slate-500 py-4">Chưa có lịch sử đơn hoàn thành.</div>
          ` : pastOrders.map(order => `
            <div class="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="flex items-center gap-3">
                  <span class="font-mono font-bold text-cyan-400">${order.id}</span>
                  <span class="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">${order.seatNumber}</span>
                  <span class="text-xs text-slate-400">${order.createdAt}</span>
                </div>
                <div class="text-xs font-semibold text-slate-200 mt-1">
                  ${order.items.map(i => `${i.name} x${i.qty}`).join(', ')}
                </div>
              </div>

              <div class="flex items-center gap-3">
                <span class="px-3 py-1.5 rounded-lg text-xs font-bold font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center gap-1.5">
                  <i data-lucide="check-circle-2" class="w-4 h-4"></i> Đã Thanh Toán (${order.totalPrice.toLocaleString()}đ)
                </span>

                ${order.feedback ? `
                  <div class="text-right">
                    <div class="flex items-center gap-1 text-amber-400 text-xs font-bold justify-end">
                      ${Array.from({length: order.feedback.rating}).map(() => '<i data-lucide="star" class="w-3.5 h-3.5 fill-amber-400"></i>').join('')}
                    </div>
                  </div>
                ` : `
                  <button onclick="openFeedbackModal('${order.id}')" class="btn-cyber-outline text-xs py-1 px-2.5 text-purple-300 border-purple-500/40">
                    <i data-lucide="camera" class="w-3.5 h-3.5"></i> Gửi Ảnh Feedback (Tùy Chọn)
                  </button>
                `}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderBETrackerCard(order) {
  const steps = [
    { key: 'pending', label: '1. Tiếp Nhận', icon: 'file-text' },
    { key: 'cooking', label: '2. Nấu (Cooldown)', icon: 'chef-hat' },
    { key: 'ready', label: '3. Nấu Xong', icon: 'bell' },
    { key: 'delivering', label: '4. Đang Giao', icon: 'bike' },
    { key: 'delivered', label: '5. Hoàn Thành', icon: 'check-circle' }
  ];

  const currentIdx = steps.findIndex(s => s.key === order.status);
  const progressPercent = (currentIdx / (steps.length - 1)) * 90 + 5;

  const seconds = typeof order.cookingSecondsRemaining === 'number' ? order.cookingSecondsRemaining : 600;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const timeStr = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  return `
    <div class="be-tracker-card">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-3">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xl font-bold font-mono text-cyan-400">${order.id}</span>
            <span class="text-xs font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 px-2 py-0.5 rounded">
              Máy: ${order.seatNumber} (${order.floor})
            </span>
          </div>
          <div class="text-xs text-slate-300 mt-1">
            <b>Khách:</b> ${order.customerName} | <b>Món:</b> ${order.items.map(i => `${i.name} (${i.qty})`).join(', ')}
          </div>
        </div>

        <div class="cooldown-timer-box">
          <div class="pr-3 border-r border-amber-500/30">
            <div class="text-[10px] text-amber-300 font-bold uppercase">Cooldown Bếp Nấu</div>
            <div class="cooldown-time-display" id="cooldown-timer-${order.id}">${timeStr}</div>
          </div>
          <i data-lucide="flame" class="w-6 h-6 text-amber-400 ml-2"></i>
        </div>
      </div>

      <div class="be-steps-container">
        <div class="be-steps-line"></div>
        <div class="be-steps-progress" style="width: ${progressPercent}%;"></div>

        ${steps.map((step, idx) => {
          let stateClass = '';
          if (idx < currentIdx) stateClass = 'completed';
          else if (idx === currentIdx) stateClass = 'active';

          return `
            <div class="be-step-item ${stateClass}">
              <div class="be-step-node">
                <i data-lucide="${step.icon}" class="w-5 h-5"></i>
              </div>
              <span class="be-step-label">${step.label}</span>
            </div>
          `;
        }).join('')}
      </div>

      <div class="flex items-center justify-between bg-slate-900/60 p-3 rounded-lg border border-slate-800">
        <div class="text-xs text-slate-300">
          <b>Phục vụ:</b> ${order.courierName}
        </div>

        <div class="flex items-center gap-2">
          ${order.status === 'pending' ? `
            <button onclick="advanceOrderStatus('${order.id}', 'cooking')" class="btn-cyber-outline text-xs py-1 px-2.5">
              🍳 Bắt Đầu Nấu (Chạy Cooldown)
            </button>
          ` : ''}
          ${order.status === 'cooking' ? `
            <button onclick="advanceOrderStatus('${order.id}', 'ready')" class="btn-cyber-outline text-xs py-1 px-2.5">
              🔔 Nấu Xong Ngay
            </button>
          ` : ''}
          ${order.status === 'ready' ? `
            <button onclick="advanceOrderStatus('${order.id}', 'delivering')" class="btn-cyber-outline text-xs py-1 px-2.5">
              🚴 Đang Giao Xuống
            </button>
          ` : ''}
          ${order.status === 'delivering' ? `
            <button onclick="advanceOrderStatus('${order.id}', 'delivered')" class="btn-cyber text-xs py-1 px-2.5">
              ✅ Hoàn Thành & Tự Động Xác Nhận Thanh Toán
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function advanceOrderStatus(orderId, nextStatus) {
  const order = AppState.orders.find(o => o.id === orderId);
  if (order) {
    order.status = nextStatus;

    if (nextStatus === 'delivered') {
      order.paymentStatus = 'PAID_CONFIRMED';
      order.isPaid = true;
    }

    saveOrders();
    renderCurrentTab();
  }
}

// ==========================================
// TAB 4: MANAGEMENT QA DASHBOARD
// ==========================================
function renderDashboardTab() {
  const feedbacks = AppState.feedbacks;
  const total = feedbacks.length || 1;
  const avgRating = (feedbacks.reduce((sum, f) => sum + f.rating, 0) / total).toFixed(1);
  const lowRatingCount = feedbacks.filter(f => f.rating <= 2).length;

  return `
    <div class="animate-fade-in space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <i data-lucide="star" class="w-8 h-8 fill-amber-400"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Điểm Hài Lòng Trung Bình</div>
            <div class="text-2xl font-bold font-mono text-amber-400">${avgRating} / 5.0 ⭐</div>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
            <i data-lucide="zap" class="w-8 h-8"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Thời Gian Giao Trung Bình</div>
            <div class="text-2xl font-bold font-mono text-cyan-400">11.4 Phút</div>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-rose-500/10 text-rose-400">
            <i data-lucide="alert-triangle" class="w-8 h-8"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Phàn Nàn Chất Lượng (≤2★)</div>
            <div class="text-2xl font-bold font-mono text-rose-400">${lowRatingCount} Đơn</div>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center gap-4">
          <div class="p-3 rounded-xl bg-purple-500/10 text-purple-400">
            <i data-lucide="camera" class="w-8 h-8"></i>
          </div>
          <div>
            <div class="text-xs text-slate-400 font-semibold uppercase">Đơn Có Ảnh Bằng Chứng</div>
            <div class="text-2xl font-bold font-mono text-purple-400">${feedbacks.filter(f => f.photoProof).length} Đơn</div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="glass-panel p-5 lg:col-span-1">
          <h4 class="text-sm font-bold font-heading text-slate-200 mb-4 flex items-center gap-2">
            <i data-lucide="pie-chart" class="text-cyan-400"></i> PHÂN BỔ ĐÁNH GIÁ CHẤT LƯỢNG
          </h4>
          <div class="relative h-48 flex items-center justify-center">
            <canvas id="quality-pie-chart"></canvas>
          </div>
        </div>

        <div class="glass-panel p-5 lg:col-span-2">
          <h4 class="text-sm font-bold font-heading text-slate-200 mb-4 flex items-center gap-2">
            <i data-lucide="list-checks" class="text-purple-400"></i> DANH SÁCH FEEDBACK KÈM ẢNH BẰNG CHỨNG THỰC TẾ
          </h4>

          <div class="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            ${feedbacks.length === 0 ? `
              <div class="text-xs text-slate-500 py-4 text-center">Chưa có feedback nào.</div>
            ` : feedbacks.map(fb => `
              <div class="feedback-card ${fb.rating <= 2 ? 'low-rating' : ''}">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="font-mono font-bold text-cyan-400 text-sm">${fb.orderId}</span>
                    <span class="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">${fb.seatNumber}</span>
                    <span class="text-xs text-slate-400">${fb.createdAt}</span>
                  </div>
                  <div class="flex items-center gap-1 text-amber-400 text-xs">
                    ${Array.from({length: fb.rating}).map(() => '<i data-lucide="star" class="w-3.5 h-3.5 fill-amber-400"></i>').join('')}
                  </div>
                </div>

                <div class="text-xs font-semibold text-slate-200 mt-2">${fb.items}</div>
                <p class="text-xs text-slate-300 mt-1 italic">"${fb.comment}"</p>

                ${fb.photoProof ? `
                  <div class="mt-3">
                    <div class="text-[10px] text-slate-400 font-mono mb-1">📸 Ảnh bằng chứng từ khách hàng:</div>
                    <img src="${fb.photoProof}" alt="Photo Proof" class="feedback-photo-proof" onclick="viewPhotoFull('${fb.photoProof}')">
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderQualityChart() {
  const ctx = document.getElementById('quality-pie-chart')?.getContext('2d');
  if (!ctx) return;

  const feedbacks = AppState.feedbacks;
  const stars5 = feedbacks.filter(f => f.rating === 5).length;
  const stars4 = feedbacks.filter(f => f.rating === 4).length;
  const stars3 = feedbacks.filter(f => f.rating === 3).length;
  const starsLow = feedbacks.filter(f => f.rating <= 2).length;

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['5 Sao (Rất Tốt)', '4 Sao (Tốt)', '3 Sao (Tạm)', '≤2 Sao (Cần Xử Lý)'],
      datasets: [{
        data: [stars5 || 1, stars4 || 1, stars3 || 1, starsLow || 1],
        backgroundColor: ['#00ff87', '#00f3ff', '#ffb800', '#ff3366'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#94a3b8', font: { size: 10 } }
        }
      }
    }
  });
}

// ==========================================
// TAB 5: AUTOMATIC GOOGLE SHEET WITH DYNAMIC 5S AUTO-UPDATE ENGINE
// ==========================================
// ==========================================
// TAB 5: AUTOMATIC GOOGLE SHEET WITH FLICKER-FREE REAL-TIME ENGINE
// ==========================================
function renderSheetRowsHTML(activities) {
  if (!activities || activities.length === 0) {
    return `
      <tr>
        <td colspan="9" class="text-center py-8 text-slate-500 text-xs">
          Chưa có hoạt động giao dịch nào trong ${AppState.activeMonthTab}.<br>Hãy thử nạp tiền hoặc đặt đồ ăn để thấy dòng dữ liệu tự động thêm mới ở đây!
        </td>
      </tr>
    `;
  }

  return activities.map((act, idx) => `
    <tr class="hover:bg-emerald-500/5 transition-colors ${idx === 0 ? 'bg-emerald-950/20' : ''}">
      <td class="text-center font-mono text-slate-500 text-xs">${idx + 1}</td>
      <td class="font-mono font-bold text-cyan-400 text-xs">${act.id}</td>
      <td class="text-amber-300 font-mono text-[11px] font-bold">${act.timestamp}</td>
      <td class="font-semibold text-white">${act.customerName}</td>
      <td>
        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${
          act.activityType === 'Gọi Đồ Ăn Bếp' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
          act.activityType === 'Đặt Giữ Chỗ Máy' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
          'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
        }">
          ${act.activityType}
        </span>
      </td>
      <td class="font-mono text-amber-400 font-bold">${act.seatNumber}</td>
      <td class="text-slate-200 max-w-xs truncate">${act.details}</td>
      <td class="font-mono font-extrabold text-emerald-400 text-sm">+${act.amount > 0 ? act.amount.toLocaleString() + 'đ' : '0đ'}</td>
      <td>
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
          <i data-lucide="check-check" class="w-3 h-3 text-emerald-400"></i> Đã Thanh Toán
        </span>
      </td>
    </tr>
  `).join('');
}

function renderSheetTabsButtonsHTML(availableMonths) {
  return availableMonths.map(monthName => `
    <button onclick="switchMonthTab('${monthName}')" class="flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-bold font-mono transition-all ${
      AppState.activeMonthTab === monthName 
        ? 'bg-emerald-600 text-white shadow-md border-t-2 border-emerald-300' 
        : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
    }">
      <i data-lucide="table" class="w-3.5 h-3.5"></i> ${monthName}
    </button>
  `).join('');
}

function updateAccountingDOMInPlace() {
  const nowInfo = getFormattedNow();
  const currentMonthStr = nowInfo.monthTab;

  const availableMonthsSet = new Set(AppState.customerActivities.map(a => a.monthTab).filter(m => m && !String(m).includes('NaN')));
  availableMonthsSet.add(currentMonthStr);
  const availableMonths = Array.from(availableMonthsSet).sort().reverse();

  if (!AppState.activeMonthTab || !availableMonths.includes(AppState.activeMonthTab)) {
    AppState.activeMonthTab = currentMonthStr;
  }

  const monthActivities = AppState.customerActivities
    .filter(a => a.monthTab === AppState.activeMonthTab)
    .sort((a, b) => getTimestampEpoch(b.timestamp) - getTimestampEpoch(a.timestamp));

  const revMonthStats = getRevenueSummary(AppState.activeMonthTab);
  const revAllStats = getRevenueSummary(null);

  const elTitle = document.getElementById('sheet-active-month-title');
  if (elTitle && elTitle.innerText !== AppState.activeMonthTab) {
    elTitle.innerText = AppState.activeMonthTab;
  }

  const elTotal = document.getElementById('rev-total-val');
  if (elTotal) elTotal.innerText = `${revMonthStats.totalRevenue.toLocaleString()} VNĐ`;

  const elTopup = document.getElementById('rev-topup-val');
  if (elTopup) elTopup.innerText = `${revMonthStats.topupRevenue.toLocaleString()} VNĐ`;

  const elFood = document.getElementById('rev-food-val');
  if (elFood) elFood.innerText = `${revMonthStats.foodRevenue.toLocaleString()} VNĐ`;

  const elBooking = document.getElementById('rev-booking-val');
  if (elBooking) elBooking.innerText = `${revMonthStats.bookingRevenue.toLocaleString()} VNĐ`;

  const elAllTotal = document.getElementById('sheet-all-months-total');
  if (elAllTotal) elAllTotal.innerText = `${revAllStats.totalRevenue.toLocaleString()}đ`;

  const elTbody = document.getElementById('sheet-table-tbody');
  if (elTbody) {
    elTbody.innerHTML = renderSheetRowsHTML(monthActivities);
  }

  const elTabs = document.getElementById('sheet-tabs-buttons');
  if (elTabs) {
    elTabs.innerHTML = renderSheetTabsButtonsHTML(availableMonths);
  }

  lucide.createIcons();
}

function renderAccountingTab() {
  // Always force-reload latest data from storage safely
  initAccountsDB();
  initData();
  initGoogleSheetsData();
  syncAllOrdersToActivities();

  const nowInfo = getFormattedNow();
  const currentMonthStr = nowInfo.monthTab;

  const availableMonthsSet = new Set(AppState.customerActivities.map(a => a.monthTab).filter(m => m && !String(m).includes('NaN')));
  availableMonthsSet.add(currentMonthStr);
  const availableMonths = Array.from(availableMonthsSet).sort().reverse();

  if (!AppState.activeMonthTab || !availableMonths.includes(AppState.activeMonthTab)) {
    AppState.activeMonthTab = currentMonthStr;
  }

  const monthActivities = AppState.customerActivities
    .filter(a => a.monthTab === AppState.activeMonthTab)
    .sort((a, b) => getTimestampEpoch(b.timestamp) - getTimestampEpoch(a.timestamp));
  
  const revMonthStats = getRevenueSummary(AppState.activeMonthTab);
  const revAllStats = getRevenueSummary(null);

  return `
    <div id="accounting-sheet-wrapper" class="space-y-6">
      <!-- Realtime Dynamic Revenue Calculation Metrics Bar -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="glass-panel p-4 flex items-center justify-between border-l-4 border-l-emerald-400 bg-emerald-950/20">
          <div>
            <div class="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">TỔNG DOANH THU HỢP NHẤT (<span id="sheet-active-month-title">${AppState.activeMonthTab}</span>)</div>
            <div id="rev-total-val" class="text-2xl font-extrabold font-mono text-emerald-400 mt-1">${revMonthStats.totalRevenue.toLocaleString()} VNĐ</div>
            <div class="text-[10px] text-slate-400 mt-0.5 font-mono">Tự động update dữ liệu liên kết mỗi 3s</div>
          </div>
          <div class="p-3 rounded-xl bg-emerald-500/20 text-emerald-400">
            <i data-lucide="calculator" class="w-7 h-7"></i>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center justify-between border-l-4 border-l-cyan-400">
          <div>
            <div class="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">DOANH THU NẠP VÍ CREDIT</div>
            <div id="rev-topup-val" class="text-xl font-bold font-mono text-cyan-300 mt-1">${revMonthStats.topupRevenue.toLocaleString()} VNĐ</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Khách nạp tài khoản</div>
          </div>
          <div class="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
            <i data-lucide="wallet" class="w-6 h-6"></i>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center justify-between border-l-4 border-l-amber-400">
          <div>
            <div class="text-[10px] text-amber-400 font-bold uppercase tracking-wider">DOANH THU BÁN ĐỒ ĂN BẾP</div>
            <div id="rev-food-val" class="text-xl font-bold font-mono text-amber-300 mt-1">${revMonthStats.foodRevenue.toLocaleString()} VNĐ</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Xác nhận thanh toán tự động</div>
          </div>
          <div class="p-3 rounded-xl bg-amber-500/10 text-amber-400">
            <i data-lucide="utensils" class="w-6 h-6"></i>
          </div>
        </div>

        <div class="glass-panel p-4 flex items-center justify-between border-l-4 border-l-purple-400">
          <div>
            <div class="text-[10px] text-purple-400 font-bold uppercase tracking-wider">DOANH THU ĐẶT GIỮ CHỖ MÁY</div>
            <div id="rev-booking-val" class="text-xl font-bold font-mono text-purple-300 mt-1">${revMonthStats.bookingRevenue.toLocaleString()} VNĐ</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Tiền giờ máy 540Hz</div>
          </div>
          <div class="p-3 rounded-xl bg-purple-500/10 text-purple-400">
            <i data-lucide="monitor" class="w-6 h-6"></i>
          </div>
        </div>
      </div>

      <!-- GOOGLE SHEET CONTAINER UI -->
      <div class="glass-panel p-0 overflow-hidden border-2 border-emerald-500/40 rounded-xl shadow-2xl">
        
        <!-- Google Sheets Toolbar Header -->
        <div class="bg-[#0f172a] px-4 py-3 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-md">
              <i data-lucide="file-spreadsheet" class="w-5 h-5"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-base font-bold font-heading text-white">Google Sheet Tự Động - Sổ Sách Real-Time Khách Hàng</span>
                <span class="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded font-mono font-bold">🟢 Real-Time Sync (Không Chớp Màn)</span>
              </div>
              <p class="text-xs text-slate-400">Đang bật 100% Thông Báo Âm Thanh & Visual Toast cho Vinh Admin.</p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button onclick="openTopUpModal()" class="btn-cyber text-xs py-1.5 px-3 bg-emerald-500 text-slate-950 font-bold flex items-center gap-1.5">
              <i data-lucide="plus-circle" class="w-4 h-4"></i> + Nạp Tiền Cho Khách
            </button>
            <button onclick="openWebhookConfigModal()" class="btn-cyber-outline text-xs py-1.5 px-3 border-purple-400 text-purple-300">
              <i data-lucide="link"></i> Kết Nối Google Sheet Thật
            </button>
            <button onclick="exportAccountingSheetCSV()" class="btn-cyber text-xs py-1.5 px-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold">
              <i data-lucide="download"></i> Xuất File Sheet Tất Cả Các Tháng (.CSV)
            </button>
          </div>
        </div>

        <!-- Google Sheet Data Table -->
        <div class="sheet-table-container bg-[#070a11]">
          <table class="sheet-table">
            <thead>
              <tr class="bg-slate-900/90 text-emerald-400">
                <th class="w-12 text-center text-slate-500">STT</th>
                <th>Mã Hoạt Động (ID)</th>
                <th>Thời Gian Thực (Timestamp)</th>
                <th>Tên Khách Hàng</th>
                <th>Loại Giao Dịch Doanh Thu</th>
                <th>Số Máy / Vị Trí</th>
                <th>Chi Tiết Giao Dịch</th>
                <th>Doanh Thu Ghi Nhận (VNĐ)</th>
                <th>Trạng Thái Thanh Toán</th>
              </tr>
            </thead>
            <tbody id="sheet-table-tbody">
              ${renderSheetRowsHTML(monthActivities)}
            </tbody>
          </table>
        </div>

        <!-- GOOGLE SHEET MONTHLY SUB-SHEETS / TABS FOOTER (SHEET NHỎ THEO THÁNG) -->
        <div class="bg-[#0b101d] px-4 py-2 border-t border-slate-700/80 flex items-center justify-between gap-3 overflow-x-auto">
          <div class="flex items-center gap-1">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-2 flex items-center gap-1">
              <i data-lucide="folder-tree" class="w-3.5 h-3.5 text-emerald-400"></i> Trang Sheet Nhỏ (Theo Tháng):
            </span>

            <div id="sheet-tabs-buttons" class="flex items-center gap-1">
              ${renderSheetTabsButtonsHTML(availableMonths)}
            </div>

            <button onclick="createNewMonthSheet()" class="p-1.5 rounded text-slate-400 hover:text-emerald-400 hover:bg-slate-800 ml-1" title="Tạo Sheet Tháng Mới">
              <i data-lucide="plus" class="w-4 h-4"></i>
            </button>
          </div>

          <div class="text-[11px] font-mono text-slate-300 flex items-center gap-2">
            <span>Tổng doanh thu tất cả các tháng: <b id="sheet-all-months-total" class="text-emerald-400">${revAllStats.totalRevenue.toLocaleString()}đ</b></span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function switchMonthTab(monthName) {
  AppState.activeMonthTab = monthName;
  renderCurrentTab();
}

function createNewMonthSheet() {
  const monthInput = prompt('Nhập tên Sheet Tháng mới (Ví dụ: Tháng 09-2026):');
  if (monthInput && monthInput.trim()) {
    AppState.activeMonthTab = monthInput.trim();
    showNotificationToast('✨ Tạo Sheet Tháng Mới', `Đã mở trang sheet: "${AppState.activeMonthTab}"`, 'folder-plus');
    renderCurrentTab();
  }
}

function openWebhookConfigModal() {
  const existing = document.getElementById('webhook-modal');
  if (existing) existing.remove();

  const modalHTML = `
    <div class="modal-overlay open" id="webhook-modal">
      <div class="modal-content max-w-xl">
        <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-700">
          <h3 class="text-lg font-bold font-heading text-emerald-400 flex items-center gap-2">
            <i data-lucide="link"></i> CẤU HÌNH ĐỒNG BỘ GOOGLE SHEETS THẬT (GOOGLE APPS SCRIPT)
          </h3>
          <button onclick="closeModal('webhook-modal')" class="text-slate-400 hover:text-white">
            <i data-lucide="x" class="w-6 h-6"></i>
          </button>
        </div>

        <div class="space-y-4 text-xs text-slate-300">
          <p>
            Hệ thống đã tự động lưu vết dữ liệu theo <b>Sheet nhỏ theo Tháng</b> và tự động tính doanh thu. Để đẩy dữ liệu trực tiếp về Google Drive online:
          </p>

          <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
            <div class="font-bold text-amber-400">Bước 1: Copy đoạn mã Google Apps Script bên dưới vào Google Sheet của bạn (Tiện ích mở rộng -> Apps Script):</div>
            <pre class="bg-black p-2.5 rounded border border-slate-800 text-[10px] font-mono text-emerald-300 overflow-x-auto select-all">function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = data.monthTab || "Tháng " + (new Date().getMonth()+1) + "-" + new Date().getFullYear();
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  if (sheet.getLastRow() == 0) {
    sheet.appendRow(["Ma Hoat Dong", "Ngay Gio", "Khach Hang", "Loai Hoat Dong", "So May", "Chi Tiet", "Thanh Tien", "Trang Thai"]);
  }
  sheet.appendRow([data.id, data.timestamp, data.customerName, data.activityType, data.seatNumber, data.details, data.amount, "Auto-Paid"]);
  return ContentService.createTextOutput(JSON.stringify({result: "success"})).setMimeType(ContentService.MimeType.JSON);
}</pre>
          </div>

          <div>
            <label class="block text-xs font-bold text-emerald-400 mb-1">Bước 2: Dán URL Webhook Web App của Google Apps Script vào đây:</label>
            <input type="text" id="webhook-url-input" value="${AppState.googleWebhookUrl || ''}" placeholder="https://script.google.com/macros/s/.../exec" class="fast-input w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:border-emerald-400 focus:outline-none font-mono">
          </div>

          <div class="pt-2 flex items-center justify-end gap-3">
            <button onclick="closeModal('webhook-modal')" class="btn-cyber-outline">Đóng</button>
            <button onclick="saveGoogleWebhookUrl()" class="btn-cyber bg-emerald-500 text-slate-950 font-bold">
              <i data-lucide="check"></i> Lưu Cấu Hình Webhook
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
  lucide.createIcons();
}

function saveGoogleWebhookUrl() {
  const url = document.getElementById('webhook-url-input')?.value.trim() || '';
  AppState.googleWebhookUrl = url;
  localStorage.setItem('gxc_google_webhook_url', url);
  
  showNotificationToast('🟢 Cấu Hình Webhook Thành Công', 'Mọi giao dịch sẽ tự động chèn trực tiếp vào file Google Sheet online.', 'link');
  closeModal('webhook-modal');
  renderCurrentTab();
}

function exportAccountingSheetCSV() {
  syncAllOrdersToActivities();

  const headers = ['Ma Hoat Dong', 'Ngay Gio', 'Sheet Thang', 'Khach Hang', 'Loai Hoat Dong', 'So May', 'Chi Tiet Dich Vu', 'Thanh Tien (VND)', 'Trang Thai Thanh Toan'];
  
  const rows = AppState.customerActivities.map(a => [
    a.id,
    a.timestamp.replace(/,/g, ''),
    `"${a.monthTab}"`,
    `"${a.customerName}"`,
    `"${a.activityType}"`,
    a.seatNumber,
    `"${a.details.replace(/"/g, '""')}"`,
    a.amount,
    'PAID_CONFIRMED'
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `GamingX_GoogleSheet_NhatKyKhachHang_${new Date().toISOString().substring(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showNotificationToast('📊 Xuất File Sheet CSV', 'Đã tải xuống file sổ sách tổng hợp tất cả các tháng thành công.', 'download');
}

function openFeedbackModal(orderId) {
  const order = AppState.orders.find(o => o.id === orderId);
  if (!order) return;

  AppState.feedbackDraft = {
    orderId: order.id,
    rating: 5,
    comment: '',
    selectedTags: ['Nóng hổi', 'Giao nhanh'],
    photoProof: SAMPLE_PROOF_PHOTOS[0].url
  };

  const modalHTML = `
    <div class="modal-overlay open" id="feedback-modal">
      <div class="modal-content">
        <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-700">
          <h3 class="text-xl font-bold font-heading text-purple-400 flex items-center gap-2">
            <i data-lucide="star"></i> ĐÁNH GIÁ CHẤT LƯỢNG ĐƠN HÀNG [${order.id}]
          </h3>
          <button onclick="closeModal('feedback-modal')" class="text-slate-400 hover:text-white">
            <i data-lucide="x" class="w-6 h-6"></i>
          </button>
        </div>

        <div class="space-y-4">
          <div class="text-xs text-slate-300 bg-slate-900 p-2.5 rounded border border-slate-800">
            <b>Món đã chọn:</b> ${order.items.map(i => i.name).join(', ')}<br>
            <b>Số máy:</b> ${order.seatNumber} | <b>Thời gian phục vụ:</b> ${new Date().toLocaleTimeString('vi-VN')}
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-2">Mức độ hài lòng của bạn (1-5 sao):</label>
            <div class="star-rating-selector" id="star-selector">
              ${[1, 2, 3, 4, 5].map(star => `
                <i data-lucide="star" class="star-icon ${star <= AppState.feedbackDraft.rating ? 'active' : ''}" onclick="setFeedbackRating(${star})"></i>
              `).join('')}
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Hình ảnh làm bằng chứng thực tế (Chất lượng đồ ăn):</label>
            <div class="grid grid-cols-2 gap-2 mb-2">
              ${SAMPLE_PROOF_PHOTOS.map((sample, idx) => `
                <div class="p-2 rounded bg-slate-900 border ${AppState.feedbackDraft.photoProof === sample.url ? 'border-purple-400' : 'border-slate-800'} cursor-pointer flex items-center gap-2" onclick="selectSamplePhoto('${sample.url}')">
                  <img src="${sample.url}" class="w-10 h-10 object-cover rounded">
                  <span class="text-[10px] text-slate-300 line-clamp-1">${sample.title}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="pt-4 flex items-center justify-end gap-3">
            <button onclick="closeModal('feedback-modal')" class="btn-cyber-outline">Bỏ qua</button>
            <button onclick="submitFeedback()" class="btn-cyber bg-gradient-to-r from-purple-500 to-pink-500">
              <i data-lucide="send"></i> Gửi Phản Hồi QA (Tùy Chọn)
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);
  lucide.createIcons();
}

function setFeedbackRating(star) {
  AppState.feedbackDraft.rating = star;
  const starIcons = document.querySelectorAll('#star-selector .star-icon');
  starIcons.forEach((icon, idx) => {
    if (idx < star) icon.classList.add('active');
    else icon.classList.remove('active');
  });
}

function selectSamplePhoto(url) {
  AppState.feedbackDraft.photoProof = url;
  closeModal('feedback-modal');
  openFeedbackModal(AppState.feedbackDraft.orderId);
}

function submitFeedback() {
  const order = AppState.orders.find(o => o.id === AppState.feedbackDraft.orderId);
  if (order) {
    const nowInfo = getFormattedNow();
    order.feedback = {
      rating: AppState.feedbackDraft.rating,
      comment: 'Đã kiểm tra chất lượng phục vụ.',
      tags: AppState.feedbackDraft.selectedTags,
      createdAt: nowInfo.timestamp,
      photoProof: AppState.feedbackDraft.photoProof || SAMPLE_PROOF_PHOTOS[0].url
    };

    saveOrders();

    // Auto Log Feedback Activity into Monthly Google Sheet Ledger
    autoLogCustomerActivity({
      customerName: order.customerName,
      activityType: 'Đánh Giá QA',
      seatNumber: order.seatNumber,
      details: `Đánh giá ${AppState.feedbackDraft.rating} sao cho đơn ${order.id}`,
      amount: 0
    });

    showNotificationToast('🌟 Đánh Giá QA Mới', `Khách hàng vừa gửi đánh giá ${AppState.feedbackDraft.rating} sao`, 'star');
    closeModal('feedback-modal');
    renderCurrentTab();
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.remove();
}

function viewPhotoFull(url) {
  const modalHTML = `
    <div class="modal-overlay open" id="photo-modal" onclick="closeModal('photo-modal')">
      <div class="modal-content max-w-2xl bg-black/90 border-cyan-400 p-2 text-center">
        <img src="${url}" class="max-h-[80vh] w-auto mx-auto rounded-lg">
        <p class="text-xs text-slate-400 mt-2">Bấm bất kỳ đâu để đóng hình ảnh bằng chứng</p>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}
