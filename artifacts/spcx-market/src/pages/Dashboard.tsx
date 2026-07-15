import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'wouter';
import { useGetSpcxQuote } from '@workspace/api-client-react';
import { TrendingUp, TrendingDown, Activity, Wifi, Coins, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import logo from '@assets/logo_1784064009733.png';

const TIMEFRAMES = ['Live', '1D', '1W', '1M', '3M', '1Y', '5Y'] as const;
type Timeframe = typeof TIMEFRAMES[number];

function seedHistory(basePrice: number, count: number): number[] {
  const history: number[] = [];
  let p = basePrice;
  for (let i = 0; i < count; i++) {
    const drift = (basePrice - p) * 0.001;
    p = Math.max(basePrice * 0.92, Math.min(basePrice * 1.08, p + drift + (Math.random() - 0.5) * 0.22));
    history.push(parseFloat(p.toFixed(2)));
  }
  return history;
}

function formatBig(n: number): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  return n.toLocaleString();
}

function formatVol(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  return n.toLocaleString();
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<Timeframe>('Live');
  const [priceHistory, setPriceHistory] = useState<number[]>(() => seedHistory(147.62, 80));
  const prevPriceRef = useRef<number>(147.62);
  const { user, logout } = useAuth();

  const { data: quote, isLoading } = useGetSpcxQuote({
    query: { refetchInterval: 5000, staleTime: 0 },
  });

  useEffect(() => {
    if (quote?.price && quote.price !== prevPriceRef.current) {
      prevPriceRef.current = quote.price;
      setPriceHistory(prev => [...prev.slice(-79), quote.price]);
    }
  }, [quote?.price]);

  const chartPoints = useMemo(() => {
    if (priceHistory.length < 2) return '';
    const min = Math.min(...priceHistory);
    const max = Math.max(...priceHistory);
    const range = max - min || 1;
    const W = 1000;
    const H = 260;
    const pad = 14;
    return priceHistory
      .map((p, i) => {
        const x = (i / (priceHistory.length - 1)) * W;
        const y = H - pad - ((p - min) / range) * (H - 2 * pad);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [priceHistory]);

  const areaPoints = useMemo(() => {
    if (!chartPoints) return '';
    const last = priceHistory[priceHistory.length - 1];
    const min = Math.min(...priceHistory);
    const max = Math.max(...priceHistory);
    const range = max - min || 1;
    const H = 260;
    const pad = 14;
    const endY = H - pad - ((last - min) / range) * (H - 2 * pad);
    return `${chartPoints} 1000,${(H - pad).toFixed(1)} 0,${(H - pad).toFixed(1)}`;
  }, [chartPoints, priceHistory]);

  const price = quote?.price ?? priceHistory[priceHistory.length - 1];
  const change = quote?.change ?? 0;
  const changePercent = quote?.changePercent ?? 0;
  const isPositive = change >= 0;
  const lineColor = isPositive ? '#22c55e' : '#ef4444';

  // Portfolio value = tokens × price
  const tokenBalance = user?.tokenBalance ?? 0;
  const portfolioValue = tokenBalance * price;

  const stats = [
    { label: '24h Vol', value: quote ? formatVol(quote.volume) : '25.69M' },
    { label: 'Mkt Cap', value: quote ? formatBig(quote.marketCap) : '$1.92T' },
    { label: 'Bid', value: quote ? `$${quote.bid.toFixed(2)}` : '$147.63' },
    { label: 'Ask', value: quote ? `$${quote.ask.toFixed(2)}` : '$147.72' },
    { label: 'Day Range', value: quote ? `$${quote.dayLow.toFixed(2)} – $${quote.dayHigh.toFixed(2)}` : '$147.36 – $158.93' },
    { label: '52W High', value: quote ? `$${quote.weekHigh52.toFixed(2)}` : '$178.45' },
    { label: '52W Low', value: quote ? `$${quote.weekLow52.toFixed(2)}` : '$135.00' },
    { label: 'P/E Ratio', value: '—' },
    { label: 'Avg Vol (30D)', value: quote ? formatVol(quote.avgVolume30d) : '25.69M' },
    { label: 'Shares Out', value: quote ? formatVol(quote.sharesOut) : '13.00B' },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-[#09090b] text-white font-sans">

      {/* ── Navbar ─────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-30 border-b border-white/8 bg-black/70 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <img src={logo} alt="SPCX Market" className="h-4 cursor-pointer opacity-70 hover:opacity-100 transition-opacity" />
            </Link>
            <span className="text-white/20">|</span>
            <span className="text-[11px] font-mono tracking-[0.18em] text-white/50 uppercase">Markets</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-white/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
            LIVE
            <span className="text-white/20 ml-2">NASDAQ</span>
          </div>
          {/* User actions — no admin link visible here */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link href="/settings">
                  <span className="text-[11px] font-mono tracking-widest text-white/50 hover:text-white/90 transition-colors cursor-pointer hidden sm:block">
                    {user.name ?? user.email.split('@')[0]}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="text-white/30 hover:text-white/70 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link href="/signin" className="text-[11px] font-mono tracking-widest text-white/30 hover:text-white/70 transition-colors">
                SIGN IN →
              </Link>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-5 py-6 space-y-6">

        {/* ── Portfolio Card ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 bg-zinc-950 border border-white/8 rounded-xl p-5">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] font-bold tracking-widest uppercase text-white/35">
                {user ? `${user.name ?? user.email}'s Portfolio` : 'My Portfolio'}
              </p>
              {!user && (
                <Link href="/signin">
                  <span className="text-[10px] text-[#f97316] hover:underline cursor-pointer">Sign in to view</span>
                </Link>
              )}
            </div>
            <div className="text-4xl font-bold tabular-nums tracking-tight">
              ${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-white/40">
                <Coins className="w-3 h-3 text-[#f97316]" />
                <span className="font-mono">{tokenBalance.toLocaleString()} SPCX</span>
              </div>
              {tokenBalance === 0 && (
                <Link href="/deposit">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#f97316]/70 hover:text-[#f97316] transition-colors border border-[#f97316]/30 px-2 py-0.5 cursor-pointer">
                    + Deposit
                  </span>
                </Link>
              )}
            </div>
          </div>
          <div className="bg-zinc-950 border border-white/8 rounded-xl p-5 flex flex-col justify-between">
            <p className="text-[10px] font-bold tracking-widest uppercase text-white/35 mb-1">Cost Basis</p>
            <div className="text-2xl font-bold tabular-nums">$0.00</div>
            <p className="text-xs text-white/25 mt-1">No positions held</p>
          </div>
        </div>

        {/* ── Ticker Header ──────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-sm font-bold tracking-widest text-white">SPCX</span>
            <span className="text-xs text-white/30">• NASDAQ • USD</span>
            {isLoading && <Activity className="w-3 h-3 text-white/30 animate-pulse" />}
          </div>

          <div className="flex items-end gap-4 flex-wrap">
            <div className="text-6xl font-semibold tracking-tighter tabular-nums transition-all duration-300">
              ${price.toFixed(2)}
            </div>
            <div className={`flex items-center gap-1.5 mb-1.5 text-base font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span>{isPositive ? '+' : ''}{change.toFixed(2)}</span>
              <span className="text-sm opacity-80">({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)</span>
              <span className="text-white/30 font-normal text-sm ml-1">Today</span>
            </div>
          </div>
        </div>

        {/* ── Timeframe Tabs ──────────────────────────────────────── */}
        <div className="border-b border-white/8 overflow-x-auto">
          <div className="flex gap-1 min-w-max pb-0">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                onClick={() => setActiveTab(tf)}
                className={`px-3 py-2.5 text-xs font-semibold tracking-wider transition-colors relative whitespace-nowrap ${
                  activeTab === tf ? 'text-white' : 'text-white/35 hover:text-white/70'
                }`}
              >
                {tf === 'Live' && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Live
                  </span>
                )}
                {tf !== 'Live' && tf}
                {activeTab === tf && (
                  <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#f97316]"></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Chart ─────────────────────────────────────────────── */}
        <div className="relative rounded-xl overflow-hidden border border-white/8 bg-zinc-950">
          <svg
            viewBox="0 0 1000 260"
            preserveAspectRatio="none"
            className="w-full"
            style={{ height: 260, display: 'block' }}
          >
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={lineColor} stopOpacity="0.2" />
                <stop offset="100%" stopColor={lineColor} stopOpacity="0.01" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {areaPoints && <polygon points={areaPoints} fill="url(#areaGrad)" />}
            {chartPoints && (
              <polyline
                points={chartPoints}
                fill="none"
                stroke={lineColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#glow)"
              />
            )}
          </svg>
          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none"></div>
        </div>

        {/* ── Key Market Stats ─────────────────────────────────── */}
        <div>
          <h2 className="text-sm font-semibold tracking-widest uppercase text-white/60 mb-4">Key Market Stats</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {stats.map(({ label, value }) => (
              <div key={label} className="bg-zinc-950 border border-white/5 rounded-xl p-4">
                <div className="text-[10px] text-white/40 uppercase tracking-widest mb-1.5">{label}</div>
                <div className="text-sm font-semibold text-white tabular-nums">{value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── About SPCX Token ─────────────────────────────────── */}
        <div className="border border-white/8 bg-zinc-950/50 rounded-xl p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h3 className="text-sm font-semibold tracking-widest uppercase text-white/60 mb-2">About SPCX</h3>
              <p className="text-white/80 text-sm leading-relaxed max-w-2xl">
                SPCX is the tokenized equity instrument for Space Exploration Technologies Corp. (SpaceX),
                offered exclusively through the SPCX Investor Relations platform. Token holders receive
                fractional economic exposure to SpaceX's valuation, including Starlink revenues,
                launch services, and future Starship commercialization.
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 text-right shrink-0">
              <span className="text-[10px] text-white/30 uppercase tracking-widest">Exchange</span>
              <span className="text-sm font-mono text-white/80">NASDAQ</span>
              <span className="text-[10px] text-white/30 uppercase tracking-widest mt-2">Issuer</span>
              <span className="text-sm font-mono text-white/80">SpaceX Corp.</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-between text-[10px] text-white/30">
            <div className="flex items-center gap-2">
              <Wifi className="w-3 h-3" />
              <span>Live data via SPCX Market API</span>
            </div>
            <span className="font-mono">
              {quote?.timestamp
                ? new Date(quote.timestamp).toLocaleTimeString()
                : new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>

        {/* ── Footer ──────────────────────────────────────────── */}
        <div className="pt-2 pb-8 border-t border-white/8 flex items-center justify-between text-[10px] text-white/25 font-mono">
          <span>© {new Date().getFullYear()} SPCX Market</span>
          <span>INVESTOR USE ONLY · NOT FDIC INSURED</span>
        </div>
      </div>
    </div>
  );
}
