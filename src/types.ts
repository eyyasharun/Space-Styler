export type WallId = 'north' | 'south' | 'east' | 'west' | 'floor' | 'ceiling';

export type RoomShape = 'square' | 'rectangle' | 'lshape' | 'custom';

export type WallPrint = 'none' | 'stripes' | 'dots' | 'brick' | 'chevron' | 'wood' | 'grid';

export interface WallStyles {
  north: string;
  south: string;
  east: string;
  west: string;
  floor: string;
  ceiling: string;
}

export interface WallPatterns {
  north: WallPrint;
  south: WallPrint;
  east: WallPrint;
  west: WallPrint;
  floor: WallPrint;
  ceiling: WallPrint;
}

export type FurnitureType = 'sofa' | 'chair' | 'table' | 'bed' | 'desk' | 'bookshelf' | 'plant' | 'lamp' | 'custom';

export interface FurnitureItem {
  id: string;
  name: string;
  type: FurnitureType;
  position: [number, number, number]; // [x, y, z]
  rotation: number; // rotation in radians around the Y axis
  color: string;
  customWidth?: number;  // For custom shape maker
  customDepth?: number;  // For custom shape maker
  customHeight?: number; // For custom shape maker
}

export interface ColorCategory {
  id: string;
  name: string;
  colors: { name: string; hex: string }[];
}

export const COLOR_CATEGORIES: ColorCategory[] = [
  {
    id: 'neutrals',
    name: 'Modern Neutrals',
    colors: [
      { name: 'Chalk White', hex: '#f8fafc' },
      { name: 'Warm Alabaster', hex: '#fafaf9' },
      { name: 'Desert Sand', hex: '#e7e5e4' },
      { name: 'Muted Taupe', hex: '#a8a29e' },
      { name: 'Charcoal Slate', hex: '#475569' },
      { name: 'Midnight Ink', hex: '#0f172a' },
    ]
  },
  {
    id: 'pastels',
    name: 'Serene Pastels',
    colors: [
      { name: 'Blush Pink', hex: '#fdf2f8' },
      { name: 'Sage Leaf', hex: '#f0fdf4' },
      { name: 'Lavender Mist', hex: '#faf5ff' },
      { name: 'Sky Drizzle', hex: '#f0f9ff' },
      { name: 'Peach Cream', hex: '#fff7ed' },
      { name: 'Mint Frost', hex: '#ecfdf5' },
    ]
  },
  {
    id: 'vibrants',
    name: 'Accent Vibrants',
    colors: [
      { name: 'Crimson Rose', hex: '#e11d48' },
      { name: 'Ultramarine Blue', hex: '#2563eb' },
      { name: 'Emerald Velvet', hex: '#059669' },
      { name: 'Mustard Honey', hex: '#d97706' },
      { name: 'Amethyst Purple', hex: '#7c3aed' },
      { name: 'Coral Sunrise', hex: '#f97316' },
    ]
  },
  {
    id: 'earthy',
    name: 'Earthy Warmth',
    colors: [
      { name: 'Burnt Terracotta', hex: '#9a3412' },
      { name: 'Moss Garden', hex: '#3f6212' },
      { name: 'Clay Canyon', hex: '#c2410c' },
      { name: 'Fawn Tan', hex: '#b45309' },
      { name: 'Golden Oak', hex: '#d97706' },
      { name: 'Walnut Bark', hex: '#451a03' },
    ]
  }
];

export const WALL_COLORS = {
  white: '#f8fafc',
  beige: '#fcf8f2',
  gray: '#64748b',
  black: '#1e293b',
  blue: '#3b82f6',
  green: '#10b981',
  brown: '#78350f',
};

export const DEFAULT_WALL_COLORS: WallStyles = {
  north: '#f8fafc',
  south: '#f8fafc',
  east: '#f8fafc',
  west: '#f8fafc',
  floor: '#d97706',    // golden oak color for the floor
  ceiling: '#fafaf9',
};

export const DEFAULT_WALL_PATTERNS: WallPatterns = {
  north: 'none',
  south: 'none',
  east: 'none',
  west: 'none',
  floor: 'none',
  ceiling: 'none',
};
