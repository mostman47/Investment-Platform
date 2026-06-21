import { useState } from 'react';
import { RotateCw, TrendingUp, TrendingDown, Search, Plus, X } from 'lucide-react';
import { StockData, Holding } from '../types';

interface StockListProps {
  stocks: StockData[];
  holdings: Holding[];
  isRefreshing: boolean;
  onRefresh: () => void;
  onAddHolding: (holding: Holding) => void;
  onRemoveHolding: (symbol: string) => void;
}

function fmt(n: number, decimals = 2) {
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function fmtMarketCap(n: number) {
  if (n >= 1e12) return `${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `${(n / 1e6).toFixed(2)}M`;
  return `${n}`;
}

export default function StockList({ stocks, holdings, isRefreshing, onRefresh, onAddHolding, onRemoveHolding }: StockListProps) {
  const [search, setSearch] = useState('');
  const [addForm, setAddForm] = useState<{ symbol: string; shares: string; avgCost: string } | null>(null);
  const [formError, setFormError] = useState('');

  const filtered = stocks.filter(s =>
    s.symbol.toLowerCase().includes(search.toLowerCase()) ||
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalValue = stocks.reduce((acc, s) => {
    const holding = holdings.find(h => h.symbol === s.symbol);
    return acc + (holding ? s.price * holding.shares : 0);
  }, 0);

  const totalCost = holdings.reduce((acc, h) => acc + h.shares * h.avgCost, 0);
  const totalGain = totalValue - totalCost;
  const totalGainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

  function submitAdd() {
    if (!addForm) return;
    const symbol = addForm.symbol.trim().toUpperCase();
    const shares = parseFloat(addForm.shares);
    const avgCost = parseFloat(addForm.avgCost);
    if (!symbol) return setFormError('Symbol required');
    if (isNaN(shares) || shares <= 0) return setFormError('Enter valid shares');
    if (isNaN(avgCost) || avgCost <= 0) return setFormError('Enter valid cost');
    onAddHolding({ symbol, shares, avgCost });
    setAddForm(null);
    setFormError('');
  }

  return (
    <div className="w-full">
      {holdings.length > 0 && (
        <div className="flex gap-8 mb-8 px-1">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Portfolio Value</p>
            <p className="text-2xl font-semibold tracking-tight">${fmt(totalValue)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Total Return</p>
            <p className={`text-2xl font-semibold tracking-tight ${totalGain >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {totalGain >= 0 ? '+' : ''}${fmt(Math.abs(totalGain))}
              <span className="text-sm font-normal ml-1.5 opacity-70">({totalGain >= 0 ? '+' : ''}{fmt(totalGainPct)}%)</span>
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search..."
            className="pl-8 pr-4 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 w-48"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-1.5 text-gray-400 hover:text-gray-700 transition-colors disabled:opacity-40"
            title="Refresh prices"
          >
            <RotateCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setAddForm({ symbol: '', shares: '', avgCost: '' })}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Plus size={14} />
            Add holding
          </button>
        </div>
      </div>

      {addForm && (
        <div className="mb-4 p-4 border border-gray-200 rounded-xl bg-gray-50">
          <p className="text-sm font-medium mb-3">Add Holding</p>
          <div className="flex gap-3 items-end flex-wrap">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Symbol</label>
              <input
                autoFocus
                value={addForm.symbol}
                onChange={e => setAddForm(a => a && ({ ...a, symbol: e.target.value }))}
                placeholder="e.g. AAPL"
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 w-28 bg-white uppercase"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Shares</label>
              <input
                type="number"
                value={addForm.shares}
                onChange={e => setAddForm(a => a && ({ ...a, shares: e.target.value }))}
                placeholder="10"
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 w-24 bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Avg Cost</label>
              <input
                type="number"
                value={addForm.avgCost}
                onChange={e => setAddForm(a => a && ({ ...a, avgCost: e.target.value }))}
                placeholder="150.00"
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 w-28 bg-white"
              />
            </div>
            <button onClick={submitAdd} className="px-4 py-1.5 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700">
              Add
            </button>
            <button onClick={() => { setAddForm(null); setFormError(''); }} className="px-4 py-1.5 text-sm text-gray-500 hover:text-gray-800">
              Cancel
            </button>
          </div>
          {formError && <p className="text-xs text-red-500 mt-2">{formError}</p>}
        </div>
      )}

      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 tracking-wide">Symbol</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 tracking-wide">Price</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 tracking-wide">Change</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 tracking-wide hidden md:table-cell">Mkt Cap</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 tracking-wide hidden lg:table-cell">52W Range</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 tracking-wide">Shares</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 tracking-wide">Value</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 tracking-wide">P&L</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center py-12 text-gray-400 text-sm">
                  {stocks.length === 0 ? 'Add a holding to get started' : 'No results'}
                </td>
              </tr>
            )}
            {filtered.map(stock => {
              const holding = holdings.find(h => h.symbol === stock.symbol);
              const value = holding ? stock.price * holding.shares : null;
              const cost = holding ? holding.avgCost * holding.shares : null;
              const pnl = value !== null && cost !== null ? value - cost : null;
              const pnlPct = cost && cost > 0 && pnl !== null ? (pnl / cost) * 100 : null;
              const isUp = stock.changePercent >= 0;
              const range52w = stock.fiftyTwoWeekHigh && stock.fiftyTwoWeekLow
                ? ((stock.price - stock.fiftyTwoWeekLow) / (stock.fiftyTwoWeekHigh - stock.fiftyTwoWeekLow)) * 100
                : null;

              return (
                <tr key={stock.symbol} className="hover:bg-gray-50/60 transition-colors group">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-[9px] font-bold text-gray-600 shrink-0">
                        {stock.symbol.replace('.TO', '').slice(0, 3)}
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">{stock.symbol}</span>
                        <span className="block text-xs text-gray-400 truncate max-w-[160px]">{stock.name}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-medium">
                    {stock.currency === 'CAD' ? 'C$' : '$'}{fmt(stock.price)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${isUp ? 'text-emerald-600' : 'text-red-500'}`}>
                      {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      {isUp ? '+' : ''}{fmt(stock.changePercent)}%
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right text-gray-400 font-mono text-xs hidden md:table-cell">
                    {stock.marketCap ? fmtMarketCap(stock.marketCap) : '—'}
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    {range52w !== null ? (
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-xs text-gray-400 font-mono">{fmt(range52w, 0)}%</span>
                        <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gray-400 rounded-full" style={{ width: `${Math.min(100, Math.max(0, range52w))}%` }} />
                        </div>
                      </div>
                    ) : <span className="text-gray-300 text-right block">—</span>}
                  </td>
                  <td className="px-4 py-3.5 text-right text-gray-500 font-mono text-xs">
                    {holding ? fmt(holding.shares, holding.shares % 1 === 0 ? 0 : 2) : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-medium text-gray-900">
                    {value !== null ? `$${fmt(value)}` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {pnl !== null && pnlPct !== null ? (
                      <div>
                        <span className={`font-mono text-sm font-medium ${pnl >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                          {pnl >= 0 ? '+' : ''}${fmt(Math.abs(pnl))}
                        </span>
                        <span className={`block text-xs ${pnl >= 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                          {pnl >= 0 ? '+' : ''}{fmt(pnlPct)}%
                        </span>
                      </div>
                    ) : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => onRemoveHolding(stock.symbol)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 transition-all rounded"
                      title="Remove"
                    >
                      <X size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {stocks.length > 0 && (
        <p className="text-xs text-gray-300 mt-3 text-right">
          Last updated {new Date(stocks[0]?.lastUpdated).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
