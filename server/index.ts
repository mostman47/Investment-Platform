import express from 'express';
import cors from 'cors';
import yahooFinance from 'yahoo-finance2';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/stocks', async (req, res) => {
  const raw = req.query.symbols as string;
  if (!raw) return res.status(400).json({ error: 'symbols query param required' });

  const symbols = raw.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);

  try {
    const results = await Promise.all(
      symbols.map(async (symbol) => {
        try {
          const quote = await yahooFinance.quote(symbol);
          return {
            symbol: quote.symbol,
            name: quote.longName || quote.shortName || symbol,
            price: quote.regularMarketPrice ?? 0,
            change: quote.regularMarketChange ?? 0,
            changePercent: quote.regularMarketChangePercent ?? 0,
            volume: quote.regularMarketVolume ?? 0,
            marketCap: quote.marketCap ?? 0,
            fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh ?? 0,
            fiftyTwoWeekLow: quote.fiftyTwoWeekLow ?? 0,
            currency: quote.currency ?? 'USD',
            exchange: quote.fullExchangeName ?? '',
            lastUpdated: new Date().toISOString(),
          };
        } catch {
          return { symbol, name: symbol, price: 0, change: 0, changePercent: 0, error: true, lastUpdated: new Date().toISOString() };
        }
      })
    );
    res.json(results);
  } catch {
    res.status(500).json({ error: 'Failed to fetch stock data' });
  }
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`API running on port ${PORT}`));
