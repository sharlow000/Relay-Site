const DEFAULT_USER = {
  name: 'Susie',
  email: 'susie@123lane.com'
};

const DEFAULT_HOUSEHOLDS = [
  { id: 'lane-123', name: '123 Lane', code: 'LANE-123', members: ['Susie', 'Maya', 'Sam'] }
];

function loadHouseholds() {
  try {
    const saved = JSON.parse(localStorage.getItem('relay_households_v1'));
    return Array.isArray(saved) && saved.length > 0 ? saved : [...DEFAULT_HOUSEHOLDS];
  } catch {
    return [...DEFAULT_HOUSEHOLDS];
  }
}

function saveHouseholds(list) {
  localStorage.setItem('relay_households_v1', JSON.stringify(list));
}

function getActiveHousehold() {
  const all = loadHouseholds();
  const activeId = localStorage.getItem('relay_active_house_v1') || all[0].id;
  return all.find((h) => h.id === activeId) || all[0];
}

const ROOMMATES = [...getActiveHousehold().members];

const STORAGE_KEYS = {
  loggedIn: 'relayLoggedIn',
  userName: 'relayUserName',
  userEmail: 'relayUserEmail',
  staples: 'relay_staples_v1',
  requests: 'relay_requests',
  activity: 'relayActivityLog_v1'
};

const ICON_RULES = [
  { file: 'toilet-paper.png', keywords: ['toilet', 'tissue', 'paper towel', 'napkin', 'kleenex'] },
  { file: 'trash-bag.png',    keywords: ['trash', 'garbage', 'bag', 'liner'] },
  { file: 'laundry.png',      keywords: ['laundry', 'detergent', 'pod', 'dryer', 'bleach', 'fabric'] },
  { file: 'toothpaste.png',   keywords: ['toothpaste', 'tooth', 'floss', 'mouthwash', 'brush'] },
  { file: 'dish.png',         keywords: ['dish', 'soap', 'sponge', 'clean', 'wipe', 'spray'] },
  { file: 'bottle.png',       keywords: ['oil', 'olive', 'vinegar', 'sauce', 'shampoo', 'lotion', 'bottle'] },
  { file: 'frying-pan.png',   keywords: ['pan', 'cook', 'food', 'grocer', 'pantry', 'snack', 'butter', 'salt'] },
  { file: 'appliances.png',   keywords: ['appliance', 'filter', 'battery', 'batteries', 'lightbulb', 'bulb', 'vacuum'] }
];

function getIconPath(title) {
  const name = title.toLowerCase();
  const match = ICON_RULES.find((rule) =>
    rule.keywords.some((word) => name.includes(word))
  );
  return `images/${match ? match.file : 'appliances.png'}`;
}

const DEFAULT_STAPLES = [
  { id: 101, name: 'Toilet paper', detail: '12-roll pack', status: 'Out!', assignee: 'Maya', onIt: false },
  { id: 102, name: 'Trash Bags', detail: 'Large Size', status: 'Running low', assignee: 'Sam', onIt: false },
  { id: 103, name: 'Dish Soap', detail: '16oz Bottle', status: 'Stocked', assignee: 'Susie', onIt: false }
];

const DEFAULT_PURCHASES = [
  { id: 1, item: 'Toilet paper', buyer: 'Sam', price: 16.49, date: '2026-12-06' },
  { id: 2, item: 'Dish Soap', buyer: 'Maya', price: 4.99, date: '2026-12-03' },
  { id: 3, item: 'Paper towels', buyer: 'Susie', price: 13.50, date: '2026-11-29' },
  { id: 4, item: 'Toilet paper', buyer: 'Maya', price: 15.99, date: '2026-11-21' },
  { id: 5, item: 'Trash Bags', buyer: 'Susie', price: null, date: '2026-11-18' },
  { id: 6, item: 'Dish Soap', buyer: 'Susie', price: 4.79, date: '2026-11-12' },
  { id: 7, item: 'Toilet paper', buyer: 'Susie', price: 16.49, date: '2026-11-04' }
];

function loadStaples() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.staples));
    return Array.isArray(saved) && saved.length > 0 ? saved : [...DEFAULT_STAPLES];
  } catch {
    return [...DEFAULT_STAPLES];
  }
}

function saveStaples(list) {
  localStorage.setItem(STORAGE_KEYS.staples, JSON.stringify(list));
}

function loadPurchases() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.activity));
    return Array.isArray(saved) && saved.length > 0 ? saved : [...DEFAULT_PURCHASES];
  } catch {
    return [...DEFAULT_PURCHASES];
  }
}

function savePurchases(list) {
  localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(list));
}

function getNextRoommate(currentName) {
  const idx = ROOMMATES.findIndex((r) => r.toLowerCase() === currentName.toLowerCase());
  return idx === -1 ? ROOMMATES[0] : ROOMMATES[(idx + 1) % ROOMMATES.length];
}

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

window.resetRelayDemo = function () {
  localStorage.removeItem(STORAGE_KEYS.staples);
  localStorage.removeItem(STORAGE_KEYS.requests);
  localStorage.removeItem(STORAGE_KEYS.activity);
  localStorage.removeItem('relay_households_v1');
  localStorage.removeItem('relay_active_house_v1');
  window.location.reload();
};

if (!localStorage.getItem(STORAGE_KEYS.userName)) {
  localStorage.setItem(STORAGE_KEYS.userName, DEFAULT_USER.name);
  localStorage.setItem(STORAGE_KEYS.userEmail, DEFAULT_USER.email);
}

document.querySelectorAll('.close-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.closest('dialog')?.close();
  });
});

function syncNavbarIdentity() {
  const userName = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;
  const house = getActiveHousehold();

  const navAvatar = document.querySelector('.profile-pic');
  if (navAvatar) {
    navAvatar.textContent = userName.charAt(0).toUpperCase();
    navAvatar.title = userName;
  }

  const triggerLabel = document.querySelector('.household-trigger span');
  if (triggerLabel) {
    triggerLabel.textContent = house.name;
  }

  const dropdown = document.querySelector('.household-dropdown');
  if (dropdown) {
    const allHouses = loadHouseholds();
    const houseLinks = allHouses.map((h) => `
      <a href="#" class="dropdown-item ${h.id === house.id ? 'active' : ''}" data-switch-house="${h.id}" role="menuitem">
        <span>${h.name}</span>
        ${h.id === house.id ? '<span class="checkmark" aria-hidden="true">✓</span>' : ''}
      </a>
    `).join('');

    dropdown.innerHTML = `
      ${houseLinks}
      <hr class="dropdown-divider">
      <a href="profile.html#edit-house" class="dropdown-item" role="menuitem">Edit household</a>
      <a href="profile.html#join-house" class="dropdown-item" role="menuitem">+ Add or join household</a>
      <hr class="dropdown-divider">
      <a href="login.html" class="dropdown-item sign-out" role="menuitem">Sign out</a>
    `;
  }
}

syncNavbarIdentity();

const urlParams = new URLSearchParams(window.location.search);

if (urlParams.get('demo') === 'true') {
  localStorage.setItem(STORAGE_KEYS.loggedIn, 'true');
  if (!localStorage.getItem(STORAGE_KEYS.userName)) {
    localStorage.setItem(STORAGE_KEYS.userName, DEFAULT_USER.name);
    localStorage.setItem(STORAGE_KEYS.userEmail, DEFAULT_USER.email);
  }
  window.history.replaceState({}, '', window.location.pathname);
}

const isLoggedIn = localStorage.getItem(STORAGE_KEYS.loggedIn) === 'true';
const currentPage = window.location.pathname.split('/').pop();
const protectedPages = ['dashboard.html', 'request.html', 'activity.html', 'profile.html'];

if (currentPage === 'login.html' && isLoggedIn) {
  window.location.href = 'dashboard.html';
}

if (protectedPages.includes(currentPage) && !isLoggedIn) {
  window.location.href = 'login.html';
}

const loginView = document.getElementById('login-view');
const registerView = document.getElementById('register-view');
const showRegister = document.getElementById('show-register');
const showLogin = document.getElementById('show-login');

if (showRegister && loginView && registerView) {
  showRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginView.style.display = 'none';
    registerView.style.display = 'block';
  });
}

if (showLogin && loginView && registerView) {
  showLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerView.style.display = 'none';
    loginView.style.display = 'block';
  });
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginForm.querySelector('input[type="email"]')?.value.trim();
    localStorage.setItem(STORAGE_KEYS.loggedIn, 'true');
    localStorage.setItem(STORAGE_KEYS.userName, DEFAULT_USER.name);
    localStorage.setItem(STORAGE_KEYS.userEmail, email || DEFAULT_USER.email);
    window.location.href = 'dashboard.html';
  });
}

const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const firstName = registerForm.querySelector('input[type="text"]')?.value.trim();
    const email = registerForm.querySelector('input[type="email"]')?.value.trim();
    localStorage.setItem(STORAGE_KEYS.loggedIn, 'true');
    localStorage.setItem(STORAGE_KEYS.userName, firstName || DEFAULT_USER.name);
    localStorage.setItem(STORAGE_KEYS.userEmail, email || DEFAULT_USER.email);
    window.location.href = 'dashboard.html';
  });
}

document.querySelector('.household-dropdown')?.addEventListener('click', (e) => {
  const switchTrigger = e.target.closest('[data-switch-house]');
  if (switchTrigger) {
    e.preventDefault();
    localStorage.setItem('relay_active_house_v1', switchTrigger.dataset.switchHouse);
    window.location.reload();
    return;
  }

  if (e.target.closest('.sign-out')) {
    e.preventDefault();
    localStorage.removeItem(STORAGE_KEYS.loggedIn);
    window.location.href = 'login.html';
  }
});

document.querySelectorAll('#logout-btn, .sign-out, .sign-out-link').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem(STORAGE_KEYS.loggedIn);
    window.location.href = 'login.html';
  });
});

const dashboardMain = document.querySelector('.dashboard-main');

if (dashboardMain) {
  const addStapleBtn = document.getElementById('open-staple-modal');
  const stapleModal = document.getElementById('add-staple-modal');
  const addStapleForm = document.getElementById('add-staple-form');
  const activeList = document.getElementById('active-staples-list');
  const stockedList = document.getElementById('stocked-staples-list');

  let staples = loadStaples();

  const STATUS_STATES = [
    { label: 'Running low', theme: 'theme-orange' },
    { label: 'Out!', theme: 'theme-pink' },
    { label: 'Stocked', theme: 'theme-green' }
  ];

  function getThemeForStatus(status) {
    const clean = status.replace('!', '').trim().toLowerCase();
    const found = STATUS_STATES.find((s) => s.label.replace('!', '').toLowerCase() === clean);
    return found ? found.theme : 'theme-orange';
  }

  function renderStaples() {
    if (!activeList || !stockedList) return;
    activeList.innerHTML = '';
    stockedList.innerHTML = '';

    staples.forEach((item) => {
      const isStocked = item.status === 'Stocked';
      const themeClass = getThemeForStatus(item.status);
      const activePerson = item.onIt && !isStocked
        ? (item.claimer || item.assignee)
        : item.assignee;
      const statusText = item.onIt && !isStocked
        ? `${activePerson}'s on it`
        : `${item.assignee}'s turn`;
      const btnText = isStocked
        ? 'Stocked ✓'
        : (item.onIt ? 'Mark stocked' : "I'll get it");

      const card = document.createElement('article');
      card.className = `staple-card ${themeClass}`;
      card.dataset.id = item.id;
      card.innerHTML = `
        <button type="button" class="card-delete-btn" title="Remove staple" aria-label="Remove ${item.name}">&times;</button>
        <div class="card-top">
          <button type="button" class="status-badge" title="Click to change status">${item.status}</button>
          <div class="staple-icon-box">
            <img src="${getIconPath(item.name)}" alt="${item.name}" />
          </div>
        </div>
        <div class="card-bottom">
          <h2 class="staple-title">${item.name}</h2>
          <p class="staple-meta">${item.detail || ''}</p>
          <div class="card-footer">
            <div class="assignee-row">
              <span class="avatar">${activePerson.charAt(0).toUpperCase()}</span>
              <span class="assignee-name">${statusText}</span>
            </div>
            <button type="button" class="btn btn-primary">${btnText}</button>
          </div>
        </div>
      `;

      if (isStocked) {
        stockedList.appendChild(card);
      } else {
        activeList.appendChild(card);
      }
    });
  }

  addStapleBtn?.addEventListener('click', () => stapleModal?.showModal());

  addStapleForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const itemName = document.getElementById('staple-name').value.trim();
    const itemDetail = document.getElementById('staple-detail').value.trim();
    if (!itemName) return;

    const userName = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;

    staples.push({
      id: Date.now(),
      name: itemName,
      detail: itemDetail,
      status: 'Running low',
      assignee: userName,
      onIt: false
    });

    saveStaples(staples);
    renderStaples();
    addStapleForm.reset();
    stapleModal?.close();
  });

  dashboardMain.addEventListener('click', (e) => {
    const card = e.target.closest('.staple-card');
    if (!card) return;
    const id = Number(card.dataset.id);
    const staple = staples.find((item) => item.id === id);
    if (!staple) return;

    if (e.target.closest('.card-delete-btn')) {
      staples = staples.filter((item) => item.id !== id);
      saveStaples(staples);
      renderStaples();
      return;
    }

    if (e.target.closest('.status-badge')) {
      const cleanLabel = staple.status.replace('!', '').trim().toLowerCase();
      const currentIdx = STATUS_STATES.findIndex(
        (s) => s.label.replace('!', '').toLowerCase() === cleanLabel
      );
      const next = STATUS_STATES[(currentIdx + 1) % STATUS_STATES.length];
      staple.status = next.label;

      if (next.label === 'Stocked') {
        const buyer = staple.claimer || staple.assignee;
        const purchases = loadPurchases();
        purchases.unshift({
          id: Date.now(),
          item: staple.name,
          buyer,
          price: null,
          date: getTodayISO()
        });
        savePurchases(purchases);

        staple.onIt = false;
        staple.assignee = getNextRoommate(staple.assignee);
        delete staple.claimer;
      } else {
        staple.onIt = false;
        delete staple.claimer;
      }

      saveStaples(staples);
      renderStaples();
      return;
    }

    if (e.target.closest('.staple-card .btn-primary')) {
      if (staple.status === 'Stocked') return;

      const userName = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;

      if (!staple.onIt) {
        staple.claimer = userName;
        staple.onIt = true;
        saveStaples(staples);
        renderStaples();
        return;
      }

      const buyer = staple.claimer || staple.assignee;
      const purchases = loadPurchases();
      purchases.unshift({
        id: Date.now(),
        item: staple.name,
        buyer,
        price: null,
        date: getTodayISO()
      });
      savePurchases(purchases);

      staple.status = 'Stocked';
      staple.onIt = false;
      staple.assignee = getNextRoommate(staple.assignee);
      delete staple.claimer;

      saveStaples(staples);
      renderStaples();
    }
  });

  renderStaples();
}

const requestsList = document.getElementById('requests-list');

if (requestsList) {
  const CURRENT_USER = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;
  let activeFilter = 'all';

  const DEFAULT_REQUESTS = [
    { id: 1, name: 'Laundry detergent', note: 'Simple Truth', requestedBy: 'Maya', claimedBy: null },
    { id: 2, name: 'Chocolate', note: 'Hu-Hazlenut Butter', requestedBy: 'Sam', claimedBy: null },
    { id: 3, name: 'Ground Beef', note: '100% Grass Fed', requestedBy: 'Susie', claimedBy: null }
  ];

  let requests;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.requests));
    requests = Array.isArray(saved) && saved.length > 0 ? saved : [...DEFAULT_REQUESTS];
  } catch {
    requests = [...DEFAULT_REQUESTS];
  }

  function saveRequests() {
    localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(requests));
  }

  function renderRequests() {
    const filtered = requests.filter((req) => {
      if (activeFilter === 'mine') return req.requestedBy === CURRENT_USER;
      if (activeFilter === 'claimed') return Boolean(req.claimedBy);
      return true;
    });

    if (filtered.length === 0) {
      requestsList.innerHTML = `<p style="padding: 24px; color: #5c7078; margin: 0;">No requests here yet.</p>`;
      return;
    }

    requestsList.innerHTML = filtered.map((req) => {
      const isClaimed = Boolean(req.claimedBy);
      return `
        <div class="request-row" data-id="${req.id}">
          <div>
            <h3 class="request-title">${req.name}</h3>
            <p class="request-meta">${req.note || ''}</p>
          </div>

          <div class="request-user">
            <span>Requested by ${req.requestedBy}</span>
            <span class="mini-avatar">${req.requestedBy.charAt(0).toUpperCase()}</span>
          </div>

          <div class="request-actions">
            <button type="button" class="btn-claim ${isClaimed ? 'is-claimed' : ''}">
              ${isClaimed ? `Claimed by ${req.claimedBy}` : 'Claim'}
            </button>
            <button type="button" class="row-delete-btn" aria-label="Delete request">&times;</button>
          </div>
        </div>
      `;
    }).join('');
  }

  requestsList.addEventListener('click', (e) => {
    const row = e.target.closest('.request-row');
    if (!row) return;
    const id = Number(row.dataset.id);
    const req = requests.find((item) => item.id === id);
    if (!req) return;

    if (e.target.closest('.btn-claim')) {
      req.claimedBy = req.claimedBy ? null : CURRENT_USER;
      saveRequests();
      renderRequests();
      return;
    }

    if (e.target.closest('.row-delete-btn')) {
      requests = requests.filter((item) => item.id !== id);
      saveRequests();
      renderRequests();
    }
  });

  document.querySelectorAll('.page-request .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.page-request .filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.dataset.filter;
      renderRequests();
    });
  });

  const modal = document.getElementById('add-request-modal');
  const openBtn = document.getElementById('open-request-modal');
  const form = document.getElementById('add-request-form');

  openBtn?.addEventListener('click', () => modal?.showModal());

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('req-name').value.trim();
    const note = document.getElementById('req-note').value.trim();
    if (!name) return;

    requests.unshift({
      id: Date.now(),
      name,
      note,
      requestedBy: CURRENT_USER,
      claimedBy: null
    });

    saveRequests();
    renderRequests();
    form.reset();
    modal?.close();
  });

  renderRequests();
}

const logList = document.getElementById('activity-log-list');

if (logList) {
  let purchases = loadPurchases();
  let activePersonFilter = 'All';

  const summaryGrid = document.getElementById('member-summary-grid');
  const rotationQueueList = document.querySelector('.rotation-queue-list');
  const itemSelect = document.getElementById('item-history-select');
  const nextTurnBanner = document.getElementById('item-next-turn-banner');
  const itemTimeline = document.getElementById('item-history-timeline');

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function renderMemberSummaries() {
    if (!summaryGrid) return;
    summaryGrid.innerHTML = ROOMMATES.map((name) => {
      const personItems = purchases.filter((p) => p.buyer === name);
      const count = personItems.length;
      const total = personItems.reduce((sum, p) => sum + (Number(p.price) || 0), 0);

      return `
        <article class="member-stat-card">
          <div class="member-stat-left">
            <span class="member-stat-avatar">${name[0]}</span>
            <div>
              <span class="member-stat-name">${name}</span>
              <span class="member-stat-count">${count} item${count === 1 ? '' : 's'} bought</span>
            </div>
          </div>
          <div class="member-stat-total">
            <span class="member-stat-amount">$${total.toFixed(2)}</span>
            <span class="member-stat-label">Logged spend</span>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderActiveRotation() {
    if (!rotationQueueList) return;
    const staples = loadStaples();
    const urgentStaple = staples.find((s) => s.status !== 'Stocked') || staples[0];
    const upNextPerson = urgentStaple ? urgentStaple.assignee : ROOMMATES[0];

    const startIdx = Math.max(0, ROOMMATES.indexOf(upNextPerson));
    const ordered = ROOMMATES.map((_, offset) => ROOMMATES[(startIdx + offset) % ROOMMATES.length]);

    rotationQueueList.innerHTML = ordered.map((person, index) => {
      const assignedItems = staples
        .filter((s) => s.assignee.toLowerCase() === person.toLowerCase())
        .map((s) => s.name);

      const subtitle = assignedItems.length > 0
        ? `Up next on ${assignedItems.join(', ')}`
        : (index === 0 ? 'Next in house queue' : `After ${ordered[index - 1]}`);

      return `
        <li class="rotation-step ${index === 0 ? 'is-up-next' : ''}">
          <span class="rot-avatar">${person[0]}</span>
          <div class="rot-info">
            <strong>${person}</strong>
            <span>${subtitle}</span>
          </div>
          ${index === 0
            ? '<span class="rot-status">Up Next</span>'
            : `<span class="rot-order">#${index + 1}</span>`
          }
        </li>
      `;
    }).join('');
  }

  function renderActivityLog() {
    const sorted = [...purchases].sort((a, b) => new Date(b.date) - new Date(a.date));
    const filtered = activePersonFilter === 'All'
      ? sorted
      : sorted.filter((p) => p.buyer === activePersonFilter);

    if (filtered.length === 0) {
      logList.innerHTML = `<p class="sidebar-hint">No purchases logged for ${activePersonFilter} yet.</p>`;
      return;
    }

    logList.innerHTML = filtered.map((entry) => {
      const priceVal = entry.price !== null && entry.price !== '' ? Number(entry.price).toFixed(2) : '';
      return `
        <div class="activity-row" data-id="${entry.id}">
          <div class="activity-row-left">
            <span class="activity-avatar">${entry.buyer[0]}</span>
            <div>
              <p class="activity-item-title">${entry.item}</p>
              <span class="activity-meta">Bought by <strong>${entry.buyer}</strong> · ${formatDate(entry.date)}</span>
            </div>
          </div>

          <label class="price-input-wrap" title="Enter or edit price">
            <span class="price-prefix">$</span>
            <input
              type="number"
              class="inline-price-input"
              step="0.01"
              min="0"
              placeholder="Add price"
              value="${priceVal}"
              data-id="${entry.id}"
              aria-label="Price for ${entry.item}"
            />
          </label>
        </div>
      `;
    }).join('');

    logList.querySelectorAll('.inline-price-input').forEach((input) => {
      input.addEventListener('change', (e) => {
        const id = Number(e.target.dataset.id);
        const raw = e.target.value.trim();
        const target = purchases.find((p) => p.id === id);
        if (target) {
          target.price = raw === '' ? null : parseFloat(raw);
          savePurchases(purchases);
          renderMemberSummaries();
          if (itemSelect) renderItemHistory(itemSelect.value);
        }
      });
    });
  }

  function populateItemDropdown(selectedItem) {
    if (!itemSelect) return;
    const uniqueItems = [...new Set(purchases.map((p) => p.item))];
    itemSelect.innerHTML = uniqueItems
      .map((item) => `<option value="${item}">${item}</option>`)
      .join('');

    if (selectedItem && uniqueItems.includes(selectedItem)) {
      itemSelect.value = selectedItem;
    }
    renderItemHistory(itemSelect.value);
  }

  function renderItemHistory(itemName) {
    if (!nextTurnBanner || !itemTimeline) return;
    const history = purchases
      .filter((p) => p.item.toLowerCase() === itemName.toLowerCase())
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (history.length === 0) return;

    const lastBuyer = history[0].buyer;
    const nextBuyer = getNextRoommate(lastBuyer);

    nextTurnBanner.innerHTML = `
      <span>Next turn for <strong>${itemName}</strong>:</span>
      <strong>${nextBuyer}</strong>
    `;

    itemTimeline.innerHTML = history.map((entry) => {
      const priceLabel = entry.price !== null && entry.price !== ''
        ? ` · $${Number(entry.price).toFixed(2)}`
        : ' · No price added';
      return `
        <li class="timeline-entry">
          <strong>${entry.buyer}</strong> bought ${entry.item}
          <span class="timeline-sub">${formatDate(entry.date)}${priceLabel}</span>
        </li>
      `;
    }).join('');
  }

  document.querySelectorAll('#person-filter-tabs .filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#person-filter-tabs .filter-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activePersonFilter = btn.dataset.person;
      renderActivityLog();
    });
  });

  itemSelect?.addEventListener('change', (e) => renderItemHistory(e.target.value));

  const modal = document.getElementById('log-purchase-modal');
  const openModalBtn = document.getElementById('open-log-modal-btn');
  const form = document.getElementById('log-purchase-form');
  const dateInput = document.getElementById('purchase-date');

  openModalBtn?.addEventListener('click', () => {
    if (dateInput) dateInput.value = getTodayISO();
    modal?.showModal();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const item = document.getElementById('purchase-item').value.trim();
    const buyer = document.getElementById('purchase-buyer').value;
    const rawPrice = document.getElementById('purchase-price').value.trim();
    const date = dateInput?.value || getTodayISO();

    if (!item) return;

    purchases.unshift({
      id: Date.now(),
      item,
      buyer,
      price: rawPrice === '' ? null : parseFloat(rawPrice),
      date
    });
    savePurchases(purchases);

    const staples = loadStaples();
    const matchingStaple = staples.find(
      (s) => s.name.toLowerCase() === item.toLowerCase()
    );
    if (matchingStaple) {
      matchingStaple.status = 'Stocked';
      matchingStaple.onIt = false;
      delete matchingStaple.claimer;
      matchingStaple.assignee = getNextRoommate(matchingStaple.assignee);
      saveStaples(staples);
    }

    form.reset();
    modal?.close();

    renderMemberSummaries();
    renderActiveRotation();
    renderActivityLog();
    populateItemDropdown(item);
  });

  renderMemberSummaries();
  renderActiveRotation();
  renderActivityLog();
  populateItemDropdown('Toilet paper');
}

const profileMain = document.querySelector('.profile-main');

if (profileMain) {
  let draftMembers = [];

  function renderDraftMembers() {
    const listEl = document.getElementById('household-members-list');
    const countLabel = document.getElementById('roommate-count-label');
    if (!listEl) return;

    if (countLabel) countLabel.textContent = draftMembers.length;
    listEl.innerHTML = draftMembers.map((member, idx) => `
      <li class="house-member-row">
        <div class="house-member-left">
          <span class="mini-avatar">${member.charAt(0).toUpperCase()}</span>
          <span>${member} <small style="color:#5c7078;font-weight:400;">(#${idx + 1} in rotation)</small></span>
        </div>
        ${draftMembers.length > 1
          ? `<button type="button" class="member-remove-btn" data-remove-member="${idx}" aria-label="Remove ${member}">&times;</button>`
          : ''
        }
      </li>
    `).join('');
  }

  function renderProfilePage() {
    const userName = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;
    const userEmail = localStorage.getItem(STORAGE_KEYS.userEmail) || DEFAULT_USER.email;
    const house = getActiveHousehold();
    const staples = loadStaples();
    const purchases = loadPurchases();

    let savedRequests = [];
    try {
      savedRequests = JSON.parse(localStorage.getItem(STORAGE_KEYS.requests)) || [];
    } catch {
      savedRequests = [];
    }

    const statAvatar = document.getElementById('stat-avatar-badge');
    const houseBadge = document.getElementById('modal-household-badge');
    const nameInput = document.getElementById('profile-name-input');
    const emailInput = document.getElementById('profile-email-input');

    if (statAvatar) statAvatar.textContent = userName.charAt(0).toUpperCase();
    if (houseBadge) houseBadge.textContent = `${house.name} · ${house.members.length} Roommates`;
    if (nameInput) nameInput.value = userName;
    if (emailInput) emailInput.value = userEmail;

    const onDeckCount = staples.filter(
      (s) => s.status !== 'Stocked' && s.assignee.toLowerCase() === userName.toLowerCase()
    ).length;
    const myReqCount = savedRequests.filter(
      (r) => r.requestedBy?.toLowerCase() === userName.toLowerCase()
    ).length;
    const mySpend = purchases
      .filter((p) => p.buyer.toLowerCase() === userName.toLowerCase())
      .reduce((sum, p) => sum + (Number(p.price) || 0), 0);

    const onDeckEl = document.getElementById('stat-on-deck');
    const reqEl = document.getElementById('stat-my-requests');
    const spendEl = document.getElementById('stat-my-spend');
    if (onDeckEl) onDeckEl.textContent = onDeckCount;
    if (reqEl) reqEl.textContent = myReqCount;
    if (spendEl) spendEl.textContent = `$${mySpend.toFixed(2)}`;

    const houseNameInput = document.getElementById('household-name-input');
    const inviteCodeEl = document.getElementById('household-invite-code');
    if (houseNameInput) houseNameInput.value = house.name;
    if (inviteCodeEl) inviteCodeEl.textContent = house.code;
    draftMembers = [...house.members];
    renderDraftMembers();

    const allHouses = loadHouseholds();
    const savedListEl = document.getElementById('saved-households-list');
    if (savedListEl) {
      savedListEl.innerHTML = allHouses.map((h) => `
        <button type="button" class="saved-house-item ${h.id === house.id ? 'is-active' : ''}" data-select-house="${h.id}">
          <div>
            <strong>${h.name}</strong>
            <div style="font-size: 0.78rem; color: #5c7078;">${h.members.join(', ')} · Code: ${h.code}</div>
          </div>
          ${h.id === house.id ? '<span class="checkmark">✓ Active</span>' : '<span style="font-size:0.8rem;color:#5c7078;">Switch</span>'}
        </button>
      `).join('');
    }
  }

  document.getElementById('profile-edit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const newName = document.getElementById('profile-name-input').value.trim();
    const newEmail = document.getElementById('profile-email-input').value.trim();
    if (!newName) return;

    const oldName = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;
    localStorage.setItem(STORAGE_KEYS.userName, newName);
    localStorage.setItem(STORAGE_KEYS.userEmail, newEmail);

    const allHouses = loadHouseholds();
    const active = allHouses.find((h) => h.id === getActiveHousehold().id);
    if (active) {
      active.members = active.members.map((m) => (m === oldName ? newName : m));
      saveHouseholds(allHouses);
    }

    window.location.reload();
  });

  document.getElementById('add-roommate-btn')?.addEventListener('click', () => {
    const input = document.getElementById('new-roommate-input');
    const name = input.value.trim();
    if (!name || draftMembers.includes(name)) return;
    draftMembers.push(name);
    input.value = '';
    renderDraftMembers();
  });

  document.getElementById('household-members-list')?.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-member]');
    if (!removeBtn) return;
    draftMembers.splice(Number(removeBtn.dataset.removeMember), 1);
    renderDraftMembers();
  });

  document.getElementById('edit-household-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const updatedName = document.getElementById('household-name-input').value.trim();
    if (!updatedName || draftMembers.length === 0) return;

    const allHouses = loadHouseholds();
    const active = allHouses.find((h) => h.id === getActiveHousehold().id);
    if (active) {
      active.name = updatedName;
      active.members = [...draftMembers];
      saveHouseholds(allHouses);
    }
    window.location.reload();
  });

  document.getElementById('copy-invite-btn')?.addEventListener('click', (e) => {
    const code = document.getElementById('household-invite-code').textContent;
    navigator.clipboard?.writeText(code);
    e.target.textContent = 'Copied!';
    setTimeout(() => { e.target.textContent = 'Copy Code'; }, 1500);
  });

  document.getElementById('saved-households-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-select-house]');
    if (!btn) return;
    localStorage.setItem('relay_active_house_v1', btn.dataset.selectHouse);
    window.location.reload();
  });

  document.getElementById('create-household-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('create-house-name').value.trim();
    if (!name) return;

    const userName = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;
    const newHouse = {
      id: 'house-' + Date.now(),
      name,
      code: name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900),
      members: [userName]
    };

    const allHouses = loadHouseholds();
    allHouses.push(newHouse);
    saveHouseholds(allHouses);
    localStorage.setItem('relay_active_house_v1', newHouse.id);
    window.location.reload();
  });

  document.getElementById('join-household-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('join-house-code').value.trim().toUpperCase();
    if (!code) return;

    const userName = localStorage.getItem(STORAGE_KEYS.userName) || DEFAULT_USER.name;
    const allHouses = loadHouseholds();
    let existing = allHouses.find((h) => h.code.toUpperCase() === code);

    if (!existing) {
      existing = {
        id: 'joined-' + Date.now(),
        name: `House ${code}`,
        code,
        members: [userName, 'Alex', 'Jordan']
      };
      allHouses.push(existing);
    } else if (!existing.members.includes(userName)) {
      existing.members.push(userName);
    }

    saveHouseholds(allHouses);
    localStorage.setItem('relay_active_house_v1', existing.id);
    window.location.reload();
  });

  document.getElementById('modal-reset-demo-btn')?.addEventListener('click', () => {
    window.resetRelayDemo();
  });

  renderProfilePage();
}