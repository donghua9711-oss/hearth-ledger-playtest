// Hearth & Ledger — data.js
// Every figure on this site is either (a) the worked-example household's own
// budget, clearly labelled as an example, or (b) a published benchmark from
// the U.S. Bureau of Labor Statistics or the USDA, named in SOURCES below.

export const HOUSEHOLD = {
  name: "The Alvarez household",
  members: "2 adults + 2 kids (ages 7 and 10)",
  month: "November 2026",
  dayOfMonth: 24,
  daysInMonth: 30,
  takeHome: 6550,
};

// kind: "need" | "want" | "save" — drives the 50/30/20 check in the planner.
// benchmark: a plain-English note comparing the line with a published figure.
export const CATEGORIES = [
  { id: "housing", label: "Rent & housing", kind: "need", fixed: true, planned: 1850, spent: 1850,
    benchmark: "The average U.S. household spends $2,189/mo on housing (BLS 2024) — this rent sits below it." },
  { id: "utilities", label: "Utilities & phone", kind: "need", planned: 310, spent: 285,
    benchmark: "BLS counts $395/mo for utilities, fuels and public services alone." },
  { id: "groceries", label: "Groceries", kind: "need", planned: 1230, spent: 1090,
    benchmark: "USDA's moderate food plan for a family of four is $1,328/mo — this budget runs under it." },
  { id: "dining", label: "Dining out", kind: "want", planned: 260, spent: 285,
    benchmark: "The average household spends $329/mo eating out (BLS 2024) — and this line is already over plan." },
  { id: "transport", label: "Transport", kind: "need", planned: 890, spent: 812,
    benchmark: "Transport averages $1,110/mo nationally (BLS 2024), car payment, fuel and insurance included." },
  { id: "health", label: "Healthcare", kind: "need", planned: 340, spent: 210,
    benchmark: "Healthcare averages $516/mo per household (BLS 2024)." },
  { id: "kids", label: "Kids & school", kind: "need", planned: 280, spent: 244,
    benchmark: "School lunches, supplies and activities for two children." },
  { id: "fun", label: "Fun & subscriptions", kind: "want", planned: 190, spent: 171,
    benchmark: "Entertainment averages $301/mo (BLS 2024) — this household keeps it leaner." },
  { id: "care", label: "Clothing & care", kind: "want", planned: 210, spent: 132,
    benchmark: "Apparel averages $167/mo and personal care $82/mo (BLS 2024)." },
  { id: "savings", label: "Savings & goals", kind: "save", fixed: true, planned: 800, spent: 800,
    benchmark: "12.2% of take-home pay — above the 10% floor most planners suggest." },
  { id: "buffer", label: "Buffer & misc.", kind: "need", planned: 190, spent: 96,
    benchmark: "The line that absorbs surprises so the others don't have to." },
];

export const BILLS = [
  { id: "rent", label: "Rent", amount: 1850, due: 1, paid: true },
  { id: "electric", label: "Electric bill", amount: 148, due: 9, paid: true },
  { id: "water", label: "Water & sewer", amount: 62, due: 14, paid: true },
  { id: "internet", label: "Internet", amount: 75, due: 18, paid: true },
  { id: "carins", label: "Car insurance", amount: 164, due: 21, paid: true },
  { id: "phone", label: "Phone plan", amount: 96, due: 25, paid: false },
  { id: "carpay", label: "Car payment", amount: 389, due: 27, paid: false },
  { id: "streaming", label: "Streaming bundle", amount: 34, due: 28, paid: false },
];

export const GOALS = [
  { id: "emergency", label: "Emergency fund", target: 10000, saved: 6400, monthly: 400,
    note: "Goal: 3 months of this household's spending ($6,550 × 3 = $19,650 is the full cushion; $10,000 is the first milestone)." },
  { id: "vacation", label: "Summer road trip", target: 2400, saved: 950, monthly: 150,
    note: "Fuel, two motel stops and park passes for four, priced from last year's trip." },
  { id: "car", label: "Next car fund", target: 6000, saved: 1200, monthly: 250,
    note: "A reliable used car in cash, so the next one carries no payment." },
];

// BLS Consumer Expenditures 2024 — average household, monthly (annual ÷ 12).
export const BLS_TABLE = [
  { label: "Housing", monthly: 2189, share: 33.4 },
  { label: "Transportation", monthly: 1110, share: 17.0 },
  { label: "Food (all)", monthly: 847, share: 12.9 },
  { label: "— groceries (food at home)", monthly: 519, share: 7.9 },
  { label: "— dining out (food away)", monthly: 329, share: 5.0 },
  { label: "Insurance & pensions", monthly: 816, share: 12.5 },
  { label: "Healthcare", monthly: 516, share: 7.9 },
  { label: "Entertainment", monthly: 301, share: 4.6 },
  { label: "Apparel", monthly: 167, share: 2.5 },
  { label: "Personal care", monthly: 82, share: 1.2 },
  { label: "Everything else", monthly: 517, share: 7.9 },
];
export const BLS_TOTAL = { monthly: 6545, annual: 78535 };

// USDA Food Plans — Cost of Food at Home, January 2025 release, monthly.
export const USDA_PLANS = [
  { size: "1 adult", thrifty: 371, low: 366, moderate: 459, liberal: 558 },
  { size: "2 adults", thrifty: 612, low: 628, moderate: 775, liberal: 963 },
  { size: "Family of 4", thrifty: 993, low: 1076, moderate: 1328, liberal: 1606 },
  { size: "Family of 6", thrifty: 1416, low: 1479, moderate: 1829, liberal: 2196 },
];

export const SOURCES = [
  "U.S. Bureau of Labor Statistics, Consumer Expenditures 2024 (released December 2025) — average household spent $78,535 in 2024.",
  "USDA Food and Nutrition Service, Official USDA Food Plans: Cost of Food at Home, January 2025 release.",
  "The 50/30/20 rule (50% needs, 30% wants, 20% savings) is the widely used starting split popularised by Senator Elizabeth Warren's 'All Your Worth'.",
  "The Alvarez figures are a worked example built for this site, set close to the published averages so the tools can be tried on realistic numbers.",
];
