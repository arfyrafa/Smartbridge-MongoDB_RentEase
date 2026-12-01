import { createContext, useContext, useState, useCallback } from 'react';

const CurrencyContext = createContext(null);

// Approximate reference rate for display conversion (base values stored in IDR)
const IDR_PER_USD = 16000;

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem('rentease_currency');
    return saved === 'USD' ? 'USD' : 'IDR';
  });

  const changeCurrency = useCallback((next) => {
    const valid = next === 'USD' ? 'USD' : 'IDR';
    localStorage.setItem('rentease_currency', valid);
    setCurrency(valid);
  }, []);

  const formatPrice = useCallback(
    (amount) => {
      const num = Number(amount) || 0;
      if (currency === 'USD') {
        const usd = num / IDR_PER_USD;
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: usd >= 100 ? 0 : 2,
        }).format(usd);
      }
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
      }).format(num);
    },
    [currency]
  );

  return (
    <CurrencyContext.Provider value={{ currency, changeCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
};
