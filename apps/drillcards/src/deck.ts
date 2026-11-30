import defaultDeckData from './decks/default.json';

export interface Card {
  front: string;
  back: string;
}

export interface Deck {
  id: string;
  title: string;
  cards: Card[];
}

export const DECKS: Deck[] = [
  defaultDeckData as Deck,
];
