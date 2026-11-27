// Ledger & Larder — views.js
// Rendering only, built with DOM calls and textContent (never innerHTML).

import { HOUSEHOLD, CATEGORIES, BILLS, GOALS, BLS_TABLE, BLS_TOTAL, USDA_PLANS, SOURCES, TRANSACTIONS } from "./data.js";
import { money, monthTotals, spentPct, paceState, billsSummary, goalProgress, splitCheck, groceryBenchmark, txSums, donutSlices } from "./logic.js";

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function bar(pct, tone) {
  const track = el("div", "bar");
  const fill = el("div", "bar-fill " + (tone || ""));
  fill.style.width = Math.min(100, Math.max(0, pct)) + "%";
  track.append(fill);
  return track;
}

const PACE_TEXT = { over: "Over plan", fast: "Spending fast", ok: "On pace" };

const DONUT_COLORS = ["#17604a", "#7fb069", "#e9b558", "#b3402a", "#4a7fa5", "#9c6644", "#d98a2b", "#c25e7a", "#6a994e", "#2f8f83", "#a8a29a"];

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rO, rI, from, to) {
  const [x1, y1] = polar(cx, cy, rO, from);
  const [x2, y2] = polar(cx, cy, rO, to);
  const [x3, y3] = polar(cx, cy, rI, to);
  const [x4, y4] = polar(cx, cy, rI, from);
  const large = to - from > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${rO} ${rO} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${rI} ${rI} 0 ${large} 0 ${x4} ${y4} Z`;
}

function renderDonut(totalSpent) {
  const panel = el("section", "panel donut-panel");
  panel.append(el("h3", null, "Where November went"));
  const wrap = el("div", "donut-wrap");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 220 220");
  svg.setAttribute("class", "donut");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Donut chart of spending by category");
  const slices = donutSlices(CATEGORIES.map((c) => ({ id: c.id, value: c.spent })));
  slices.forEach((s, i) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", arcPath(110, 110, 104, 62, s.from + 0.6, s.to - 0.6));
    p.setAttribute("fill", DONUT_COLORS[i % DONUT_COLORS.length]);
    svg.append(p);
  });
  const center = document.createElementNS("http://www.w3.org/2000/svg", "text");
  center.setAttribute("x", "110"); center.setAttribute("y", "104");
  center.setAttribute("text-anchor", "middle"); center.setAttribute("class", "donut-total");
  center.textContent = money(totalSpent);
  const centerSub = document.createElementNS("http://www.w3.org/2000/svg", "text");
  centerSub.setAttribute("x", "110"); centerSub.setAttribute("y", "126");
  centerSub.setAttribute("text-anchor", "middle"); centerSub.setAttribute("class", "donut-sub");
  centerSub.textContent = "spent so far";
  svg.append(center, centerSub);
  wrap.append(svg);
  const legend = el("div", "donut-legend");
  CATEGORIES.forEach((c, i) => {
    const row = el("div", "legend-row");
    const dot = el("span", "legend-dot");
    dot.style.background = DONUT_COLORS[i % DONUT_COLORS.length];
    const share = totalSpent > 0 ? Math.round((c.spent / totalSpent) * 1000) / 10 : 0;
    row.append(dot, el("span", "legend-name", c.label), el("span", "legend-val", money(c.spent) + " · " + share + "%"));
    legend.append(row);
  });
  wrap.append(legend);
  panel.append(wrap);
  return panel;
}

export function renderDashboard(root) {
  const t = monthTotals(CATEGORIES, HOUSEHOLD.takeHome);

  const head = el("section", "page-head");
  head.append(el("h2", null, HOUSEHOLD.month + " — the month so far"));
  head.append(el("p", "lede",
    HOUSEHOLD.name + " · " + HOUSEHOLD.members + ". Day " + HOUSEHOLD.dayOfMonth + " of " +
    HOUSEHOLD.daysInMonth + ". Every line below is planned against real published averages — open Real numbers to check them."));
  root.append(head);

  const stats = el("section", "stat-band");
  const stat = (label, value, sub) => {
    const s = el("div", "stat");
    s.append(el("span", "stat-label", label), el("span", "stat-value", value), el("span", "stat-sub", sub));
    return s;
  };
  stats.append(
    stat("Take-home pay", money(HOUSEHOLD.takeHome), "two incomes, monthly"),
    stat("Planned", money(t.planned), "every dollar has a job"),
    stat("Spent so far", money(t.spent), "day " + HOUSEHOLD.dayOfMonth + " of " + HOUSEHOLD.daysInMonth),
    stat("Left to spend", money(t.leftToSpend), "across all lines"),
    stat("Savings rate", t.savingsRate + "%", money(800) + " moved to goals"),
  );
  root.append(stats);

  root.append(renderDonut(t.spent));

  const ledger = el("section", "panel");
  ledger.append(el("h3", null, "The ledger"));
  const table = el("div", "ledger");
  for (const cat of CATEGORIES) {
    const row = el("div", "ledger-row");
    const top = el("div", "ledger-top");
    top.append(el("span", "ledger-name", cat.label));
    const pace = paceState(cat, HOUSEHOLD.dayOfMonth, HOUSEHOLD.daysInMonth);
    const chip = el("span", "chip chip-" + pace, PACE_TEXT[pace]);
    top.append(chip);
    const nums = el("div", "ledger-nums");
    nums.append(
      el("span", "ledger-spent", money(cat.spent)),
      el("span", "ledger-of", " of " + money(cat.planned) + " · " + spentPct(cat) + "%"),
    );
    top.append(nums);
    row.append(top);
    row.append(bar(spentPct(cat), pace === "over" ? "fill-over" : pace === "fast" ? "fill-fast" : ""));
    row.append(el("p", "ledger-note", cat.benchmark));
    table.append(row);
  }
  ledger.append(table);
  root.append(ledger);

  const split = splitCheck(CATEGORIES);
  const reality = el("section", "panel");
  reality.append(el("h3", null, "The 50/30/20 rule, meet a real family"));
  reality.append(el("p", null,
    "Textbooks suggest 50% needs, 30% wants, 20% savings. This household runs " +
    split.needs + "% needs, " + split.wants + "% wants, " + split.save +
    "% savings — needs run heavy because rent and two children are not negotiable. " +
    "The Planner page lets you test your own split against the same rule."));
  const cta = el("a", "btn", "Open the planner");
  cta.href = "#/planner";
  reality.append(cta);
  root.append(reality);
}

export function renderPlanner(root, state, save) {
  const head = el("section", "page-head");
  head.append(el("h2", null, "Plan a month"));
  head.append(el("p", "lede",
    "Start from the example or type your own pay. The split, the warnings and the grocery benchmark update as you type — nothing here is a picture, it all computes."));
  root.append(head);

  const panel = el("section", "panel planner");
  const controls = el("div", "planner-controls");
  const incomeWrap = el("label", "field");
  incomeWrap.append(el("span", null, "Monthly take-home pay ($)"));
  const income = document.createElement("input");
  income.type = "number"; income.min = "0"; income.step = "50";
  income.value = state.income;
  incomeWrap.append(income);
  controls.append(incomeWrap);

  const sizeWrap = el("label", "field");
  sizeWrap.append(el("span", null, "Household size (for the grocery benchmark)"));
  const size = document.createElement("select");
  for (const r of USDA_PLANS) {
    const o = document.createElement("option");
    o.value = r.size; o.textContent = r.size;
    if (r.size === state.size) o.selected = true;
    size.append(o);
  }
  sizeWrap.append(size);
  controls.append(sizeWrap);

  const planWrap = el("label", "field");
  planWrap.append(el("span", null, "USDA food plan level"));
  const plan = document.createElement("select");
  for (const [key, label] of [["thrifty", "Thrifty"], ["low", "Low-cost"], ["moderate", "Moderate"], ["liberal", "Liberal"]]) {
    const o = document.createElement("option");
    o.value = key; o.textContent = label;
    if (key === state.plan) o.selected = true;
    plan.append(o);
  }
  planWrap.append(plan);
  controls.append(planWrap);
  panel.append(controls);

  const rowsBox = el("div", "plan-rows");
  panel.append(rowsBox);
  const out = el("div", "plan-out");
  panel.append(out);
  const reset = el("button", "btn btn-quiet", "Reset to the example");
  reset.type = "button";
  panel.append(reset);
  root.append(panel);

  const inputs = new Map();
  function draw() {
    rowsBox.replaceChildren();
    for (const cat of CATEGORIES) {
      const row = el("div", "plan-row");
      row.append(el("span", "plan-name", cat.label));
      const inp = document.createElement("input");
      inp.type = "number"; inp.min = "0"; inp.step = "10";
      inp.value = state.amounts[cat.id] ?? cat.planned;
      inp.setAttribute("aria-label", cat.label + " planned amount");
      inp.addEventListener("input", () => {
        state.amounts[cat.id] = Number(inp.value) || 0;
        save(); drawOut();
      });
      inputs.set(cat.id, inp);
      row.append(inp);
      const flag = el("span", "plan-flag");
      flag.id = "flag-" + cat.id;
      row.append(flag);
      rowsBox.append(row);
    }
    drawOut();
  }

  function drawOut() {
    const rows = CATEGORIES.map((c) => ({ kind: c.kind, planned: state.amounts[c.id] ?? c.planned }));
    const s = splitCheck(rows);
    const left = state.income - s.total;
    out.replaceChildren();
    const line = el("p", "plan-total");
    line.append(
      el("span", null, "Allocated " + money(s.total) + " of " + money(state.income) + " — "),
      el("strong", left === 0 ? "ok-text" : left > 0 ? "" : "over-text",
        left === 0 ? "exactly zero-based." : left > 0 ? money(left) + " still unassigned." : money(-left) + " over pay."),
    );
    out.append(line);
    const splitBox = el("div", "split-rows");
    for (const [label, val, target] of [["Needs", s.needs, 50], ["Wants", s.wants, 30], ["Savings", s.save, 20]]) {
      const r = el("div", "split-row");
      r.append(el("span", "split-name", label), bar(val, ""), el("span", "split-val", val + "% · rule says " + target + "%"));
      splitBox.append(r);
    }
    out.append(splitBox);

    const housingPct = state.income > 0 ? Math.round(((state.amounts.housing ?? 0) / state.income) * 1000) / 10 : 0;
    setFlag("housing", housingPct > 30 ? "Housing over 30% of pay — the classic strain point." : "");
    const bench = groceryBenchmark(USDA_PLANS, state.size, state.plan);
    const groc = state.amounts.groceries ?? 0;
    setFlag("groceries", groc > bench
      ? "Above the USDA " + state.plan + " plan for " + state.size.toLowerCase() + " (" + money(bench) + ")."
      : "Under the USDA " + state.plan + " benchmark (" + money(bench) + ").");
    const savePct = s.total > 0 ? s.save : 0;
    setFlag("savings", savePct < 10 && s.total > 0 ? "Under a 10% savings floor." : "");
  }
  function setFlag(id, text) {
    const n = document.getElementById("flag-" + id);
    if (n) n.textContent = text;
  }

  income.addEventListener("input", () => { state.income = Number(income.value) || 0; save(); drawOut(); });
  size.addEventListener("change", () => { state.size = size.value; save(); drawOut(); });
  plan.addEventListener("change", () => { state.plan = plan.value; save(); drawOut(); });
  reset.addEventListener("click", () => {
    state.income = HOUSEHOLD.takeHome;
    state.amounts = {};
    for (const c of CATEGORIES) state.amounts[c.id] = c.planned;
    state.size = "Family of 4"; state.plan = "moderate";
    income.value = state.income; size.value = state.size; plan.value = state.plan;
    save(); draw();
  });
  draw();
}

export function renderBills(root, state, save) {
  const head = el("section", "page-head");
  head.append(el("h2", null, "Bills — November 2026"));
  head.append(el("p", "lede",
    "Every fixed bill for the month, in due-date order. Mark one paid and the totals move — try it."));
  root.append(head);

  const panel = el("section", "panel");
  const summary = el("div", "bill-summary");
  panel.append(summary);
  const list = el("div", "bill-list");
  panel.append(list);
  root.append(panel);

  function draw() {
    const s = billsSummary(BILLS, state.paidBills);
    summary.replaceChildren();
    summary.append(
      el("span", null, "Bills total " + money(s.total)),
      el("span", null, "Paid " + money(s.paid) + " (" + s.paidCount + " of " + s.count + ")"),
      el("span", "due-text", "Still due " + money(s.due)),
    );
    list.replaceChildren();
    for (const b of [...BILLS].sort((a, b2) => a.due - b2.due)) {
      const paid = state.paidBills.has(b.id);
      const row = el("div", "bill-row" + (paid ? " is-paid" : ""));
      row.append(el("span", "bill-due", "Nov " + b.due));
      row.append(el("span", "bill-name", b.label));
      row.append(el("span", "bill-amount", money(b.amount)));
      const btn = el("button", "btn " + (paid ? "btn-quiet" : ""), paid ? "Undo" : "Mark paid");
      btn.type = "button";
      btn.addEventListener("click", () => {
        if (paid) state.paidBills.delete(b.id); else state.paidBills.add(b.id);
        save(); draw();
      });
      row.append(btn);
      list.append(row);
    }
  }
  draw();
}

export function renderGoals(root) {
  const head = el("section", "page-head");
  head.append(el("h2", null, "Savings goals"));
  head.append(el("p", "lede",
    "The " + money(800) + " a month from the savings line is split three ways. Months-to-goal is the amount left divided by the monthly contribution, rounded up — change nothing here, it is all worked out from the ledger."));
  root.append(head);

  const grid = el("section", "goal-grid");
  for (const g of GOALS) {
    const p = goalProgress(g);
    const card = el("article", "panel goal");
    card.append(el("h3", null, g.label));
    const big = el("p", "goal-big");
    big.append(el("strong", null, money(g.saved)), el("span", null, " of " + money(g.target)));
    card.append(big);
    card.append(bar(p.pct, ""));
    const meta = el("p", "goal-meta",
      p.pct + "% there · " + money(g.monthly) + "/mo · " + money(p.remaining) + " to go · about " + p.months + " months");
    card.append(meta);
    card.append(el("p", "goal-note", g.note));
    grid.append(card);
  }
  root.append(grid);
}

export function renderReference(root) {
  const head = el("section", "page-head");
  head.append(el("h2", null, "Real numbers"));
  head.append(el("p", "lede",
    "The published figures this site's example is built against. If a number on any page cannot be traced to this page, it should not be on the site."));
  root.append(head);

  const bls = el("section", "panel");
  bls.append(el("h3", null, "What the average U.S. household actually spends"));
  bls.append(el("p", null,
    "Bureau of Labor Statistics, Consumer Expenditures 2024: " + money(BLS_TOTAL.annual) +
    " a year, " + money(BLS_TOTAL.monthly) + " a month, per household."));
  const t1 = el("div", "ref-table");
  for (const r of BLS_TABLE) {
    const row = el("div", "ref-row");
    row.append(el("span", "ref-name", r.label), bar(r.share * 2.2, ""), el("span", "ref-val", money(r.monthly) + "/mo · " + r.share + "%"));
    t1.append(row);
  }
  bls.append(t1);
  root.append(bls);

  const usda = el("section", "panel");
  usda.append(el("h3", null, "What groceries should cost — USDA food plans"));
  usda.append(el("p", null, "Monthly cost of a nutritious diet at home, by household size and plan level (January 2025 release). The Planner checks your grocery line against these."));
  const t2 = el("div", "ref-grid");
  const hdr = el("div", "ref-grid-row ref-grid-head");
  for (const h of ["Household", "Thrifty", "Low-cost", "Moderate", "Liberal"]) hdr.append(el("span", null, h));
  t2.append(hdr);
  for (const r of USDA_PLANS) {
    const row = el("div", "ref-grid-row");
    row.append(el("span", null, r.size), el("span", null, money(r.thrifty)), el("span", null, money(r.low)),
      el("span", null, money(r.moderate)), el("span", null, money(r.liberal)));
    t2.append(row);
  }
  usda.append(t2);
  root.append(usda);

  const rules = el("section", "panel");
  rules.append(el("h3", null, "Two rules worth knowing"));
  rules.append(el("p", null,
    "Emergency fund: 3 to 6 months of spending. At the national average of " + money(BLS_TOTAL.monthly) +
    " a month that is " + money(BLS_TOTAL.monthly * 3) + " to " + money(BLS_TOTAL.monthly * 6) +
    " — which is why the Alvarez fund's first milestone is " + money(10000) + ", not the whole cushion at once."));
  rules.append(el("p", null,
    "The 50/30/20 rule is a starting split, not a law: with rent above 30% of pay, needs alone pass 50% for most families with children, and the honest fix is raising income or cutting wants — not pretending the split fits."));
  root.append(rules);

  const src = el("section", "panel");
  src.append(el("h3", null, "Sources"));
  const ul = el("ul", "sources");
  for (const s of SOURCES) ul.append(el("li", null, s));
  src.append(ul);
  root.append(src);
}

const CAT_LABEL = Object.fromEntries([...CATEGORIES.map((c) => [c.id, c.label]), ["income", "Income"]]);

export function renderTransactions(root, state, save) {
  const head = el("section", "page-head");
  head.append(el("h2", null, "Transactions — November 2026"));
  head.append(el("p", "lede",
    "Every entry behind the ledger. The seeded entries reconcile to the cent with The month page — " +
    "spending adds up to each category's spent figure, pay adds up to take-home. Add your own entry and the totals move."));
  root.append(head);

  const panel = el("section", "panel");
  const summary = el("div", "bill-summary");
  panel.append(summary);

  const controls = el("div", "tx-controls");
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Search transactions";
  search.setAttribute("aria-label", "Search transactions");
  controls.append(search);
  const pills = el("div", "tx-pills");
  controls.append(pills);
  panel.append(controls);

  const form = el("form", "tx-form");
  const fDay = document.createElement("input");
  fDay.type = "number"; fDay.min = "1"; fDay.max = "30"; fDay.value = String(HOUSEHOLD.dayOfMonth);
  fDay.setAttribute("aria-label", "Day of month");
  const fWhat = document.createElement("input");
  fWhat.type = "text"; fWhat.placeholder = "Description"; fWhat.required = true;
  fWhat.setAttribute("aria-label", "Description");
  const fCat = document.createElement("select");
  fCat.setAttribute("aria-label", "Category");
  for (const [id, label] of Object.entries(CAT_LABEL)) {
    const o = document.createElement("option");
    o.value = id; o.textContent = label;
    fCat.append(o);
  }
  const fAmt = document.createElement("input");
  fAmt.type = "number"; fAmt.min = "1"; fAmt.step = "1"; fAmt.placeholder = "Amount $"; fAmt.required = true;
  fAmt.setAttribute("aria-label", "Amount in dollars");
  const fBtn = el("button", "btn", "Add entry");
  fBtn.type = "submit";
  form.append(fDay, fWhat, fCat, fAmt, fBtn);
  panel.append(form);

  const table = el("div", "tx-table");
  panel.append(table);
  root.append(panel);

  let activeCat = "all";
  function all() { return [...TRANSACTIONS, ...state.added]; }

  function drawPills() {
    pills.replaceChildren();
    for (const [id, label] of [["all", "All"], ...Object.entries(CAT_LABEL)]) {
      const b = el("button", "pill" + (activeCat === id ? " pill-on" : ""), label);
      b.type = "button";
      b.addEventListener("click", () => { activeCat = id; drawPills(); drawTable(); });
      pills.append(b);
    }
  }

  function drawTable() {
    const s = txSums(all());
    summary.replaceChildren();
    summary.append(
      el("span", null, "In " + money(s.income)),
      el("span", null, "Out " + money(s.spent)),
      el("span", null, "Net " + (s.net >= 0 ? "+" : "") + money(s.net)),
      el("span", null, all().length + " entries"),
    );
    const q = search.value.trim().toLowerCase();
    const rows = all()
      .filter((t) => (activeCat === "all" || t.cat === activeCat) && (!q || t.what.toLowerCase().includes(q)))
      .sort((a, b) => b.day - a.day);
    table.replaceChildren();
    if (!rows.length) table.append(el("p", "ledger-note", "No entries match — try another category or search."));
    for (const t of rows) {
      const row = el("div", "tx-row");
      row.append(el("span", "bill-due", "Nov " + t.day));
      row.append(el("span", "tx-what", t.what));
      row.append(el("span", "tx-cat", CAT_LABEL[t.cat] || t.cat));
      row.append(el("span", "bill-amount" + (t.cat === "income" ? " in-text" : ""), (t.cat === "income" ? "+" : "−") + money(t.amount)));
      table.append(row);
    }
  }

  search.addEventListener("input", drawTable);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number(fAmt.value);
    if (!fWhat.value.trim() || !(amount > 0)) return;
    state.added.push({ day: Math.min(30, Math.max(1, Number(fDay.value) || 1)), what: fWhat.value.trim(), cat: fCat.value, amount });
    save();
    fWhat.value = ""; fAmt.value = "";
    drawTable();
  });
  drawPills();
  drawTable();
}
