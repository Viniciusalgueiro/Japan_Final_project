'use client';

import { createContext, useState, useMemo, useContext, ReactNode } from 'react';

interface TimerContextType {
  isTimerActive: boolean;
  setIsTimerActive: (isActive: boolean) => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export function TimerProvider({ children }: { children: ReactNode }) {
  const [isTimerActive, setIsTimerActive] = useState(false);

  const contextValue = useMemo(() => ({
    isTimerActive,
    setIsTimerActive,
  }), [isTimerActive]);

  return (
    <TimerContext.Provider value={contextValue}>
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error('useTimer must be used within a TimerProvider');
  }
  return context;
}
