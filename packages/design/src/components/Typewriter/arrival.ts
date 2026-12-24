import { createContext } from 'react';

/** Where the page stands while the envelope opens on it (AgeGate). */
export type Arrival = 'hidden' | 'arriving' | 'settled';

export const ArrivalContext = createContext<Arrival>('settled');
