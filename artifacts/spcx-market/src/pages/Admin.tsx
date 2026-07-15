import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  useListAccessRequests,
  useApproveAccessRequest,
  useDeclineAccessRequest,
  useCreditAccessRequest,
  useListCryptoAddresses,
  useUpdateCryptoAddress,
  getListAccessRequestsQueryKey,
  getListCryptoAddressesQueryKey,
} from '@workspace/api-client-react';
import { Loader2, Coins, Check, X, Pencil, Bitcoin, Save, User, Phone } from 'lucide-react';
import { Link } from 'wouter';
import logo from '@assets/logo_1784064009733.png';
import moonBg from '@assets/section-f_1784066023012.webp';

type Tab = 'ALL' | 'PENDING' | 'APPROVED' | 'DECLINED' | 'ADDRESSES';

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === 'pending') return <span className="inline-flex items-center px-2 py-0.5 border border-amber-500/30 bg-amber-500/10 text-amber-400 text-[10px] font-semibold tracking-widest uppercase">Pending</span>;
  if (s === 'approved') return <span className="inline-flex items-center px-2 py-0.5 border border-green-500/30 bg-green-500/10 text-green-400 text-[10px] font-semibold tracking-widest uppercase">Approved</span>;
  if (s === 'declined') return <span className="inline-flex items-center px-2 py-0.5 border border-red-500/30 bg-red-500/10 text-red-400 text-[10px] font-semibold tracking-widest uppercase">Declined</span>;
  return <span className="inline-flex items-center px-2 py-0.5 border border-white/20 bg-white/5 text-white/60 text-[10px] font-semibold tracking-widest uppercase">{status}</span>;
}

const COIN_ICONS: Record<string, string> = { BTC: '₿', ETH: 'Ξ', DOGE: 'Ð' };
const COIN_COLORS: Record<string, string> = {
  BTC: 'text-amber-400',
  ETH: 'text-blue-400',
  DOGE: 'text-yellow-300',
};

export default function Admin() {
  const [filter, setFilter] = useState<Tab>('ALL');
  const [creditingId, setCreditingId] = useState<number | null>(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditSuccess, setCreditSuccess] = useState<number | null>(null);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [editAddressValue, setEditAddressValue] = useState('');

  const queryClient = useQueryClient();
  const invalidateRequests = () => queryClient.invalidateQueries({ queryKey: getListAccessRequestsQueryKey() });
  const invalidateAddresses = () => queryClient.invalidateQueries({ queryKey: getListCryptoAddressesQueryKey() });

  const { data: requests, isLoading } = useListAccessRequests(
    filter !== 'ALL' && filter !== 'ADDRESSES' ? { status: filter.toLowerCase() } : undefined,
    { query: { enabled: filter !== 'ADDRESSES' } }
  );
  const { data: addresses, isLoading: loadingAddresses } = useListCryptoAddresses(
    { query: { enabled: filter === 'ADDRESSES' } }
  );

  const approveRequest = useApproveAccessRequest();
  const declineRequest = useDeclineAccessRequest();
  const creditRequest = useCreditAccessRequest();
  const updateAddress = useUpdateCryptoAddress();

  const handleApprove = (id: number) => approveRequest.mutate({ id }, { onSuccess: invalidateRequests });
  const handleDecline = (id: number) => declineRequest.mutate({ id }, { onSuccess: invalidateRequests });

  const handleCreditSubmit = (id: number) => {
    const amount = parseInt(creditAmount.trim(), 10);
    if (isNaN(amount) || amount <= 0) return;
    creditRequest.mutate({ id, data: { amount } }, {
      onSuccess: () => {
        invalidateRequests();
        setCreditingId(null);
        setCreditAmount('');
        setCreditSuccess(id);
        setTimeout(() => setCreditSuccess(null), 3000);
      },
    });
  };

  const startEditAddress = (id: number, current: string) => {
    setEditingAddressId(id);
    setEditAddressValue(current);
  };

  const handleSaveAddress = (id: number) => {
    if (!editAddressValue.trim()) return;
    updateAddress.mutate({ id, data: { address: editAddressValue.trim() } }, {
      onSuccess: () => {
        invalidateAddresses();
        setEditingAddressId(null);
        setEditAddressValue('');
      },
    });
  };

  const TABS: Tab[] = ['ALL', 'PENDING', 'APPROVED', 'DECLINED', 'ADDRESSES'];

  return (
    <div className="min-h-[100dvh] w-full text-white font-sans relative">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <img src={moonBg} alt="" className="w-full h-full object-cover object-bottom opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/92 via-black/82 to-black/96" />
      </div>

      {/* Header */}
      <header className="relative z-20 border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/"><img src={logo} alt="SPCX" className="h-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity" /></Link>
            <div className="w-px h-4 bg-white/20" />
            <span className="text-xs font-mono tracking-widest text-white/60">ADMIN PANEL</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xs tracking-widest text-white/30 hover:text-white/70 transition-colors hidden sm:block">Dashboard →</Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight uppercase mb-1">Admin</h2>
          <p className="text-white/40 text-sm">Manage investor access, token credits, and deposit addresses.</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 mb-8 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-3 text-xs font-semibold tracking-widest uppercase transition-colors relative whitespace-nowrap flex items-center gap-1.5 ${
                filter === tab ? 'text-white' : 'text-white/35 hover:text-white/70'
              }`}
            >
              {tab === 'ADDRESSES' && <Bitcoin className="w-3 h-3" />}
              {tab}
              {filter === tab && <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#f97316]" />}
            </button>
          ))}
        </div>

        {/* ── Access Requests ──────────────────────────────────── */}
        {filter !== 'ADDRESSES' && (
          <>
            <div className="border border-white/10 bg-black/40 backdrop-blur-sm overflow-hidden">
              {/* Table header */}
              <div className="hidden md:grid grid-cols-12 gap-3 p-4 border-b border-white/10 bg-black/40 text-[10px] font-bold tracking-widest text-white/40 uppercase">
                <div className="col-span-3">Email</div>
                <div className="col-span-2">Name</div>
                <div className="col-span-2">Phone</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-1">Balance</div>
                <div className="col-span-1">Requested</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>

              <div className="divide-y divide-white/5">
                {isLoading ? (
                  <div className="p-12 flex flex-col items-center justify-center text-white/30">
                    <Loader2 className="w-5 h-5 animate-spin mb-3" />
                    <span className="text-xs tracking-widest uppercase">Loading…</span>
                  </div>
                ) : requests && requests.length > 0 ? (
                  requests.map((req) => (
                    <div key={req.id}>
                      {/* Desktop row */}
                      <div className="hidden md:grid grid-cols-12 gap-3 p-4 items-center text-sm hover:bg-white/[0.02] transition-colors">
                        <div className="col-span-3 font-mono text-white/85 truncate text-xs">{req.email}</div>
                        <div className="col-span-2 text-white/60 text-xs truncate flex items-center gap-1">
                          {req.name ? (
                            <><User className="w-3 h-3 text-white/30 shrink-0" />{req.name}</>
                          ) : (
                            <span className="text-white/20 italic">—</span>
                          )}
                        </div>
                        <div className="col-span-2 text-white/50 text-xs truncate flex items-center gap-1">
                          {req.phone ? (
                            <><Phone className="w-3 h-3 text-white/30 shrink-0" />{req.phone}</>
                          ) : (
                            <span className="text-white/20 italic">—</span>
                          )}
                        </div>
                        <div className="col-span-1"><StatusBadge status={req.status} /></div>
                        <div className="col-span-1 flex items-center gap-1.5 text-xs text-white/50">
                          <Coins className="w-3 h-3 text-[#f97316]" />
                          <span className="font-mono">{req.tokenBalance.toLocaleString()}</span>
                          {creditSuccess === req.id && <span className="text-emerald-400 text-[10px]">✓</span>}
                        </div>
                        <div className="col-span-1 text-white/35 text-xs">
                          {format(new Date(req.createdAt), 'MMM d')}
                        </div>
                        <div className="col-span-2 flex justify-end items-center gap-1.5 flex-wrap">
                          {req.status === 'pending' && (
                            <>
                              <button onClick={() => handleApprove(req.id)} disabled={approveRequest.isPending} title="Approve" className="px-2 py-1 border border-green-500/50 text-green-400 text-[10px] font-bold tracking-widest hover:bg-green-500/10 transition-colors uppercase disabled:opacity-40">✓</button>
                              <button onClick={() => handleDecline(req.id)} disabled={declineRequest.isPending} title="Decline" className="px-2 py-1 border border-red-500/50 text-red-400 text-[10px] font-bold tracking-widest hover:bg-red-500/10 transition-colors uppercase disabled:opacity-40">✗</button>
                            </>
                          )}
                          <button
                            onClick={() => setCreditingId(creditingId === req.id ? null : req.id)}
                            title="Credit tokens"
                            className={`px-2 py-1 border text-[10px] font-bold tracking-widest transition-colors uppercase flex items-center gap-1 ${
                              creditingId === req.id
                                ? 'border-[#f97316] text-[#f97316] bg-[#f97316]/10'
                                : 'border-white/15 text-white/40 hover:border-[#f97316]/60 hover:text-[#f97316]'
                            }`}
                          >
                            <Coins className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Mobile row */}
                      <div className="md:hidden p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs text-white/85">{req.email}</p>
                            {req.name && <p className="text-xs text-white/50 mt-0.5 flex items-center gap-1"><User className="w-3 h-3" />{req.name}</p>}
                            {req.phone && <p className="text-xs text-white/40 mt-0.5 flex items-center gap-1"><Phone className="w-3 h-3" />{req.phone}</p>}
                          </div>
                          <StatusBadge status={req.status} />
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-white/35">{format(new Date(req.createdAt), 'MMM d, yyyy')}</span>
                          <span className="flex items-center gap-1 text-xs text-white/50">
                            <Coins className="w-3 h-3 text-[#f97316]" />{req.tokenBalance.toLocaleString()} SPCX
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {req.status === 'pending' && (
                            <>
                              <button onClick={() => handleApprove(req.id)} className="px-3 py-1.5 border border-green-500/50 text-green-400 text-[10px] font-bold tracking-widest hover:bg-green-500/10 transition-colors uppercase">APPROVE</button>
                              <button onClick={() => handleDecline(req.id)} className="px-3 py-1.5 border border-red-500/50 text-red-400 text-[10px] font-bold tracking-widest hover:bg-red-500/10 transition-colors uppercase">DECLINE</button>
                            </>
                          )}
                          <button onClick={() => setCreditingId(creditingId === req.id ? null : req.id)} className="px-3 py-1.5 border border-white/15 text-white/50 text-[10px] font-bold tracking-widest hover:border-[#f97316]/60 hover:text-[#f97316] transition-colors uppercase flex items-center gap-1">
                            <Coins className="w-3 h-3" /> CREDIT
                          </button>
                        </div>
                      </div>

                      {/* Credit panel */}
                      {creditingId === req.id && (
                        <div className="border-t border-[#f97316]/20 bg-[#f97316]/5 px-4 py-4 flex items-center gap-3 flex-wrap">
                          <span className="text-xs text-white/40">
                            Credit tokens to <span className="text-white/70 font-mono">{req.name ?? req.email}</span>
                            <span className="ml-2 text-white/25">(balance: {req.tokenBalance.toLocaleString()})</span>
                          </span>
                          <div className="flex items-center gap-2 ml-auto">
                            <input
                              type="number" min={1} placeholder="Amount"
                              value={creditAmount}
                              onChange={(e) => setCreditAmount(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleCreditSubmit(req.id)}
                              className="w-28 bg-black/40 border border-white/15 text-white placeholder:text-white/20 px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316]"
                              disabled={creditRequest.isPending}
                            />
                            <button onClick={() => handleCreditSubmit(req.id)} disabled={creditRequest.isPending || !creditAmount} className="px-3 py-1.5 bg-[#f97316] text-black text-[10px] font-bold tracking-widest uppercase hover:bg-[#f97316]/90 disabled:opacity-50 flex items-center gap-1">
                              {creditRequest.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} OK
                            </button>
                            <button onClick={() => { setCreditingId(null); setCreditAmount(''); }} className="px-2 py-1.5 border border-white/15 text-white/40 hover:text-white/70 transition-colors">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center text-white/30 text-xs tracking-widest uppercase">No requests found.</div>
                )}
              </div>
            </div>

            {/* Summary */}
            {requests && requests.length > 0 && (
              <div className="mt-6 border border-white/8 bg-black/30 backdrop-blur-sm p-5 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-[10px] tracking-widest text-white/35 uppercase mb-1">Total Tokens Issued</p>
                  <p className="text-2xl font-bold font-mono text-[#f97316]">
                    {requests.reduce((s, r) => s + r.tokenBalance, 0).toLocaleString()} <span className="text-sm text-white/35 font-normal">SPCX</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-widest text-white/35 uppercase mb-1">Approved Investors</p>
                  <p className="text-2xl font-bold font-mono">{requests.filter(r => r.status === 'approved').length}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-widest text-white/35 uppercase mb-1">Pending Review</p>
                  <p className="text-2xl font-bold font-mono text-amber-400">{requests.filter(r => r.status === 'pending').length}</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── Crypto Deposit Addresses ─────────────────────────── */}
        {filter === 'ADDRESSES' && (
          <div>
            <div className="mb-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-1">Deposit Wallet Addresses</h3>
              <p className="text-xs text-white/35">These addresses are shown to investors on the Deposit page. Edit to update the receiving wallet.</p>
            </div>

            <div className="border border-white/10 bg-black/40 backdrop-blur-sm overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-black/40 text-[10px] font-bold tracking-widest text-white/40 uppercase">
                <div className="col-span-1">Coin</div>
                <div className="col-span-3">Network / Label</div>
                <div className="col-span-6">Deposit Address</div>
                <div className="col-span-1">Active</div>
                <div className="col-span-1 text-right">Edit</div>
              </div>

              <div className="divide-y divide-white/5">
                {loadingAddresses ? (
                  <div className="p-12 flex justify-center text-white/30"><Loader2 className="w-5 h-5 animate-spin" /></div>
                ) : addresses?.map((addr) => (
                  <div key={addr.id} className="p-4">
                    {editingAddressId === addr.id ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <span className={`text-lg font-bold ${COIN_COLORS[addr.symbol] ?? 'text-white'}`}>
                            {COIN_ICONS[addr.symbol] ?? addr.symbol}
                          </span>
                          <span className="text-sm font-semibold text-white">{addr.label}</span>
                          <span className="text-xs text-white/40">{addr.network}</span>
                        </div>
                        <input
                          value={editAddressValue}
                          onChange={(e) => setEditAddressValue(e.target.value)}
                          className="w-full bg-black/50 border border-[#f97316]/40 text-white font-mono text-xs px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316]"
                          placeholder="Enter new wallet address"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveAddress(addr.id)}
                            disabled={updateAddress.isPending || !editAddressValue.trim()}
                            className="flex items-center gap-1.5 px-4 py-2 bg-[#f97316] text-black text-[10px] font-bold tracking-widest uppercase hover:bg-[#f97316]/90 disabled:opacity-50"
                          >
                            {updateAddress.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                          </button>
                          <button
                            onClick={() => { setEditingAddressId(null); setEditAddressValue(''); }}
                            className="flex items-center gap-1.5 px-3 py-2 border border-white/15 text-white/50 text-[10px] font-bold tracking-widest uppercase hover:text-white/80 transition-colors"
                          >
                            <X className="w-3 h-3" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-1">
                          <span className={`text-lg font-bold ${COIN_COLORS[addr.symbol] ?? 'text-white/70'}`}>
                            {COIN_ICONS[addr.symbol] ?? addr.symbol}
                          </span>
                        </div>
                        <div className="col-span-3">
                          <p className="text-sm font-semibold">{addr.label}</p>
                          <p className="text-[10px] text-white/35 mt-0.5">{addr.network}</p>
                        </div>
                        <div className="col-span-6 font-mono text-xs text-white/60 truncate">{addr.address}</div>
                        <div className="col-span-1">
                          <span className={`text-[10px] font-bold ${addr.isActive ? 'text-emerald-400' : 'text-white/25'}`}>
                            {addr.isActive ? 'ON' : 'OFF'}
                          </span>
                        </div>
                        <div className="col-span-1 flex justify-end">
                          <button
                            onClick={() => startEditAddress(addr.id, addr.address)}
                            className="w-7 h-7 flex items-center justify-center border border-white/15 text-white/40 hover:border-[#f97316]/50 hover:text-[#f97316] transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-4 text-xs text-white/25">⚠️ Verify new addresses carefully before saving. Investors send real funds to these addresses.</p>
          </div>
        )}
      </main>
    </div>
  );
}
