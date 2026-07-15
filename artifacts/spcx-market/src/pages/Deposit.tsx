import { useState } from 'react';
import { CreditCard, Bitcoin, Copy, Check, ChevronRight, Lock, Shield } from 'lucide-react';
import { useListCryptoAddresses } from '@workspace/api-client-react';
import MobileLayout from '@/components/MobileLayout';

type Step = 'method' | 'card' | 'crypto';
type Method = 'card' | 'crypto';

function StepDots({ step }: { step: Step }) {
  const steps: Step[] = ['method', step === 'card' ? 'card' : 'crypto'];
  const activeIdx = step === 'method' ? 0 : 1;
  return (
    <div className="flex items-center gap-1.5 justify-center mb-6">
      {steps.map((_, i) => (
        <div
          key={i}
          className={`h-1 rounded-full transition-all duration-300 ${
            i === activeIdx ? 'w-6 bg-emerald-500' : i < activeIdx ? 'w-2 bg-white/40' : 'w-2 bg-white/15'
          }`}
        />
      ))}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase text-emerald-400 hover:text-emerald-300 transition-colors"
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

const COIN_COLORS: Record<string, string> = {
  BTC: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  ETH: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  DOGE: 'text-yellow-300 bg-yellow-300/10 border-yellow-300/20',
};
const COIN_ICONS: Record<string, string> = { BTC: '₿', ETH: 'Ξ', DOGE: 'Ð' };

export default function Deposit() {
  const [step, setStep] = useState<Step>('method');
  const [method, setMethod] = useState<Method>('card');

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [zip, setZip] = useState('');
  const [amount] = useState('1,593.55');

  const { data: cryptoAddresses, isLoading: loadingAddresses } = useListCryptoAddresses();

  const formatCardNumber = (v: string) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits;
  };

  return (
    <MobileLayout backHref="/">
      <div className="px-5 pt-4 pb-12">

        {/* ── Step 1: Select Method ─────────────────────── */}
        {step === 'method' && (
          <div>
            <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden p-5">
              <h2 className="text-base font-bold text-center mb-5">Payment Method</h2>
              <StepDots step={step} />

              <div className="space-y-3">
                {/* Card option */}
                <button
                  onClick={() => setMethod('card')}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    method === 'card'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-white/70" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold">Debit or Credit Card</p>
                    <p className="text-xs text-white/40">Visa, Mastercard, Amex</p>
                  </div>
                  <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    method === 'card' ? 'border-emerald-500 bg-emerald-500' : 'border-white/30'
                  }`}>
                    {method === 'card' && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>

                {/* Crypto option */}
                <button
                  onClick={() => setMethod('crypto')}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    method === 'crypto'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
                    <Bitcoin className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold">Crypto Wallet</p>
                    <p className="text-xs text-white/40">BTC, ETH, DOGE</p>
                  </div>
                  <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    method === 'crypto' ? 'border-emerald-500 bg-emerald-500' : 'border-white/30'
                  }`}>
                    {method === 'crypto' && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              </div>

              <button
                onClick={() => setStep(method === 'card' ? 'card' : 'crypto')}
                className="mt-6 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold tracking-widest uppercase text-sm py-4 rounded-xl transition-colors"
              >
                CONTINUE
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2a: Card Form ──────────────────────────── */}
        {step === 'card' && (
          <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden p-5">
            <div className="flex items-center justify-between mb-1">
              <button onClick={() => setStep('method')} className="text-white/50 hover:text-white transition-colors">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <h2 className="text-base font-bold">Pay with Card</h2>
              <Lock className="w-4 h-4 text-white/30" />
            </div>
            <StepDots step={step} />

            {/* Card preview */}
            <div className="bg-zinc-800 border border-white/10 rounded-xl p-4 flex items-center gap-3 mb-6">
              <div className="w-10 h-8 bg-zinc-600 rounded-md flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-white/60" />
              </div>
              <div>
                <p className="text-sm font-semibold">Debit / Credit Card</p>
                <p className="text-xs text-white/30 font-mono">
                  {cardNumber ? cardNumber.split(' ').map((g, i) => i < cardNumber.split(' ').length - 1 ? '••••' : g).join(' ') : '•••• ——'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-1.5 block">
                  Cardholder Name
                </label>
                <input
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Full name on card"
                  className="w-full bg-zinc-800 border border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition-all"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-1.5 block">
                  Card Number
                </label>
                <div className="relative">
                  <input
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="0000 0000 0000 0000"
                    className="w-full bg-zinc-800 border border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-lg text-sm font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition-all pr-10"
                  />
                  <CreditCard className="absolute right-3 top-3.5 w-4 h-4 text-white/25" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-1.5 block">
                    Expiration Date
                  </label>
                  <input
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    placeholder="MM / YY"
                    className="w-full bg-zinc-800 border border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-lg text-sm font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-1.5 block flex items-center gap-1">
                    CVV
                  </label>
                  <input
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="123"
                    type="password"
                    className="w-full bg-zinc-800 border border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-lg text-sm font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold tracking-widest text-white/40 uppercase mb-1.5 block">
                  Billing Zip Code
                </label>
                <input
                  value={zip}
                  onChange={(e) => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
                  placeholder="10001"
                  className="w-full bg-zinc-800 border border-white/10 text-white placeholder:text-white/20 px-4 py-3 rounded-lg text-sm font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition-all"
                />
              </div>
            </div>

            <button className="mt-6 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold tracking-widest uppercase text-sm py-4 rounded-xl transition-colors">
              PAY NOW ${amount}
            </button>
            <p className="text-center text-[10px] text-white/30 mt-3 flex items-center justify-center gap-1.5">
              <Shield className="w-3 h-3" /> 256-bit encrypted · SIPC protected up to $500,000
            </p>
          </div>
        )}

        {/* ── Step 2b: Crypto Addresses ─────────────────── */}
        {step === 'crypto' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setStep('method')} className="text-white/50 hover:text-white transition-colors">
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <h2 className="text-base font-bold">Deposit Crypto</h2>
              <div className="w-5" />
            </div>

            <p className="text-sm text-white/50 mb-6">
              Send crypto to one of the addresses below. Your SPCX token balance will be credited within
              10–60 minutes after network confirmation.
            </p>

            {loadingAddresses ? (
              <div className="flex items-center justify-center py-12 text-white/30 text-sm">
                Loading addresses…
              </div>
            ) : (
              <div className="space-y-4">
                {cryptoAddresses?.filter((a) => a.isActive).map((addr) => (
                  <div
                    key={addr.id}
                    className={`border rounded-2xl p-5 ${COIN_COLORS[addr.symbol] ?? 'border-white/10 bg-white/[0.02]'}`}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-black/30 border border-white/10 flex items-center justify-center text-xl font-bold">
                        {COIN_ICONS[addr.symbol] ?? addr.symbol[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{addr.label}</p>
                        <p className="text-[10px] text-white/50">{addr.network}</p>
                      </div>
                    </div>
                    <div className="bg-black/30 rounded-lg p-3">
                      <p className="text-xs font-mono text-white/80 break-all leading-relaxed">{addr.address}</p>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <CopyButton text={addr.address} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 border border-white/8 bg-white/[0.02] rounded-xl p-4">
              <p className="text-[11px] text-white/40 leading-relaxed">
                ⚠️ Only send the matching cryptocurrency to each address. Sending the wrong asset may result in permanent loss.
                Minimum confirmation requirements: BTC (2 blocks), ETH (12 blocks), DOGE (40 blocks).
              </p>
            </div>
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
