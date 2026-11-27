// Ledger & Larder — main.js
// Hash router + the only state the site keeps (bill ticks, planner edits and
// added transactions, all in localStorage on the visitor's own device).

import { CATEGORIES, BILLS, HOUSEHOLD } from "./data.js";
import { renderDashboard, renderPlanner, renderBills, renderGoals, renderReference, renderTransactions } from "./views.js";

const BILLS_KEY = "larder.bills";
const PLAN_KEY = "larder.plan";
const TX_KEY = "larder.tx";

function loadBills() {
  try {
    const raw = JSON.parse(localStorage.getItem(BILLS_KEY) || "null");
    if (Array.isArray(raw)) return new Set(raw);
  } catch { /* fall through to the seeded set */ }
  return new Set(BILLS.filter((b) => b.paid).map((b) => b.id));
}

function loadPlan() {
  const fresh = {
    income: HOUSEHOLD.takeHome,
    size: "Family of 4",
    plan: "moderate",
    amounts: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
  };
  try {
    const raw = JSON.parse(localStorage.getItem(PLAN_KEY) || "null");
    if (raw && typeof raw === "object") return { ...fresh, ...raw, amounts: { ...fresh.amounts, ...(raw.amounts || {}) } };
  } catch { /* use the fresh example */ }
  return fresh;
}

function loadAdded() {
  try {
    const raw = JSON.parse(localStorage.getItem(TX_KEY) || "[]");
    if (Array.isArray(raw)) return raw.filter((t) => t && t.what && t.cat && t.amount > 0);
  } catch { /* start empty */ }
  return [];
}

const state = {
  paidBills: loadBills(),
  plan: loadPlan(),
  added: loadAdded(),
};

const saveBills = () => localStorage.setItem(BILLS_KEY, JSON.stringify([...state.paidBills]));
const savePlan = () => localStorage.setItem(PLAN_KEY, JSON.stringify(state.plan));
const saveTx = () => localStorage.setItem(TX_KEY, JSON.stringify(state.added));

const ROUTES = {
  "/": (root) => renderDashboard(root),
  "/transactions": (root) => renderTransactions(root, { added: state.added }, saveTx),
  "/planner": (root) => renderPlanner(root, state.plan, savePlan),
  "/bills": (root) => renderBills(root, { paidBills: state.paidBills }, saveBills),
  "/goals": (root) => renderGoals(root),
  "/numbers": (root) => renderReference(root),
};

function route() {
  const path = (location.hash.replace(/^#/, "") || "/").split("?")[0];
  const view = document.getElementById("view");
  view.replaceChildren();
  (ROUTES[path] || ROUTES["/"])(view);
  for (const a of document.querySelectorAll("nav.tabs a")) {
    a.classList.toggle("active", a.getAttribute("href") === "#" + path);
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
