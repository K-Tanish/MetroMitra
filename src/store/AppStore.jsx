import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'pune_metro_rewards_store_v1';

const defaultState = {
  stations: [],
  riders: [],
  trips: [],
  offers: [],
  redemptions: [],
  campaigns: [],
  selectedRiderId: null,
};

const AppStoreContext = createContext(null);

export function AppStoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...defaultState, ...JSON.parse(saved) };
      }
    } catch (err) {
      console.warn('Failed to load state from localStorage:', err);
    }
    return defaultState;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Failed to persist state to localStorage:', err);
    }
  }, [state]);

  const setSelectedRiderId = (riderId) => {
    setState((prev) => ({ ...prev, selectedRiderId: riderId }));
  };

  const resetStore = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
  };

  return (
    <AppStoreContext.Provider
      value={{
        state,
        setState,
        setSelectedRiderId,
        resetStore,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used within an AppStoreProvider');
  }
  return ctx;
}
