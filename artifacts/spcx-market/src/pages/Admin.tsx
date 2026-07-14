import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  useListAccessRequests, 
  useApproveAccessRequest, 
  useDeclineAccessRequest,
  useCreditAccessRequest,
  getListAccessRequestsQueryKey
} from '@workspace/api-client-react';
import { Loader2, Coins, Check, X } from 'lucide-react';
import { Link } from 'wouter';
import logo from '@assets/logo_1784064009733.png';
import moonBg from '@assets/section-f_1784066023012.webp';

export default function Admin() {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'DECLINED'>('ALL');
  const [creditingId, setCreditingId] = useState<number | null>(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditSuccess, setCreditSuccess] = useState<number | null>(null);
  
  const { data: requests, isLoading } = useListAccessRequests(
    filter !== 'ALL' ? { status: filter.toLowerCase() } : undefined
  );

  const queryClient = useQueryClient();
  const approveRequest = useApproveAccessRequest();
  const declineRequest = useDeclineAccessRequest();
  const creditRequest = useCreditAccessRequest();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListAccessRequestsQueryKey() });

  const handleApprove = (id: number) => {
    approveRequest.mutate({ id }, { onSuccess: invalidate });
  };

  const handleDecline = (id: number) => {
    declineRequest.mutate({ id }, { onSuccess: invalidate });
  };

  const handleCreditSubmit = (id: number) => {
    const amount = parseInt(creditAmount.trim(), 10);
    if (isNaN(amount) || amount <= 0) return;
    creditRequest.mutate(
      { id, data: { amount } },
      {
        onSuccess: () => {
          invalidate();
          setCreditingId(null);
          setCreditAmount('');
          setCreditSuccess(id);
          setTimeout(() => setCreditSuccess(null), 3000);
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] w-full text-white font-sans selection:bg-accent selection:text-white relative">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <img
          src={moonBg}
          alt="Lunar Surface"
          className="w-full h-full object-cover object-bottom opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black/95" />
      </div>

      {/* Header */}
      <header className="relative z-20 border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <img src={logo} alt="SPCX Market" className="h-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity" />
            </Link>
            <div className="w-px h-4 bg-white/20"></div>
            <h1 className="text-xs font-mono tracking-widest text-white/60">ADMIN PANEL</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xs tracking-widest text-white/40 hover:text-white/70 transition-colors uppercase hidden sm:block">
              Dashboard →
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Title */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold tracking-tight uppercase mb-2">Access Requests</h2>
          <p className="text-white/50 text-sm">Review, manage, and credit investor market access.</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 border-b border-white/10 mb-8 overflow-x-auto">
          {(['ALL', 'PENDING', 'APPROVED', 'DECLINED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-3 text-xs font-semibold tracking-widest uppercase transition-colors relative whitespace-nowrap ${
                filter === tab ? 'text-white' : 'text-white/40 hover:text-white/80'
              }`}
            >
              {tab}
              {filter === tab && (
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-accent"></div>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="border border-white/10 bg-black/40 backdrop-blur-sm overflow-hidden">
          {/* Header row */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-black/40 text-xs font-semibold tracking-widest text-white/50 uppercase">
            <div className="col-span-4">Email</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2 hidden md:block">Balance</div>
            <div className="col-span-2 hidden md:block">Requested</div>
            <div className="col-span-4 md:col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-white/5">
            {isLoading ? (
              <div className="p-12 flex flex-col items-center justify-center text-white/30">
                <Loader2 className="w-6 h-6 animate-spin mb-4" />
                <span className="text-xs tracking-widest uppercase">Loading requests...</span>
              </div>
            ) : requests && requests.length > 0 ? (
              requests.map((request) => (
                <div key={request.id}>
                  {/* Main row */}
                  <div
                    className="grid grid-cols-12 gap-4 p-4 items-center text-sm group hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="col-span-4 font-mono text-white/90 truncate pr-2">
                      {request.email}
                    </div>
                    <div className="col-span-2">
                      <StatusBadge status={request.status} />
                    </div>
                    <div className="col-span-2 hidden md:flex items-center gap-1.5 text-xs text-white/60">
                      <Coins className="w-3 h-3 text-[#f97316]" />
                      <span className="font-mono">{request.tokenBalance.toLocaleString()}</span>
                      {creditSuccess === request.id && (
                        <span className="text-emerald-400 flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Credited!
                        </span>
                      )}
                    </div>
                    <div className="col-span-2 hidden md:block text-white/40 text-xs tracking-wider">
                      {format(new Date(request.createdAt), 'MMM dd, yyyy')}
                    </div>
                    <div className="col-span-4 md:col-span-2 flex justify-end items-center gap-2 flex-wrap">
                      {request.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(request.id)}
                            disabled={approveRequest.isPending || declineRequest.isPending}
                            className="px-2.5 py-1 border border-green-500/50 text-green-400 text-[10px] font-semibold tracking-widest hover:bg-green-500/10 transition-colors uppercase disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleDecline(request.id)}
                            disabled={approveRequest.isPending || declineRequest.isPending}
                            className="px-2.5 py-1 border border-red-500/50 text-red-400 text-[10px] font-semibold tracking-widest hover:bg-red-500/10 transition-colors uppercase disabled:opacity-50"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {/* Credit button — always available */}
                      <button
                        onClick={() =>
                          setCreditingId(creditingId === request.id ? null : request.id)
                        }
                        className={`px-2.5 py-1 border text-[10px] font-semibold tracking-widest transition-colors uppercase ${
                          creditingId === request.id
                            ? 'border-[#f97316] text-[#f97316] bg-[#f97316]/10'
                            : 'border-white/20 text-white/50 hover:border-[#f97316]/60 hover:text-[#f97316]'
                        }`}
                      >
                        <span className="flex items-center gap-1">
                          <Coins className="w-3 h-3" /> Credit
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Credit panel — slides in below row */}
                  {creditingId === request.id && (
                    <div className="border-t border-[#f97316]/20 bg-[#f97316]/5 px-4 py-4">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs text-white/50 tracking-wider">
                          Credit SPCX tokens to{' '}
                          <span className="text-white/80 font-mono">{request.email}</span>
                          <span className="ml-2 text-white/30">
                            (current balance: {request.tokenBalance.toLocaleString()})
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center gap-2 flex-1 max-w-xs">
                          <Coins className="w-4 h-4 text-[#f97316] shrink-0" />
                          <input
                            type="number"
                            min={1}
                            placeholder="Enter token amount"
                            value={creditAmount}
                            onChange={(e) => setCreditAmount(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreditSubmit(request.id)}
                            className="flex-1 bg-black/40 border border-white/15 text-white placeholder:text-white/25 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all font-mono"
                            disabled={creditRequest.isPending}
                          />
                        </div>
                        <button
                          onClick={() => handleCreditSubmit(request.id)}
                          disabled={creditRequest.isPending || !creditAmount.trim()}
                          className="px-4 py-2 bg-[#f97316] text-black text-xs font-bold tracking-widest uppercase hover:bg-[#f97316]/90 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                        >
                          {creditRequest.isPending ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Check className="w-3 h-3" />
                          )}
                          Confirm
                        </button>
                        <button
                          onClick={() => { setCreditingId(null); setCreditAmount(''); }}
                          className="px-3 py-2 border border-white/15 text-white/50 text-xs font-semibold tracking-widest uppercase hover:border-white/30 hover:text-white/70 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-12 flex items-center justify-center text-white/40 text-xs tracking-widest uppercase">
                No requests found.
              </div>
            )}
          </div>
        </div>

        {/* Credit summary card */}
        {requests && requests.length > 0 && (
          <div className="mt-8 border border-white/8 bg-black/30 backdrop-blur-sm p-5 flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs tracking-widest text-white/40 uppercase mb-1">Total Tokens Issued</p>
              <p className="text-2xl font-bold font-mono text-[#f97316]">
                {requests.reduce((s, r) => s + r.tokenBalance, 0).toLocaleString()}{' '}
                <span className="text-sm text-white/40 font-normal">SPCX</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs tracking-widest text-white/40 uppercase mb-1">Investors</p>
              <p className="text-2xl font-bold font-mono text-white">
                {requests.filter(r => r.status === 'approved').length}
                <span className="text-sm text-white/40 font-normal ml-1">approved</span>
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === 'pending') return (
    <span className="inline-flex items-center px-2 py-0.5 border border-amber-500/30 bg-amber-500/10 text-amber-400 text-[10px] font-semibold tracking-widest uppercase">
      Pending
    </span>
  );
  if (s === 'approved') return (
    <span className="inline-flex items-center px-2 py-0.5 border border-green-500/30 bg-green-500/10 text-green-400 text-[10px] font-semibold tracking-widest uppercase">
      Approved
    </span>
  );
  if (s === 'declined') return (
    <span className="inline-flex items-center px-2 py-0.5 border border-red-500/30 bg-red-500/10 text-red-400 text-[10px] font-semibold tracking-widest uppercase">
      Declined
    </span>
  );
  return (
    <span className="inline-flex items-center px-2 py-0.5 border border-white/20 bg-white/5 text-white/60 text-[10px] font-semibold tracking-widest uppercase">
      {status}
    </span>
  );
}
