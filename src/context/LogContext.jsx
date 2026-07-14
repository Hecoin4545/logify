import { createContext, useContext, useState } from 'react';

const LogContext = createContext();

export const useLogContext = () => useContext(LogContext);

export const LogProvider = ({ children }) => {
  const [logData, setLogData] = useState({
    dayNumber: '',
    date: new Date().toISOString().split('T')[0],
    quote: '',
    dailyGoal: 10,
    streak: 0,
    productivity: 0,
    activities: []
  });

  const [theme, setTheme] = useState({
    name: 'Vercel Dark',
    background: 'bg-[#000000]',
    cardBg: 'bg-[#111111]',
    textColor: 'text-white',
    accent: '#0070f3',
    font: 'Inter',
    radius: 'rounded-2xl',
    border: 'border-[#333333]',
    customBg: '' // user uploaded background image URL
  });

  return (
    <LogContext.Provider value={{ logData, setLogData, theme, setTheme }}>
      {children}
    </LogContext.Provider>
  );
};
