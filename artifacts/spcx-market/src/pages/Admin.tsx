import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { 
  useListAccessRequests, 
  useApproveAccessRequest, 
  useDeclineAccessRequest,
  getListAccessRequestsQueryKey
} from '@workspace/api-client-react';
import { Loader2 } from 'lucide-react';
import { Link } from 'wouter';
import logo from '@assets/logo_1784064009733.png';

export default function Admin() {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'DECLINED'>('ALL');
  
  const { data: requests, isLoading } = useListAccessRequests(
    filter !== 'ALL' ? { status: filter.toLowerCase() } : undefined
  );

  const queryClient = useQueryClient();
  const approveRequest = useApproveAccessRequest();
  const declineRequest = useDeclineAccessRequest();

  const handleApprove = (id: number) => {
    approveRequest.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAccessRequestsQueryKey() });
        }
      }
    );
  };

  const handleDecline = (id: number) => {
    declineRequest.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAccessRequestsQueryKey() });
        }
      }
    );
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#09090b] text-white font-sans selection:bg-accent selection:text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <img src={logo} alt="SPCX Market" className="h-4 cursor-pointer opacity-80 hover:opacity-100 transition-opacity" />
            </Link>
            <div className="w-px h-4 bg-white/20"></div>
            <h1 className="text-xs font-mono tracking-widest text-white/60">ADMIN PANEL</h1>
          </div>
          <p className="text-xs tracking-widest text-white/40 uppercase hidden sm:block">Investor Access Requests</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Title */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold tracking-tight uppercase mb-2">Access Requests</h2>
          <p className="text-white/50 text-sm">Review and manage investor market access.</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 border-b border-white/10 mb-8 overflow-x-auto no-scrollbar">
          {(['ALL', 'PENDING', 'APPROVED', 'DECLINED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-3 text-xs font-semibold tracking-widest uppercase transition-colors relative whitespace-nowrap ${
                filter === tab ? 'text-white' : 'text-white/40 hover:text-white/80'
              }`}
              data-testid={`tab-${tab.toLowerCase()}`}
            >
              {tab}
              {filter === tab && (
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-accent"></div>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="border border-white/10 bg-white/[0.02] overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-black/40 text-xs font-semibold tracking-widest text-white/50 uppercase">
            <div className="col-span-5 md:col-span-4">Email</div>
            <div className="col-span-3 md:col-span-2">Status</div>
            <div className="col-span-4 md:col-span-3 hidden md:block">Requested On</div>
            <div className="col-span-4 md:col-span-3 text-right">Actions</div>
          </div>
          
          <div className="divide-y divide-white/5">
            {isLoading ? (
              <div className="p-12 flex flex-col items-center justify-center text-white/30">
                <Loader2 className="w-6 h-6 animate-spin mb-4" />
                <span className="text-xs tracking-widest uppercase">Loading requests...</span>
              </div>
            ) : requests && requests.length > 0 ? (
              requests.map((request) => (
                <div key={request.id} className="grid grid-cols-12 gap-4 p-4 items-center text-sm group hover:bg-white/[0.02] transition-colors" data-testid={`row-request-${request.id}`}>
                  <div className="col-span-5 md:col-span-4 font-mono text-white/90 truncate pr-4">
                    {request.email}
                  </div>
                  <div className="col-span-3 md:col-span-2">
                    <StatusBadge status={request.status} />
                  </div>
                  <div className="col-span-4 md:col-span-3 hidden md:block text-white/40 text-xs tracking-wider">
                    {format(new Date(request.createdAt), 'MMM dd, yyyy HH:mm')}
                  </div>
                  <div className="col-span-4 md:col-span-3 flex justify-end gap-2">
                    {request.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApprove(request.id)}
                          disabled={approveRequest.isPending || declineRequest.isPending}
                          className="px-3 py-1.5 border border-green-500/50 text-green-400 text-xs font-semibold tracking-widest hover:bg-green-500/10 transition-colors uppercase disabled:opacity-50"
                          data-testid={`button-approve-${request.id}`}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleDecline(request.id)}
                          disabled={approveRequest.isPending || declineRequest.isPending}
                          className="px-3 py-1.5 border border-red-500/50 text-red-400 text-xs font-semibold tracking-widest hover:bg-red-500/10 transition-colors uppercase disabled:opacity-50"
                          data-testid={`button-decline-${request.id}`}
                        >
                          Decline
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 flex items-center justify-center text-white/40 text-xs tracking-widest uppercase">
                No requests found.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  
  if (s === 'pending') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 border border-amber-500/30 bg-amber-500/10 text-amber-400 text-[10px] font-semibold tracking-widest uppercase">
        Pending
      </span>
    );
  }
  
  if (s === 'approved') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 border border-green-500/30 bg-green-500/10 text-green-400 text-[10px] font-semibold tracking-widest uppercase">
        Approved
      </span>
    );
  }
  
  if (s === 'declined') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 border border-red-500/30 bg-red-500/10 text-red-400 text-[10px] font-semibold tracking-widest uppercase">
        Declined
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2 py-0.5 border border-white/20 bg-white/5 text-white/60 text-[10px] font-semibold tracking-widest uppercase">
      {status}
    </span>
  );
}
