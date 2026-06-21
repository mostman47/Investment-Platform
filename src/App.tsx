import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import StockList from './components/StockList';
import { StockData, Holding } from './types';
import { fetchStocks } from './services/stockService';

const DEFAULT_HOLDINGS: Holding[] = [
  { symbol: 'AAPL',    shares: 10, avgCost: 178.50 },
  { symbol: 'MSFT',    shares: 5,  avgCost: 380.00 },
  { symbol: 'SHOP.TO', shares: 20, avgCost: 110.00 },
  { symbol: 'NVDA',    shares: 8,  avgCost: 95.00  },
  { symbol: 'CNQ.TO',  shares: 50, avgCost: 38.20  },
];

const STORAGE_KEY = 'investment_platform_holdings';

function loadHoldings(): Holding[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_HOLDINGS;
  } catch {
    return DEFAULT_HOLDINGS;
  }
}

export default function App() {
  const [holdings, setHoldings] = useState<Holding[]>(loadHoldings);
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const symbols = holdings.map(h => h.symbol);

  const refresh = useCallback(async () => {
    if (symbols.length === 0) { setStocks([]); return; }
    setIsRefreshing(true);
    try {
      const data = await fetchStocks(symbols);
      setStocks(data);
      setLastRefresh(new Date());
    } finally {
      setIsRefreshing(false);
    }
  }, [symbols.join(',')]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(holdings));
  }, [holdings]);

  function addHolding(h: Holding) {
    setHoldings(prev => {
      const existing = prev.findIndex(p => p.symbol === h.symbol);
      if (existing >= 0) {
        const next = [...prev];
        next[existing] = h;
        return next;
      }
      return [...prev, h];
    });
  }

  function removeHolding(symbol: string) {
    setHoldings(prev => prev.filter(h => h.symbol !== symbol));
    setStocks(prev => prev.filter(s => s.symbol !== symbol));
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900 tracking-tight">Investment Platform</span>
            <span className="text-gray-300 text-sm">/</span>
            <span className="text-sm text-gray-400">Portfolio</span>
          </div>
          <div className="flex items-center gap-4">
            {lastRefresh && (
              <span className="text-xs text-gray-300 hidden sm:block">
                Updated {lastRefresh.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={refresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 transition-colors disabled:opacity-40"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Holdings</h1>
          <p className="text-sm text-gray-400 mt-1">Track your Wealthsimple positions with live market data</p>
        </div>
        <StockList
          stocks={stocks}
          holdings={holdings}
          isRefreshing={isRefreshing}
          onRefresh={refresh}
          onAddHolding={addHolding}
          onRemoveHolding={removeHolding}
        />
      </main>

      <footer className="border-t border-gray-50 mt-20">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <span className="text-xs text-gray-300">Investment Platform</span>
          <span className="text-xs text-gray-300">Prices via Yahoo Finance · Not financial advice</span>
        </div>
      </footer>
    </div>
  );
}
