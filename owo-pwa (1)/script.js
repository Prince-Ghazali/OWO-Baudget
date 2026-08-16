// Persisted state — loads from localStorage if available, otherwise starts empty
const STORAGE_KEY_EXPENSES = "owo_expenses";
const STORAGE_KEY_BUDGET = "owo_budget";
const STORAGE_KEY_PERIOD = "owo_budget_period";
const STORAGE_KEY_NEXT_ID = "owo_next_id";
const STORAGE_KEY_THEME = "owo_theme";

let expenses = loadExpenses();
let nextId = loadNextId();
let monthlyBudget = loadBudget();
let budgetPeriod = loadPeriod();

// ---- Theme (dark/light) ----
function loadTheme(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY_THEME);
    return raw === "light" ? "light" : "dark";
  } catch(e){
    return "dark";
  }
}

function applyTheme(theme){
  const toggleBtn = document.getElementById("theme-toggle");
  if(theme === "light"){
    document.documentElement.setAttribute("data-theme", "light");
    if(toggleBtn) toggleBtn.textContent = "☀️";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#f6f8f5");
  } else {
    document.documentElement.removeAttribute("data-theme");
    if(toggleBtn) toggleBtn.textContent = "🌙";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#0f1811");
  }
}

function toggleTheme(){
  const current = loadTheme();
  const next = current === "light" ? "dark" : "light";
  try{ localStorage.setItem(STORAGE_KEY_THEME, next); } catch(e){}
  applyTheme(next);
}

applyTheme(loadTheme());

const catIcons = {
  "Transport": "🚌",
  "Food": "🍲",
  "Data & Airtime": "📶",
  "School": "🎓",
  "Other": "🧾"
};

const descInput = document.getElementById("desc-input");
const amountInput = document.getElementById("amount-input");
const catInput = document.getElementById("cat-input");
const addBtn = document.getElementById("add-btn");
const expenseListEl = document.getElementById("expense-list");
const breakdownEl = document.getElementById("breakdown");
const totalSpentEl = document.getElementById("total-spent");
const expenseCountEl = document.getElementById("expense-count");
const remainingCardEl = document.getElementById("remaining-card");
const remainingAmountEl = document.getElementById("remaining-amount");
const remainingSubEl = document.getElementById("remaining-sub");
const budgetInput = document.getElementById("budget-input");
const periodInput = document.getElementById("period-input");
const budgetBtn = document.getElementById("budget-btn");
const budgetAmountsEl = document.getElementById("budget-amounts");
const budgetTitleEl = document.getElementById("budget-title");
const budgetTrackEl = document.getElementById("budget-track");
const budgetFillEl = document.getElementById("budget-fill");
const budgetMsgEl = document.getElementById("budget-msg");

const PERIOD_LABELS = {
  daily: { title: "Daily budget", phrase: "today" },
  weekly: { title: "Weekly budget", phrase: "this week" },
  monthly: { title: "Monthly budget", phrase: "this month" }
};

// ---- Persistence helpers ----
function loadExpenses(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY_EXPENSES);
    return raw ? JSON.parse(raw) : [];
  } catch(e){
    return [];
  }
}

function loadNextId(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY_NEXT_ID);
    return raw ? parseInt(raw, 10) : 1;
  } catch(e){
    return 1;
  }
}

function loadBudget(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY_BUDGET);
    return raw ? parseFloat(raw) : null;
  } catch(e){
    return null;
  }
}

function loadPeriod(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY_PERIOD);
    return raw === "daily" || raw === "weekly" || raw === "monthly" ? raw : "monthly";
  } catch(e){
    return "monthly";
  }
}

function savePeriod(){
  try{
    localStorage.setItem(STORAGE_KEY_PERIOD, budgetPeriod);
  } catch(e){ /* storage unavailable, fail silently */ }
}

function startOfDay(d){
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function startOfWeek(d){
  const day = d.getDay(); // 0 = Sunday
  const diff = d.getDate() - day;
  return new Date(d.getFullYear(), d.getMonth(), diff);
}
function startOfMonth(d){
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function isInCurrentPeriod(timestamp, period){
  if(!timestamp) return false;
  const now = new Date();
  const d = new Date(timestamp);
  if(period === "daily") return d >= startOfDay(now);
  if(period === "weekly") return d >= startOfWeek(now);
  if(period === "monthly") return d >= startOfMonth(now);
  return true;
}

function saveExpenses(){
  try{
    localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
    localStorage.setItem(STORAGE_KEY_NEXT_ID, String(nextId));
  } catch(e){ /* storage unavailable, fail silently */ }
}

function saveBudget(){
  try{
    if(monthlyBudget === null){
      localStorage.removeItem(STORAGE_KEY_BUDGET);
    } else {
      localStorage.setItem(STORAGE_KEY_BUDGET, String(monthlyBudget));
    }
  } catch(e){ /* storage unavailable, fail silently */ }
}

function formatNaira(num){
  return "₦" + num.toLocaleString();
}

function addExpense(){
  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = catInput.value;

  if(desc === "" || isNaN(amount) || amount <= 0){
    alert("Please enter a description and a valid amount.");
    return;
  }

  expenses.unshift({
    id: nextId++,
    desc: desc,
    amount: amount,
    category: category,
    date: Date.now()
  });

  descInput.value = "";
  amountInput.value = "";
  saveExpenses();
  render();
}

function deleteExpense(id){
  expenses = expenses.filter(e => e.id !== id);
  saveExpenses();
  render();
}

function setBudget(){
  const val = parseFloat(budgetInput.value);
  if(isNaN(val) || val <= 0){
    alert("Please enter a valid budget amount.");
    return;
  }
  monthlyBudget = val;
  budgetPeriod = periodInput.value;
  budgetInput.value = "";
  saveBudget();
  savePeriod();
  render();
}

function renderBudget(){
  const label = PERIOD_LABELS[budgetPeriod];
  budgetTitleEl.textContent = monthlyBudget === null ? "Budget" : label.title;

  if(monthlyBudget === null){
    budgetAmountsEl.textContent = "Set a budget to start tracking";
    budgetTrackEl.style.display = "none";
    budgetMsgEl.textContent = "";
    budgetMsgEl.className = "budget-msg";

    remainingAmountEl.textContent = "—";
    remainingSubEl.textContent = "No budget set";
    remainingCardEl.classList.remove("over");
    return;
  }

  const periodSpent = expenses
    .filter(e => isInCurrentPeriod(e.date, budgetPeriod))
    .reduce((sum, e) => sum + e.amount, 0);

  const pct = Math.min((periodSpent / monthlyBudget) * 100, 100);
  const remaining = monthlyBudget - periodSpent;

  budgetAmountsEl.textContent = formatNaira(periodSpent) + " of " + formatNaira(monthlyBudget) + " spent " + label.phrase;
  budgetTrackEl.style.display = "block";
  budgetFillEl.style.width = pct + "%";

  budgetFillEl.className = "budget-fill";
  budgetMsgEl.className = "budget-msg";

  // Remaining balance card
  remainingCardEl.classList.toggle("over", remaining < 0);
  remainingAmountEl.textContent = formatNaira(Math.abs(remaining));
  remainingSubEl.textContent = remaining < 0 ? ("over your budget " + label.phrase) : ("left " + label.phrase);

  if(periodSpent > monthlyBudget){
    budgetFillEl.classList.add("over");
    budgetMsgEl.classList.add("over");
    budgetMsgEl.textContent = "You've gone " + formatNaira(periodSpent - monthlyBudget) + " over budget " + label.phrase + ".";
  } else if(pct >= 80){
    budgetFillEl.classList.add("warn");
    budgetMsgEl.classList.add("warn");
    budgetMsgEl.textContent = "Heads up — only " + formatNaira(remaining) + " left " + label.phrase + ".";
  } else {
    budgetMsgEl.textContent = formatNaira(remaining) + " remaining " + label.phrase + ".";
  }
}

function getCategoryTotals(){
  const totals = {};
  expenses.forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  return totals;
}

function render(){
  // total + count
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  totalSpentEl.textContent = formatNaira(total);
  expenseCountEl.textContent = expenses.length + (expenses.length === 1 ? " expense logged" : " expenses logged");
  renderBudget();

  // breakdown bars
  const totals = getCategoryTotals();
  const maxVal = Math.max(...Object.values(totals), 1);
  breakdownEl.innerHTML = "";

  if(Object.keys(totals).length === 0){
    breakdownEl.innerHTML = '<div class="empty">No expenses yet. Add one above.</div>';
  } else {
    Object.entries(totals)
      .sort((a,b) => b[1] - a[1])
      .forEach(([cat, amt]) => {
        const pct = (amt / maxVal) * 100;
        const row = document.createElement("div");
        row.className = "bar-row";
        row.innerHTML = `
          <div class="bar-label">
            <span>${catIcons[cat] || "🧾"} ${cat}</span>
            <span>${formatNaira(amt)}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%"></div>
          </div>
        `;
        breakdownEl.appendChild(row);
      });
  }

  // expense list
  expenseListEl.innerHTML = "";
  if(expenses.length === 0){
    expenseListEl.innerHTML = '<div class="empty">No expenses logged yet.</div>';
    return;
  }

  expenses.forEach(e => {
    const div = document.createElement("div");
    div.className = "expense";
    div.innerHTML = `
      <div class="cat-icon">${catIcons[e.category] || "🧾"}</div>
      <div class="expense-body">
        <div class="expense-desc">${escapeHtml(e.desc)}</div>
        <div class="expense-cat">${e.category}</div>
      </div>
      <div class="expense-amount">${formatNaira(e.amount)}</div>
      <button class="delete-btn" data-id="${e.id}">✕</button>
    `;
    expenseListEl.appendChild(div);
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => deleteExpense(Number(btn.dataset.id)));
  });
}

function escapeHtml(str){
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

budgetBtn.addEventListener("click", setBudget);
budgetInput.addEventListener("keypress", (e) => {
  if(e.key === "Enter") setBudget();
});
document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
periodInput.value = budgetPeriod;
periodInput.addEventListener("change", () => {
  // If a budget is already set, switching the dropdown updates which period it applies to
  if(monthlyBudget !== null){
    budgetPeriod = periodInput.value;
    savePeriod();
    render();
  }
});

addBtn.addEventListener("click", addExpense);
amountInput.addEventListener("keypress", (e) => {
  if(e.key === "Enter") addExpense();
});
descInput.addEventListener("keypress", (e) => {
  if(e.key === "Enter") addExpense();
});

render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
