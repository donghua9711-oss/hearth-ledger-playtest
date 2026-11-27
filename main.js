// Hearth & Ledger — main.js
// Hash router + the only state the site keeps (bill ticks and planner edits,
// both in localStorage on the visitor's own device).

import { CATEGORIES, BILLS, HOUSEHOLD } from "./data.js";
import { renderDashboard, renderPlanner, renderBills, renderGoals, renderReference } from "./views.js";

const BILLS_KEY = "hearthledger.bills";
const PLAN_KEY = "hearthledger.plan";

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

const state = {
  paidBills: loadBills(),
  plan: loadPlan(),
};

const saveBills = () => localStorage.setItem(BILLS_KEY, JSON.stringify([...state.paidBills]));
const savePlan = () => localStorage.setItem(PLAN_KEY, JSON.stringify(state.plan));

const ROUTES = {
  "/": (root) => renderDashboard(root),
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
