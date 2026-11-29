# 🏦 Simple Banking System

A beginner-friendly **demo banking dashboard** built with **HTML5, CSS3 and vanilla JavaScript**.
Create an account, log in, deposit, withdraw, transfer money between accounts and search your transaction history, all saved in your browser with **LocalStorage**. No backend, no paid APIs, no frameworks.

> ⚠️ **Demo project only.** No real money is involved and passwords are stored as plain text in LocalStorage for learning purposes. Never use real passwords or build a real bank like this.

---

## 📸 Screenshots

> Add your screenshots to the `screenshots/` folder (see [How to add screenshots](#-how-to-add-screenshots) below), then they will appear here.

| Login / Register | Dashboard |
|:---:|:---:|
| ![Login page](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

| Transaction History | Mobile View |
|:---:|:---:|
| ![Transaction history](screenshots/history.png) | ![Mobile view](screenshots/mobile.png) |

---

## ✨ Features

- 🔐 User **registration** and **login** (demo only)
- 👤 Displays the account holder's name
- 🔢 Auto-generated **10-digit demo account number** (with a Copy button)
- 💰 Live **current balance**, **total deposits** and **total withdrawals** cards
- ➕ **Deposit** money
- ➖ **Withdraw** money (blocked if the balance is too low)
- 🔁 **Transfer** money between demo accounts (shows the recipient's name as you type)
- 🧾 **Transaction history** with date and time and running balance
- 🔎 **Search and filter** transactions (by text, amount, date or type)
- ✅ **Form validation** with clear success and error messages
- 🔔 Pop-up toast notifications
- 🚪 **Logout**
- 💾 Data **persists after refresh** (LocalStorage)
- 📱 **Responsive** design for mobile, tablet and desktop

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 (Grid, Flexbox, variables) | Styling and responsive layout |
| JavaScript (ES6+) | All logic, no libraries |
| LocalStorage | Saving accounts and transactions in the browser |

---

## 📁 Folder Structure

```
Simple-Banking-System/
│
├── index.html     → Page structure (login, register, dashboard)
├── style.css      → All styling and responsive rules
├── script.js      → All logic (login, transactions, LocalStorage)
└── README.md      → Project documentation (this file)
```

---

## ▶️ How to Run the Project in VS Code (Live Server)

1. **Install VS Code** from https://code.visualstudio.com if you don't have it.
2. Open VS Code and install the **Live Server** extension:
   - Click the **Extensions** icon in the left sidebar (or press `Ctrl + Shift + X`).
   - Search for **Live Server** (by Ritwick Dey) and click **Install**.
3. Go to **File → Open Folder…** and select the `Simple-Banking-System` folder.
4. In the Explorer panel, **right-click `index.html`** and choose **Open with Live Server**
   (or click **Go Live** in the bottom-right corner of VS Code).
5. Your browser opens at `http://127.0.0.1:5500` and the project is running. 🎉

Whenever you save a file in VS Code, the page reloads automatically.

> 💡 You can also simply double-click `index.html` to open it in a browser. Live Server is just more convenient.

---

## 🔑 Demo Login Credentials

Two demo accounts are created automatically the first time you open the app:

| Name | Username | Password | Account Number |
|---|---|---|---|
| Priya Sharma | `priya` | `priya123` | `1000200030` |
| Rahul Verma | `rahul` | `rahul123` | `1000200031` |

**Try a transfer:** log in as `priya`, open the **Transfer** tab, enter `1000200031` and send some money. Then log out and log in as `rahul` to see the money arrive.

You can also create your own account from the **Register** tab.

---

## 🧠 How It Works

- All accounts are kept in one array called `users`, saved in LocalStorage under the key `sbs_users`.
- Each user stores their name, username, password, account number, balance and list of transactions.
- The logged-in username is saved under `sbs_session`, so a refresh keeps you logged in.
- Every deposit, withdrawal and transfer is checked (validation), recorded with a date and time, and saved.
- To **reset everything**, use the *Reset all demo data* link at the bottom of the dashboard, or clear the site data in your browser's developer tools (`F12` → Application → Local Storage).

---

## 🎨 Customize It Yourself

| I want to… | Where to change it |
|---|---|
| Change the colours | `:root { … }` variables at the top of `style.css` |
| Use dollars instead of rupees | `SETTINGS.currency` and `SETTINGS.locale` at the top of `script.js` (e.g. `'USD'` and `'en-US'`) |
| Change the maximum transaction | `SETTINGS.maxPerTransaction` in `script.js` |
| Change the demo users | `createDemoUsers()` in `script.js` (then use *Reset all demo data*) |
| Change the app name | `Simple Bank` in `index.html` |

---

## 🖼️ How to Add Screenshots

1. Run the project with Live Server and log in as `priya`.
2. Create a folder named **`screenshots`** inside `Simple-Banking-System/`.
3. Take these screenshots (Windows: `Win + Shift + S`, Mac: `Cmd + Shift + 4`):
   - `login.png`: the login page
   - `dashboard.png`: the dashboard with the balance cards and the transaction form
   - `history.png`: the transaction history (try a search or filter first)
   - `mobile.png`: the dashboard in mobile view
     (press `F12`, click the **device toolbar** icon, choose e.g. *iPhone 12 Pro*)
4. Save them in the `screenshots` folder using exactly those file names.
5. Commit and push. The images in the **Screenshots** section above will then show on GitHub.

Final structure:

```
Simple-Banking-System/
├── index.html
├── style.css
├── script.js
├── README.md
└── screenshots/
    ├── login.png
    ├── dashboard.png
    ├── history.png
    └── mobile.png
```

---

## 🚀 Upload to GitHub

1. Create a new repository on GitHub named `Simple-Banking-System` (don't add a README, you already have one).
2. In VS Code, open the terminal (**Terminal → New Terminal**) and run:

```bash
git init
git add .
git commit -m "Add Simple Banking System project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/Simple-Banking-System.git
git push -u origin main
```

3. *(Optional)* Show it live with **GitHub Pages**: repository **Settings → Pages → Deploy from a branch → `main` / root → Save**.

### Suggested GitHub repository description

> A responsive demo banking dashboard built with HTML, CSS and vanilla JavaScript. Features registration and login, deposits, withdrawals, transfers between accounts, and searchable transaction history, with data saved in LocalStorage.

### Suggested topics

`html` `css` `javascript` `localstorage` `banking-app` `dashboard` `responsive-design` `beginner-project` `vanilla-js` `portfolio-project`

---

## 🔮 Ideas for Improvement

- Hash passwords (e.g. with the Web Crypto API) instead of storing plain text
- Download the transaction history as a CSV file
- Add a dark mode toggle
- Add a spending chart
- Add a "change password" page

---

## 📄 License

This project is free to use for learning and portfolio purposes. Feel free to fork and improve it.

Made with ❤️ as a beginner web development project.
