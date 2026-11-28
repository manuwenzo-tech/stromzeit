import type { CSSProperties } from 'react';

/** Staggered entrance animation: each card fades in 80 ms after the previous one. */
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties;
