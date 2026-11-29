/* =========================================================
   Simple Banking System - script.js
   A DEMO project. Everything is stored in the browser's
   LocalStorage, so there is no server and no real money.

   Sections:
   1.  Settings (easy things to change)
   2.  Page elements
   3.  Storage helpers (LocalStorage)
   4.  Demo data
   5.  Small helper functions
   6.  Toast + form messages
   7.  Switching views and tabs
   8.  Register
   9.  Login / Logout
   10. Dashboard display
   11. Deposit / Withdraw / Transfer
   12. Transaction history (search + filter)
   13. Extra features (copy, reset)
   14. Start the app
   ========================================================= */

'use strict'; // helps catch common mistakes


/* ---------------------------------------------------------
   1. SETTINGS
   --------------------------------------------------------- */
const SETTINGS = {
  currency: 'INR',            // change to 'USD', 'EUR', 'GBP' ...
  locale: 'en-IN',            // change to 'en-US', 'en-GB' ...
  maxPerTransaction: 1000000, // biggest amount allowed in one go
  minPasswordLength: 6
};

// Names of the keys used inside LocalStorage
const STORAGE_KEYS = {
  users: 'sbs_users',     // list of all accounts
  session: 'sbs_session'  // username of the logged-in user
};

// Turns 1234.5 into "₹1,234.50"
const moneyFormatter = new Intl.NumberFormat(SETTINGS.locale, {
  style: 'currency',
  currency: SETTINGS.currency
});


/* ---------------------------------------------------------
   2. PAGE ELEMENTS
   (grab everything we need from the HTML once)
   --------------------------------------------------------- */
const $ = (id) => document.getElementById(id);

// Views
const authView = $('authView');
const appView = $('appView');

// Forms
const loginForm = $('loginForm');
const registerForm = $('registerForm');
const depositForm = $('depositForm');
const withdrawForm = $('withdrawForm');
const transferForm = $('transferForm');

// Dashboard
const historyBody = $('historyBody');
const historySearch = $('historySearch');
const historyFilter = $('historyFilter');
const recipientHint = $('recipientHint');


/* ---------------------------------------------------------
   3. STORAGE HELPERS (LocalStorage)
   LocalStorage only stores text, so we convert with
   JSON.stringify (object -> text) and JSON.parse (text -> object).
   --------------------------------------------------------- */

// The list of every account. We keep it in memory and save after each change.
let users = [];

function loadUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.users);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : null;
  } catch (error) {
    console.error('Could not read saved data:', error);
    return null;
  }
}

// Returns true if saved, false if the browser blocked it
function saveUsers() {
  try {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    return true;
  } catch (error) {
    console.error('Could not save data:', error);
    showToast('Could not save data. Is browser storage blocked?', 'error');
    return false;
  }
}

function getSessionUsername() {
  try {
    return localStorage.getItem(STORAGE_KEYS.session);
  } catch (error) {
    return null;
  }
}

function setSessionUsername(username) {
  try {
    if (username) {
      localStorage.setItem(STORAGE_KEYS.session, username);
    } else {
      localStorage.removeItem(STORAGE_KEYS.session);
    }
  } catch (error) {
    console.error('Could not save login session:', error);
  }
}

// Find the account of the person who is logged in
function getCurrentUser() {
  const username = getSessionUsername();
  if (!username) return null;
  return users.find((u) => u.username === username) || null;
}


/* ---------------------------------------------------------
   4. DEMO DATA
   Two ready-made accounts so you can test transfers immediately.
   --------------------------------------------------------- */

// Turns a simple list of events into full transactions with running balances
function buildHistory(entries) {
  let balance = 0;
  return entries.map((entry, index) => {
    const isMoneyIn = entry.type === 'deposit' || entry.type === 'transfer-in';
    balance = round2(balance + (isMoneyIn ? entry.amount : -entry.amount));
    return {
      id: 'seed-' + index + '-' + entry.type,
      type: entry.type,
      amount: entry.amount,
      description: entry.description,
      date: new Date(Date.now() - entry.daysAgo * 24 * 60 * 60 * 1000).toISOString(),
      balanceAfter: balance,
      counterparty: entry.counterparty || null
    };
  });
}

function createDemoUsers() {
  const priyaHistory = buildHistory([
    { type: 'deposit',      amount: 30000, description: 'Salary credit',      daysAgo: 20 },
    { type: 'withdraw',     amount: 2500,  description: 'ATM withdrawal',     daysAgo: 15 },
    { type: 'withdraw',     amount: 1200,  description: 'Electricity bill',   daysAgo: 10 },
    { type: 'deposit',      amount: 5000,  description: 'Freelance payment',  daysAgo: 5 },
    { type: 'transfer-out', amount: 1000,  description: 'Rent share',         daysAgo: 3,
      counterparty: { name: 'Rahul Verma', account: '1000200031' } }
  ]);

  const rahulHistory = buildHistory([
    { type: 'deposit',     amount: 18000, description: 'Opening deposit',  daysAgo: 25 },
    { type: 'deposit',     amount: 4000,  description: 'Cash deposit',     daysAgo: 12 },
    { type: 'withdraw',    amount: 1500,  description: 'Grocery shopping', daysAgo: 6 },
    { type: 'transfer-in', amount: 1000,  description: 'Rent share',       daysAgo: 3,
      counterparty: { name: 'Priya Sharma', account: '1000200030' } }
  ]);

  return [
    {
      name: 'Priya Sharma',
      username: 'priya',
      password: 'priya123',
      accountNumber: '1000200030',
      balance: priyaHistory[priyaHistory.length - 1].balanceAfter,
      transactions: priyaHistory
    },
    {
      name: 'Rahul Verma',
      username: 'rahul',
      password: 'rahul123',
      accountNumber: '1000200031',
      balance: rahulHistory[rahulHistory.length - 1].balanceAfter,
      transactions: rahulHistory
    }
  ];
}


/* ---------------------------------------------------------
   5. SMALL HELPER FUNCTIONS
   --------------------------------------------------------- */

// Avoids floating point surprises such as 0.1 + 0.2 = 0.30000000000000004
function round2(number) {
  return Math.round(number * 100) / 100;
}

function formatMoney(amount) {
  return moneyFormatter.format(amount);
}

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString(SETTINGS.locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Creates a random, unused 10-digit account number
function generateAccountNumber() {
  let number;
  do {
    number = '10' + String(Math.floor(Math.random() * 100000000)).padStart(8, '0');
  } while (users.some((u) => u.accountNumber === number));
  return number;
}

function generateTransactionId() {
  return 'TX' + Date.now().toString(36).toUpperCase() +
         Math.floor(Math.random() * 1000).toString(36).toUpperCase();
}

// Checks an amount typed by the user.
// Returns { valid: true, value: 12.5 } or { valid: false, message: '...' }
function validateAmount(rawValue) {
  const text = String(rawValue).trim();

  if (text === '') {
    return { valid: false, message: 'Please enter an amount.' };
  }
  // Only digits with up to 2 decimal places (no letters, no "1e3")
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return { valid: false, message: 'Enter a valid amount (up to 2 decimal places).' };
  }

  const value = round2(Number(text));

  if (value <= 0) {
    return { valid: false, message: 'Amount must be greater than zero.' };
  }
  if (value > SETTINGS.maxPerTransaction) {
    return {
      valid: false,
      message: 'Maximum per transaction is ' + formatMoney(SETTINGS.maxPerTransaction) + '.'
    };
  }
  return { valid: true, value: value };
}

// Adds a transaction to a user's list and updates their balance
function recordTransaction(user, type, amount, description, counterparty) {
  const isMoneyIn = type === 'deposit' || type === 'transfer-in';
  user.balance = round2(user.balance + (isMoneyIn ? amount : -amount));

  user.transactions.push({
    id: generateTransactionId(),
    type: type,
    amount: amount,
    description: description,
    date: new Date().toISOString(),
    balanceAfter: user.balance,
    counterparty: counterparty || null
  });
}

// Quick way to create an HTML element with optional class and text
function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}


/* ---------------------------------------------------------
   6. TOAST + FORM MESSAGES
   --------------------------------------------------------- */

// Small pop-up in the top-right corner. type: 'success' | 'error' | 'info'
function showToast(message, type) {
  const container = $('toastContainer');
  const toast = createEl('div', 'toast ' + (type || 'info'), message);
  container.appendChild(toast);

  // Fade out after 3.5 seconds, then remove from the page
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

// Message shown directly under a form
function showFormMessage(elementId, message, type) {
  const box = $(elementId);
  box.textContent = message;
  box.className = 'form-message show ' + type; // type: 'error' | 'success'
}

function clearFormMessage(elementId) {
  const box = $(elementId);
  box.textContent = '';
  box.className = 'form-message';
}


/* ---------------------------------------------------------
   7. SWITCHING VIEWS AND TABS
   --------------------------------------------------------- */

function showAuthView() {
  appView.classList.add('hidden');
  authView.classList.remove('hidden');
}

function showAppView() {
  authView.classList.add('hidden');
  appView.classList.remove('hidden');
  window.scrollTo(0, 0);
}

// Login <-> Register tabs
function switchAuthTab(tabName) {
  document.querySelectorAll('[data-auth-tab]').forEach((button) => {
    button.classList.toggle('active', button.dataset.authTab === tabName);
  });
  loginForm.classList.toggle('hidden', tabName !== 'login');
  registerForm.classList.toggle('hidden', tabName !== 'register');
  clearFormMessage('loginMsg');
  clearFormMessage('registerMsg');
}

// Deposit <-> Withdraw <-> Transfer tabs
function switchActionTab(tabName) {
  document.querySelectorAll('[data-action-tab]').forEach((button) => {
    button.classList.toggle('active', button.dataset.actionTab === tabName);
  });
  depositForm.classList.toggle('hidden', tabName !== 'deposit');
  withdrawForm.classList.toggle('hidden', tabName !== 'withdraw');
  transferForm.classList.toggle('hidden', tabName !== 'transfer');
  clearFormMessage('depositMsg');
  clearFormMessage('withdrawMsg');
  clearFormMessage('transferMsg');
}

document.querySelectorAll('[data-auth-tab]').forEach((button) => {
  button.addEventListener('click', () => switchAuthTab(button.dataset.authTab));
});

document.querySelectorAll('[data-action-tab]').forEach((button) => {
  button.addEventListener('click', () => switchActionTab(button.dataset.actionTab));
});


/* ---------------------------------------------------------
   8. REGISTER
   --------------------------------------------------------- */
registerForm.addEventListener('submit', (event) => {
  event.preventDefault(); // stop the page from reloading

  const name = $('regName').value.trim().replace(/\s+/g, ' ');
  const username = $('regUsername').value.trim().toLowerCase();
  const password = $('regPassword').value;
  const confirm = $('regConfirm').value;
  const depositText = $('regDeposit').value.trim();

  // --- Validation (stop at the first problem) ---
  if (name.length < 2 || !/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
    return showFormMessage('registerMsg', 'Enter your full name (letters only, at least 2 characters).', 'error');
  }
  if (!/^[a-z0-9_]{3,15}$/.test(username)) {
    return showFormMessage('registerMsg', 'Username must be 3-15 characters: letters, numbers or underscore.', 'error');
  }
  if (users.some((u) => u.username === username)) {
    return showFormMessage('registerMsg', 'That username is already taken. Please choose another.', 'error');
  }
  if (password.length < SETTINGS.minPasswordLength) {
    return showFormMessage('registerMsg', 'Password must be at least ' + SETTINGS.minPasswordLength + ' characters.', 'error');
  }
  if (password !== confirm) {
    return showFormMessage('registerMsg', 'Passwords do not match.', 'error');
  }

  // Opening deposit is optional
  let openingDeposit = 0;
  if (depositText !== '') {
    const result = validateAmount(depositText);
    if (!result.valid) {
      return showFormMessage('registerMsg', 'Opening deposit: ' + result.message, 'error');
    }
    openingDeposit = result.value;
  }

  // --- Create the account ---
  const newUser = {
    name: name,
    username: username,
    password: password, // DEMO ONLY: real apps never store plain passwords
    accountNumber: generateAccountNumber(),
    balance: 0,
    transactions: []
  };

  if (openingDeposit > 0) {
    recordTransaction(newUser, 'deposit', openingDeposit, 'Opening deposit');
  }

  users.push(newUser);
  if (!saveUsers()) {
    users.pop(); // undo, because saving failed
    return;
  }

  // Log the new user in straight away
  setSessionUsername(username);
  registerForm.reset();
  clearFormMessage('registerMsg');
  openDashboard();
  showToast('Account created! Your account number is ' + newUser.accountNumber + '.', 'success');
});


/* ---------------------------------------------------------
   9. LOGIN / LOGOUT
   --------------------------------------------------------- */
loginForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const username = $('loginUsername').value.trim().toLowerCase();
  const password = $('loginPassword').value;

  if (username === '' || password === '') {
    return showFormMessage('loginMsg', 'Please enter your username and password.', 'error');
  }

  const user = users.find((u) => u.username === username && u.password === password);
  if (!user) {
    return showFormMessage('loginMsg', 'Incorrect username or password.', 'error');
  }

  setSessionUsername(user.username);
  loginForm.reset();
  clearFormMessage('loginMsg');
  openDashboard();
  showToast('Welcome back, ' + user.name.split(' ')[0] + '!', 'success');
});

$('logoutBtn').addEventListener('click', () => {
  setSessionUsername(null);
  // Clear any half-typed forms so the next user doesn't see them
  [depositForm, withdrawForm, transferForm].forEach((form) => form.reset());
  historySearch.value = '';
  historyFilter.value = 'all';
  switchAuthTab('login');
  showAuthView();
  showToast('You have been logged out.', 'success');
});

// Prepare the dashboard for the logged-in user and show it
function openDashboard() {
  switchActionTab('deposit');
  resetRecipientHint();
  renderDashboard();
  showAppView();
}


/* ---------------------------------------------------------
   10. DASHBOARD DISPLAY
   --------------------------------------------------------- */
function renderDashboard() {
  const user = getCurrentUser();
  if (!user) return;

  // Money in = deposits + received transfers. Money out = withdrawals + sent transfers.
  let totalIn = 0;
  let totalOut = 0;
  user.transactions.forEach((tx) => {
    if (tx.type === 'deposit' || tx.type === 'transfer-in') {
      totalIn += tx.amount;
    } else {
      totalOut += tx.amount;
    }
  });

  $('welcomeName').textContent = user.name.split(' ')[0];
  $('navUserName').textContent = user.name;
  $('navAvatar').textContent = user.name.charAt(0).toUpperCase();
  $('accountNumber').textContent = user.accountNumber;
  $('balanceValue').textContent = formatMoney(user.balance);
  $('depositsValue').textContent = formatMoney(round2(totalIn));
  $('withdrawalsValue').textContent = formatMoney(round2(totalOut));
  $('footerYear').textContent = new Date().getFullYear();

  renderHistory();
}


/* ---------------------------------------------------------
   11. DEPOSIT / WITHDRAW / TRANSFER
   --------------------------------------------------------- */

// ----- DEPOSIT -----
depositForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const result = validateAmount($('depositAmount').value);
  if (!result.valid) {
    return showFormMessage('depositMsg', result.message, 'error');
  }

  const note = $('depositNote').value.trim();
  recordTransaction(user, 'deposit', result.value, note || 'Cash deposit');

  if (!saveUsers()) return;

  depositForm.reset();
  clearFormMessage('depositMsg');
  renderDashboard();
  showToast(formatMoney(result.value) + ' deposited successfully.', 'success');
});

// ----- WITHDRAW -----
withdrawForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const result = validateAmount($('withdrawAmount').value);
  if (!result.valid) {
    return showFormMessage('withdrawMsg', result.message, 'error');
  }
  if (result.value > user.balance) {
    return showFormMessage(
      'withdrawMsg',
      'Insufficient balance. You only have ' + formatMoney(user.balance) + '.',
      'error'
    );
  }

  const note = $('withdrawNote').value.trim();
  recordTransaction(user, 'withdraw', result.value, note || 'Cash withdrawal');

  if (!saveUsers()) return;

  withdrawForm.reset();
  clearFormMessage('withdrawMsg');
  renderDashboard();
  showToast(formatMoney(result.value) + ' withdrawn successfully.', 'success');
});

// ----- TRANSFER -----
transferForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const sender = getCurrentUser();
  if (!sender) return;

  const accountNumber = $('transferAccount').value.trim();

  if (!/^\d{10}$/.test(accountNumber)) {
    return showFormMessage('transferMsg', 'Enter a valid 10-digit account number.', 'error');
  }
  if (accountNumber === sender.accountNumber) {
    return showFormMessage('transferMsg', 'You cannot transfer money to your own account.', 'error');
  }

  const receiver = users.find((u) => u.accountNumber === accountNumber);
  if (!receiver) {
    return showFormMessage('transferMsg', 'No account found with that number.', 'error');
  }

  const result = validateAmount($('transferAmount').value);
  if (!result.valid) {
    return showFormMessage('transferMsg', result.message, 'error');
  }
  if (result.value > sender.balance) {
    return showFormMessage(
      'transferMsg',
      'Insufficient balance. You only have ' + formatMoney(sender.balance) + '.',
      'error'
    );
  }

  const note = $('transferNote').value.trim();

  // Money leaves the sender...
  recordTransaction(
    sender, 'transfer-out', result.value,
    note || 'Transfer to ' + receiver.name,
    { name: receiver.name, account: receiver.accountNumber }
  );
  // ...and arrives in the receiver's account
  recordTransaction(
    receiver, 'transfer-in', result.value,
    note || 'Transfer from ' + sender.name,
    { name: sender.name, account: sender.accountNumber }
  );

  if (!saveUsers()) return;

  transferForm.reset();
  resetRecipientHint();
  clearFormMessage('transferMsg');
  renderDashboard();
  showToast(formatMoney(result.value) + ' sent to ' + receiver.name + '.', 'success');
});

// Live preview of who owns the account number being typed
function resetRecipientHint() {
  recipientHint.textContent = "Try Rahul's or Priya's demo account number from the README.";
  recipientHint.className = 'hint';
}

$('transferAccount').addEventListener('input', (event) => {
  // Keep only digits
  const value = event.target.value.replace(/\D/g, '');
  event.target.value = value;

  if (value.length < 10) {
    resetRecipientHint();
    return;
  }

  const sender = getCurrentUser();
  const receiver = users.find((u) => u.accountNumber === value);

  if (sender && value === sender.accountNumber) {
    recipientHint.textContent = 'That is your own account.';
    recipientHint.className = 'hint bad';
  } else if (receiver) {
    recipientHint.textContent = 'Recipient: ' + receiver.name;
    recipientHint.className = 'hint ok';
  } else {
    recipientHint.textContent = 'No account found with that number.';
    recipientHint.className = 'hint bad';
  }
});

// Hide the message under a form as soon as the user starts typing again
[
  ['loginForm', 'loginMsg'], ['registerForm', 'registerMsg'],
  ['depositForm', 'depositMsg'], ['withdrawForm', 'withdrawMsg'],
  ['transferForm', 'transferMsg']
].forEach(([formId, messageId]) => {
  $(formId).addEventListener('input', () => clearFormMessage(messageId));
});


/* ---------------------------------------------------------
   12. TRANSACTION HISTORY (SEARCH + FILTER)
   --------------------------------------------------------- */

const TYPE_LABELS = {
  'deposit': 'Deposit',
  'withdraw': 'Withdrawal',
  'transfer-in': 'Transfer In',
  'transfer-out': 'Transfer Out'
};

function renderHistory() {
  const user = getCurrentUser();
  if (!user) return;

  const searchText = historySearch.value.trim().toLowerCase();
  const typeFilter = historyFilter.value;

  // Newest first. We copy the array first so we don't change the saved order.
  const allTransactions = user.transactions.slice().reverse();

  // Keep only the transactions that match the filter and the search box
  const visible = allTransactions.filter((tx) => {
    if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
    if (searchText === '') return true;

    // Everything the user can see in a row is searchable
    const searchableText = [
      tx.description,
      TYPE_LABELS[tx.type],
      tx.counterparty ? tx.counterparty.name : '',
      tx.counterparty ? tx.counterparty.account : '',
      String(tx.amount),
      formatMoney(tx.amount),
      formatDate(tx.date)
    ].join(' ').toLowerCase();

    return searchableText.includes(searchText);
  });

  // Build the table rows
  historyBody.innerHTML = '';
  visible.forEach((tx) => historyBody.appendChild(createHistoryRow(tx)));

  // "No results" message and counter
  $('emptyState').classList.toggle('hidden', visible.length > 0);
  $('emptyState').textContent = allTransactions.length === 0
    ? 'No transactions yet. Make your first deposit!'
    : 'No transactions match your search.';
  $('historyCount').textContent =
    'Showing ' + visible.length + ' of ' + allTransactions.length;
}

// Builds one <tr> for a transaction.
// We use textContent (not innerHTML) so typed notes can never inject HTML.
function createHistoryRow(tx) {
  const isMoneyIn = tx.type === 'deposit' || tx.type === 'transfer-in';
  const row = document.createElement('tr');

  // Date & time
  const dateCell = createEl('td', 'tx-date', formatDate(tx.date));
  dateCell.dataset.label = 'Date';

  // Description (+ who it was to/from)
  const detailsCell = document.createElement('td');
  detailsCell.dataset.label = 'Details';
  const detailsWrap = document.createElement('div');
  detailsWrap.appendChild(createEl('span', 'tx-title', tx.description));
  if (tx.counterparty) {
    const direction = tx.type === 'transfer-out' ? 'To: ' : 'From: ';
    detailsWrap.appendChild(
      createEl('span', 'tx-sub', direction + tx.counterparty.name + ' (' + tx.counterparty.account + ')')
    );
  }
  detailsCell.appendChild(detailsWrap);

  // Type badge
  const typeCell = document.createElement('td');
  typeCell.dataset.label = 'Type';
  typeCell.appendChild(createEl('span', 'badge badge-' + tx.type, TYPE_LABELS[tx.type]));

  // Amount (green + / red -)
  const amountCell = createEl(
    'td',
    'num ' + (isMoneyIn ? 'amount-credit' : 'amount-debit'),
    (isMoneyIn ? '+ ' : '- ') + formatMoney(tx.amount)
  );
  amountCell.dataset.label = 'Amount';

  // Balance after this transaction
  const balanceCell = createEl('td', 'num', formatMoney(tx.balanceAfter));
  balanceCell.dataset.label = 'Balance';

  row.append(dateCell, detailsCell, typeCell, amountCell, balanceCell);
  return row;
}

// Re-draw the table whenever the user types or changes the filter
historySearch.addEventListener('input', renderHistory);
historyFilter.addEventListener('change', renderHistory);

$('clearFiltersBtn').addEventListener('click', () => {
  historySearch.value = '';
  historyFilter.value = 'all';
  renderHistory();
});


/* ---------------------------------------------------------
   13. EXTRA FEATURES
   --------------------------------------------------------- */

// Copy the account number to the clipboard
$('copyAccountBtn').addEventListener('click', async () => {
  const user = getCurrentUser();
  if (!user) return;

  try {
    await navigator.clipboard.writeText(user.accountNumber);
    showToast('Account number copied!', 'success');
  } catch (error) {
    // Clipboard can be blocked (e.g. some browsers or file:// pages)
    showToast('Could not copy. Your account number is ' + user.accountNumber, 'error');
  }
});

// Delete everything and go back to the two demo accounts
$('resetDemoBtn').addEventListener('click', () => {
  const sure = confirm('This will delete ALL accounts and transactions and restore the demo accounts. Continue?');
  if (!sure) return;

  users = createDemoUsers();
  saveUsers();
  setSessionUsername(null);
  switchAuthTab('login');
  showAuthView();
  showToast('Demo data has been reset.', 'success');
});


/* ---------------------------------------------------------
   14. START THE APP
   --------------------------------------------------------- */
function init() {
  // Load saved accounts. First visit (or damaged data) -> create the demo accounts.
  const saved = loadUsers();
  if (saved && saved.length > 0) {
    users = saved;
  } else {
    users = createDemoUsers();
    saveUsers();
  }

  // If someone was logged in before the page was refreshed, keep them logged in
  if (getCurrentUser()) {
    openDashboard();
  } else {
    setSessionUsername(null);
    showAuthView();
  }
}

init();
