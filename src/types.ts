import { Type } from "@google/genai";

export interface Spill {
  id: string;
  content: string;
  vibes: number;
  timestamp: string;
  type: 'text' | 'image';
  imageUrl?: string;
}

export const INITIAL_SPILLS: Spill[] = [
  {
    id: '1',
    content: "I still look for your car in every parking lot.",
    timestamp: "2m ago",
    vibes: 124,
    type: 'text'
  },
  {
    id: '2',
    content: "I deleted your number but I still know it by heart.",
    timestamp: "5m ago",
    vibes: 88,
    type: 'text'
  },
  {
    id: '3',
    content: "Sometimes I pretend I'm in a movie just to feel something.",
    timestamp: "12m ago",
    vibes: 56,
    type: 'text'
  },
  {
    id: '4',
    content: "The moon looks like it's made of paper tonight.",
    timestamp: "20m ago",
    vibes: 241,
    type: 'image',
    imageUrl: "https://picsum.photos/seed/moon/400/400?grayscale"
  }
];
