'use client';

import { createContext, useContext } from 'react';

interface MobileNavValue {
  openMobileNav: () => void;
}

/** Lets pages render their own TopBar while still driving the shell's drawer. */
export const MobileNavContext = createContext<MobileNavValue>({ openMobileNav: () => {} });

export const useMobileNav = () => useContext(MobileNavContext);
