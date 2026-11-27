// Ledger & Larder — logic.js
// Pure budget maths. No DOM here; views.js renders what these functions say.

export function money(n) {
  const r = Math.round(n);
  return (r < 0 ? "-$" : "$") + Math.abs(r).toLocaleString("en-US");
}

export function sum(rows, key) {
  return rows.reduce((t, r) => t + r[key], 0);
}

export function spentPct(cat) {
  if (cat.planned <= 0) return 0;
  return Math.round((cat.spent / cat.planned) * 100);
}

export function monthTotals(categories, takeHome) {
  const planned = sum(categories, "planned");
  const spent = sum(categories, "spent");
  return {
    planned,
    spent,
    leftToSpend: planned - spent,
    unallocated: takeHome - planned,
    savingsRate: takeHome > 0 ? Math.round(((categories.find((c) => c.id === "savings")?.spent ?? 0) / takeHome) * 1000) / 10 : 0,
  };
}

// Pace check: by day D of a month, a flexible category "should" be near
// D/days spent. Fixed lines (rent, savings transfers) are paid in full on
// their day, so they only flag when they go over plan.
export function paceState(cat, dayOfMonth, daysInMonth) {
  if (cat.spent > cat.planned) return "over";
  if (cat.fixed) return "ok";
  const expected = dayOfMonth / daysInMonth;
  const actual = cat.planned > 0 ? cat.spent / cat.planned : 0;
  if (actual > expected + 0.08) return "fast";
  return "ok";
}

export function billsSummary(bills, paidIds) {
  const isPaid = (b) => paidIds.has(b.id);
  const total = sum(bills, "amount");
  const paid = bills.filter(isPaid).reduce((t, b) => t + b.amount, 0);
  return { total, paid, due: total - paid, paidCount: bills.filter(isPaid).length, count: bills.length };
}

export function goalProgress(goal) {
  const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const remaining = Math.max(0, goal.target - goal.saved);
  const months = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : Infinity;
  return { pct, remaining, months };
}

// 50/30/20 check over a plan: rows of {kind, planned}.
export function splitCheck(rows) {
  const total = sum(rows, "planned");
  const part = (kind) => rows.filter((r) => r.kind === kind).reduce((t, r) => t + r.planned, 0);
  const pct = (v) => (total > 0 ? Math.round((v / total) * 1000) / 10 : 0);
  return {
    total,
    needs: pct(part("need")),
    wants: pct(part("want")),
    save: pct(part("save")),
    targets: { needs: 50, wants: 30, save: 20 },
  };
}

export function groceryBenchmark(usdaPlans, sizeLabel, planKey) {
  const row = usdaPlans.find((r) => r.size === sizeLabel);
  return row ? row[planKey] : 0;
}

// Transaction reconciliation: income total, spending total, and the
// per-category spending totals a transaction list adds up to.
export function txSums(transactions) {
  const perCat = {};
  let income = 0;
  let spent = 0;
  for (const t of transactions) {
    if (t.cat === "income") income += t.amount;
    else {
      spent += t.amount;
      perCat[t.cat] = (perCat[t.cat] || 0) + t.amount;
    }
  }
  return { income, spent, net: income - spent, perCat };
}

// Donut geometry: rows of {id, value} -> slices with angles in degrees,
// starting at the top (-90) and running clockwise by share of the total.
export function donutSlices(rows) {
  const total = rows.reduce((t, r) => t + r.value, 0);
  let acc = -90;
  return rows.map((r) => {
    const sweep = total > 0 ? (r.value / total) * 360 : 0;
    const slice = { id: r.id, value: r.value, from: acc, to: acc + sweep, share: total > 0 ? r.value / total : 0 };
    acc += sweep;
    return slice;
  });
}
