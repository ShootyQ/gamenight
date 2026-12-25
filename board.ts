export type Card = { q: string; a: string };
export type Category = { name: string; cards: Card[] };
export type Board = { categories: Category[]; final: Card & { name: string } };
import { library, finals } from "./library";
export const starter: Board = {
  categories: [21, 22, 18, 23, 24, 25].map((i) => library[i]),
  final: finals[0],
};
