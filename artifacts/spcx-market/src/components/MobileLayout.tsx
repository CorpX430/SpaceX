import { useState, ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, Bell, X, TrendingUp, Home, CreditCard, Settings, MessageCircle, Newspaper, Users, LogIn, ChevronRight } from 'lucide-react';
import logo from '@assets/logo_1784064009733.png';
import moonBg from '@assets/section-f_1784066023012.webp';

interface MobileLayoutProps {
  children: ReactNode;
  title?: string;
  showBg?: boolean;
  notificationCount?: number;
  backHref?: string;
}

const NAV_LINKS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/dashboard', label: 'Markets', icon: TrendingUp },
  { href: '/investor-updates', label: 'Investor Updates', icon: Newspaper },
  { href: '/management', label: 'Management', icon: Users },
  { href: '/deposit', label: 'Deposit', icon: CreditCard },
  { href: '/support', label: 'Live Support', icon: MessageCircle },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/signin', label: 'Sign In', icon: LogIn },
];

export default function MobileLayout({
  children,
  title,
  showBg = true,
  notificationCount = 0,
  backHref,
}: MobileLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] w-full bg-black text-white font-sans relative overflow-x-hidden">
      {/* Background */}
      {showBg && (
        <div className="fixed inset-0 z-0 pointer-events-none">
          <img
            src={moonBg}
            alt=""
            className="w-full h-full object-cover object-bottom opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/85 to-black/95" />
        </div>
      )}

      {/* ── Fixed Header ─────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-black/80 backdrop-blur-md border-b border-white/8 flex items-center justify-between px-4">
        {backHref ? (
          <Link href={backHref}>
            <button className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white transition-colors">
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
          </Link>
        ) : (
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}

        <Link href="/">
          <img src={logo} alt="SPCX Market" className="h-4 cursor-pointer opacity-80" />
        </Link>

        <button className="w-9 h-9 flex items-center justify-center relative text-white/70 hover:text-white transition-colors" aria-label="Notifications">
          <Bell className="w-5 h-5" />
          {notificationCount > 0 && (
            <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold leading-none">
              {notificationCount}
            </span>
          )}
        </button>
      </header>

      {/* ── Sidebar Drawer ───────────────────────────────── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          {/* Panel */}
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-[#0a0a0a] border-r border-white/10 flex flex-col">
            <div className="flex items-center justify-between px-5 h-14 border-b border-white/8">
              <img src={logo} alt="SPCX Market" className="h-4 opacity-80" />
              <button
                onClick={() => setSidebarOpen(false)}
                className="w-8 h-8 flex items-center justify-center text-white/50 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-4 overflow-y-auto">
              {NAV_LINKS.map(({ href, label, icon: Icon }) => {
                const active = location === href;
                return (
                  <Link key={href} href={href}>
                    <button
                      onClick={() => setSidebarOpen(false)}
                      className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium transition-colors ${
                        active
                          ? 'text-white bg-white/5 border-r-2 border-[#f97316]'
                          : 'text-white/50 hover:text-white hover:bg-white/[0.03]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-[#f97316]' : ''}`} />
                      {label}
                    </button>
                  </Link>
                );
              })}
            </nav>

            <div className="px-5 py-5 border-t border-white/8">
              <p className="text-[10px] text-white/25 font-mono">SPCX Market · Private</p>
              <p className="text-[10px] text-white/20 mt-0.5">ir@spcxipo.live</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Page Content ─────────────────────────────────── */}
      <div className="relative z-10 pt-14 min-h-[100dvh]">
        {title && (
          <div className="px-5 pt-7 pb-4">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
