export const cats = [
  "Grocery Run",
  "Around the House",
  "Automobiles",
  "Fast Food",
  "Back in My Day",
  "Technology",
  "Ridiculous Real Estate",
  "Rich People Problems",
  "Auction Insanity",
  "Toys & Collectibles",
  "Travel & Experiences",
  "Farm & Country",
  "Hollywood History",
  "Historical Purchases",
  "Somebody Paid WHAT?!",
];
export const modes = [
  "Quick Cash",
  "Game Night",
  "High Rollers",
  "Family Receipts",
  "Custom Game",
  "Endless Shopping",
];
export const specials = [
  "Higher or Lower",
  "Which Costs More?",
  "Mystery Box",
  "Back in My Day",
  "Shopping Cart",
];
export const defaults = {
  mode: modes[1],
  seconds: 25,
  count: 15,
  cats: cats.map((_, i) => i),
  specials,
  roast: false,
};
export const usd = (v: number) =>
  (v / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: v % 100 ? 2 : 0,
  });
export type Item = {
  name: string;
  info: string;
  price: number;
  c: number;
  fact: string;
  url: string;
  source: string;
  icon: string;
  photo?: string;
  inflationUrl?: string;
};
export type Receipt = Item & { owner: string; show: boolean; id: string };
export type Bid = { id: string; v: number; mult: number; bet: number };
export type Result = Bid & { points: number; diff: number; rank: number };
export function score(bids: Bid[], target: number, type: string) {
  const binary = specials.slice(0, 2).includes(type);
  const rows = bids.map((b) => ({ ...b, diff: Math.abs(b.v - target) }));
  return rows.map((b) => {
    const rank = 1 + rows.filter((x) => x.diff < b.diff).length;
    const bonus =
      b.diff === 0
        ? 1000
        : b.diff * 100 <= target
          ? 500
          : b.diff * 20 <= target
            ? 250
            : b.diff * 10 <= target
              ? 100
              : 0;
    const points =
      type === "Family Receipt"
        ? 0
        : binary
          ? b.diff
            ? 0
            : 500
          : type === "Grand Finale"
            ? rank === 1
              ? 2000 + b.bet
              : -b.bet
            : (([0, 1000, 500, 250][rank] || 0) + bonus) * b.mult;
    return { ...b, rank, points };
  });
}
