import { createContext } from 'react';
import type { Keepsake } from '@/lib/keepsake';

type AlbumActions = {
  keys: Set<string>;
  open: (id?: string) => void;
  save: (card: Keepsake) => Promise<void>;
};
export const Album = createContext<AlbumActions | null>(null);
export type Repeat = (card: Keepsake) => void;
export const failed = 'Couldn’t save in this browser. Check your storage settings or download a copy.';
