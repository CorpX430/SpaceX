import { useState, useEffect } from 'react';
import { Fingerprint, Bell, Shield, FileText, ChevronRight, Check, Loader2, LogOut, MessageCircle, Key, User, Mail, Phone, Save } from 'lucide-react';
import { Link } from 'wouter';
import { useUpdateProfile } from '@workspace/api-client-react';
import { useAuth } from '@/context/AuthContext';
import MobileLayout from '@/components/MobileLayout';

interface NotifPrefs {
  priceAlerts: boolean;
  orderFills: boolean;
  deposits: boolean;
  news: boolean;
  systemAlerts: boolean;
}

function Toggle({ value, onChange, disabled }: { value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      role="switch"
      aria-checked={value}
      disabled={disabled}
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
        value ? 'bg-emerald-600' : 'bg-zinc-700'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
          value ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

const PREF_KEY = 'spcx_notif_prefs';

const defaultPrefs: NotifPrefs = {
  priceAlerts: true,
  orderFills: true,
  deposits: true,
  news: false,
  systemAlerts: true,
};

export default function Settings() {
  const { user, logout, updateUser } = useAuth();

  // Profile editing state
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editEmail, setEditEmail] = useState(user?.email ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');

  const updateProfile = useUpdateProfile();

  const handleSaveProfile = () => {
    if (!user) return;
    setProfileError('');
    updateProfile.mutate(
      { id: user.id, data: { name: editName, email: editEmail, phone: editPhone } },
      {
        onSuccess: (data) => {
          updateUser({
            name: data.name ?? null,
            email: data.email,
            phone: data.phone ?? null,
          });
          setProfileSaved(true);
          setTimeout(() => setProfileSaved(false), 3000);
        },
        onError: (err: unknown) => {
          const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
          setProfileError(msg ?? 'Failed to save. Please try again.');
        },
      }
    );
  };

  // Notification prefs
  const [prefs, setPrefs] = useState<NotifPrefs>(() => {
    try {
      const saved = localStorage.getItem(PREF_KEY);
      return saved ? { ...defaultPrefs, ...JSON.parse(saved) } : defaultPrefs;
    } catch {
      return defaultPrefs;
    }
  });

  const [passkeyState, setPasskeyState] = useState<'idle' | 'registering' | 'success' | 'error' | 'unsupported'>('idle');
  const [passkeyRegistered, setPasskeyRegistered] = useState(() => localStorage.getItem('spcx_passkey') === 'registered');
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>('default');
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);

  useEffect(() => {
    if ('Notification' in window) setNotifPermission(Notification.permission);
  }, []);

  const savePrefs = (updated: NotifPrefs) => {
    setPrefs(updated);
    localStorage.setItem(PREF_KEY, JSON.stringify(updated));
  };

  const togglePref = (key: keyof NotifPrefs) => savePrefs({ ...prefs, [key]: !prefs[key] });

  const requestNotifPermission = async () => {
    if (!('Notification' in window)) return;
    const result = await Notification.requestPermission();
    setNotifPermission(result);
    if (result === 'granted') {
      new Notification('SPCX Market', { body: "Notifications enabled! You're all set." });
    }
  };

  const registerPasskey = async () => {
    if (!window.PublicKeyCredential) {
      setPasskeyState('unsupported');
      return;
    }
    setPasskeyState('registering');
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'SPCX Market', id: window.location.hostname },
          user: {
            id: new Uint8Array(16),
            name: user?.email ?? 'investor@spcxipo.live',
            displayName: user?.name ?? 'SPCX Investor',
          },
          pubKeyCredParams: [
            { alg: -7, type: 'public-key' },
            { alg: -257, type: 'public-key' },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'required',
          },
          timeout: 60000,
        },
      });
      setPasskeyState('success');
      setPasskeyRegistered(true);
      localStorage.setItem('spcx_passkey', 'registered');
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setPasskeyState('idle');
      } else {
        setPasskeyState('error');
      }
    }
  };

  return (
    <MobileLayout title="Settings">
      <div className="px-5 pb-16 space-y-8">

        {/* ── Profile ─────────────────────────────────────────── */}
        <section>
          <h2 className="text-[10px] font-bold tracking-widest uppercase text-white/40 mb-3">My Profile</h2>
          <div className="bg-zinc-950 border border-white/8 rounded-2xl overflow-hidden p-5 space-y-4">
            {!user && (
              <p className="text-sm text-white/40">
                <Link href="/signin" className="text-[#f97316] hover:underline">Sign in</Link> to manage your profile.
              </p>
            )}

            <div>
              <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-white/30" />
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Your name"
                  disabled={!user || updateProfile.isPending}
                  className="w-full bg-zinc-900 border border-white/10 text-white placeholder:text-white/20 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all disabled:opacity-40"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-white/30" />
                <input
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  type="email"
                  disabled={!user || updateProfile.isPending}
                  className="w-full bg-zinc-900 border border-white/10 text-white placeholder:text-white/20 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all disabled:opacity-40"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold tracking-widest uppercase text-white/35 block mb-1.5">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-white/30" />
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  type="tel"
                  disabled={!user || updateProfile.isPending}
                  className="w-full bg-zinc-900 border border-white/10 text-white placeholder:text-white/20 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all disabled:opacity-40"
                />
              </div>
            </div>

            {profileError && (
              <p className="text-xs text-red-400">{profileError}</p>
            )}

            <button
              onClick={handleSaveProfile}
              disabled={!user || updateProfile.isPending}
              className="flex items-center gap-2 px-5 py-2.5 border border-white/15 text-sm font-semibold text-white/70 hover:text-white hover:border-white/30 transition-colors disabled:opacity-40"
            >
              {updateProfile.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : profileSaved ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {profileSaved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        </section>

        {/* ── Passkey ─────────────────────────────────────────── */}
        <section>
          <h2 className="text-[10px] font-bold tracking-widest uppercase text-white/40 mb-3">Passkey Login</h2>
          <div className="bg-zinc-950 border border-white/8 rounded-2xl overflow-hidden">
            <div className="p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <Fingerprint className="w-5 h-5 text-[#f97316]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold mb-1">
                  {passkeyRegistered ? 'Passkey Active' : 'Add a Passkey'}
                </p>
                <p className="text-xs text-white/40 leading-relaxed">
                  {passkeyRegistered
                    ? "You can sign in using your device's Face ID, Touch ID, or PIN."
                    : "Sign in faster with your device's biometrics — Face ID, Touch ID, or Windows Hello."}
                </p>
                {passkeyState === 'unsupported' && (
                  <p className="text-xs text-red-400 mt-2">Passkeys are not supported on this device or browser.</p>
                )}
                {passkeyState === 'error' && (
                  <p className="text-xs text-red-400 mt-2">Registration failed. Please try again.</p>
                )}
                <button
                  onClick={registerPasskey}
                  disabled={passkeyState === 'registering' || passkeyState === 'success'}
                  className={`mt-4 flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold tracking-wider transition-colors ${
                    passkeyRegistered
                      ? 'bg-emerald-900/40 border border-emerald-500/30 text-emerald-400'
                      : 'bg-white/8 border border-white/15 text-white hover:bg-white/12'
                  } disabled:opacity-50`}
                >
                  {passkeyState === 'registering' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : passkeyRegistered ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Key className="w-3.5 h-3.5" />
                  )}
                  {passkeyState === 'registering'
                    ? 'Registering…'
                    : passkeyRegistered
                    ? 'Passkey Registered'
                    : 'Add Passkey'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ── Notifications ───────────────────────────────────── */}
        <section>
          <h2 className="text-[10px] font-bold tracking-widest uppercase text-white/40 mb-3">App Notifications</h2>
          <div className="bg-zinc-950 border border-white/8 rounded-2xl overflow-hidden divide-y divide-white/8">
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-white/50" />
                  Browser Notifications
                </p>
                <p className="text-xs text-white/35 mt-0.5">
                  {notifPermission === 'granted'
                    ? 'Push notifications are enabled'
                    : notifPermission === 'denied'
                    ? 'Blocked — change in browser settings'
                    : 'Enable push notifications'}
                </p>
              </div>
              {notifPermission === 'granted' ? (
                <span className="text-[10px] font-bold text-emerald-400 border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 rounded-full">ON</span>
              ) : notifPermission === 'denied' ? (
                <span className="text-[10px] font-bold text-red-400 border border-red-400/30 bg-red-400/10 px-2 py-0.5 rounded-full">BLOCKED</span>
              ) : (
                <button
                  onClick={requestNotifPermission}
                  className="text-[10px] font-bold tracking-widest uppercase text-[#f97316] border border-[#f97316]/30 bg-[#f97316]/10 px-3 py-1 rounded-full hover:bg-[#f97316]/20 transition-colors"
                >
                  Enable
                </button>
              )}
            </div>

            {(
              [
                { key: 'priceAlerts', label: 'Price Alerts', desc: 'SPCX price movement ±2% or more' },
                { key: 'orderFills', label: 'Order Fills', desc: 'When your buy or sell order is executed' },
                { key: 'deposits', label: 'Deposits & Withdrawals', desc: 'Confirmation when funds arrive or leave' },
                { key: 'news', label: 'News & Announcements', desc: 'SpaceX investor releases and updates' },
                { key: 'systemAlerts', label: 'System Alerts', desc: 'Platform maintenance and security notices' },
              ] as const
            ).map(({ key, label, desc }) => (
              <div key={key} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs text-white/35 mt-0.5">{desc}</p>
                </div>
                <Toggle
                  value={prefs[key]}
                  onChange={() => togglePref(key)}
                  disabled={notifPermission === 'denied'}
                />
              </div>
            ))}
          </div>
        </section>

        {/* ── Security ─────────────────────────────────────────── */}
        <section>
          <h2 className="text-[10px] font-bold tracking-widest uppercase text-white/40 mb-3">Security</h2>
          <div className="bg-zinc-950 border border-white/8 rounded-2xl overflow-hidden divide-y divide-white/8">
            <div className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-white/50" />
                  Two-Factor Authentication
                </p>
                <p className="text-xs text-white/35 mt-0.5">TOTP authenticator app</p>
              </div>
              <Toggle value={twoFAEnabled} onChange={setTwoFAEnabled} />
            </div>
            <button className="w-full p-4 flex items-center justify-between text-left">
              <div>
                <p className="text-sm font-medium">Active Sessions</p>
                <p className="text-xs text-white/35 mt-0.5">View and revoke active logins</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/30" />
            </button>
          </div>
        </section>

        {/* ── Documents ────────────────────────────────────────── */}
        <section>
          <h2 className="text-[10px] font-bold tracking-widest uppercase text-white/40 mb-3">Documents & Tax</h2>
          <div className="bg-zinc-950 border border-white/8 rounded-2xl overflow-hidden divide-y divide-white/8">
            {['Account Statement (June 2026)', '1099-B Tax Form (2025)', 'Trade Confirmations'].map((doc) => (
              <button key={doc} className="w-full p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-white/40" />
                  <p className="text-sm font-medium text-left">{doc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-white/30" />
              </button>
            ))}
          </div>
        </section>

        {/* ── Support ──────────────────────────────────────────── */}
        <section>
          <h2 className="text-[10px] font-bold tracking-widest uppercase text-white/40 mb-3">Support</h2>
          <div className="bg-zinc-950 border border-white/8 rounded-2xl overflow-hidden divide-y divide-white/8">
            <Link href="/support">
              <button className="w-full p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <div className="text-left">
                    <p className="text-sm font-medium">Live Support Chat</p>
                    <p className="text-xs text-white/35 mt-0.5">AI-powered · available 24/7</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold text-emerald-400 border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 rounded-full">ONLINE</span>
                  <ChevronRight className="w-4 h-4 text-white/30" />
                </div>
              </button>
            </Link>
            <a href="mailto:ir@spcxipo.live" className="w-full p-4 flex items-center justify-between block">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-white/40" />
                <div>
                  <p className="text-sm font-medium">Email Support</p>
                  <p className="text-xs text-white/35 mt-0.5">ir@spcxipo.live</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/30" />
            </a>
          </div>
        </section>

        {/* ── Sign Out ─────────────────────────────────────────── */}
        {user && (
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-4 border border-red-500/20 bg-red-500/5 text-red-400 text-sm font-semibold rounded-2xl hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        )}

        {!user && (
          <Link href="/signin">
            <button className="w-full flex items-center justify-center gap-2 py-4 border border-[#f97316]/20 bg-[#f97316]/5 text-[#f97316] text-sm font-semibold rounded-2xl hover:bg-[#f97316]/10 transition-colors">
              Sign In →
            </button>
          </Link>
        )}

        <p className="text-center text-[10px] text-white/20 font-mono">SPCX Market v1.0 · © 2026</p>
      </div>
    </MobileLayout>
  );
}
