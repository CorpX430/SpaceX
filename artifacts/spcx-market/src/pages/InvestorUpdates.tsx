import { useState } from 'react';
import { ArrowUpRight, Download, Mail } from 'lucide-react';
import MobileLayout from '@/components/MobileLayout';

type Tab = 'RELEASES' | '@SPACEX';

const RELEASES = [
  {
    date: 'June 23, 2026',
    title: 'SPACEX ANNOUNCES PRICING OF $25 BILLION INAUGURAL BOND ISSUANCE',
    excerpt:
      'Starbase, Texas — Space Exploration Technologies Corp. ("SpaceX") (Nasdaq: SPCX) today announced the pricing of its inaugural offering of $7.0 billion of 5.350% Senior Notes due 2031, $6.0 billion of 5.655% Senior Notes due 2033, $6.0 billion of 5.900% Senior Notes due 2036...',
    tag: 'BONDS',
  },
  {
    date: 'June 22, 2026',
    title: 'SPACE EXPLORATION TECHNOLOGIES CORP. ANNOUNCES INAUGURAL BOND ISSUANCE',
    excerpt:
      'Starbase, Texas — Space Exploration Technologies Corp. ("SpaceX") (Nasdaq: SPCX) today announced the commencement of its inaugural offering of senior unsecured notes, subject to market conditions and other factors. The Notes will be unsecured obligations of SpaceX...',
    tag: 'BONDS',
  },
  {
    date: 'June 15, 2026',
    title: 'SPACEX COMPLETES $2.0 BILLION EQUITY OFFERING AT $185 PER SHARE',
    excerpt:
      'Starbase, Texas — SpaceX (Nasdaq: SPCX) today announced the successful completion of a $2.0 billion equity offering at $185 per share. The proceeds will be used to accelerate Starship production and expand the Starlink constellation.',
    tag: 'EQUITY',
  },
  {
    date: 'May 30, 2026',
    title: 'SPACEX STARLINK SURPASSES 10 MILLION ACTIVE SUBSCRIBERS WORLDWIDE',
    excerpt:
      'Starbase, Texas — SpaceX announced that its Starlink satellite internet service has surpassed 10 million active subscribers globally, with operational coverage in 110 countries. The milestone represents a 340% increase from the prior year.',
    tag: 'OPERATIONS',
  },
  {
    date: 'May 12, 2026',
    title: 'SPACEX ANNOUNCES FIRST QUARTER 2026 FINANCIAL RESULTS',
    excerpt:
      'Starbase, Texas — SpaceX (Nasdaq: SPCX) today reported financial results for the first quarter ended March 31, 2026. Total revenue reached $8.7 billion, up 112% year-over-year, driven by Starlink subscriber growth and commercial launch contracts.',
    tag: 'EARNINGS',
  },
];

const SPACEX_POSTS = [
  {
    date: 'July 12, 2026',
    author: '@SpaceX',
    content:
      'Starship Flight 12 successfully achieved full orbital insertion. The vehicle performed a precision deorbit burn and splashdown in the Indian Ocean. Another step toward making humanity multiplanetary. 🚀',
    likes: '284K',
    reposts: '47K',
  },
  {
    date: 'July 8, 2026',
    author: '@SpaceX',
    content:
      'Falcon 9 launches the 7th Starlink Group 11-8 mission, delivering 23 satellites to low Earth orbit. This is Falcon 9\'s 347th flight and the booster\'s 22nd landing.',
    likes: '92K',
    reposts: '18K',
  },
  {
    date: 'July 2, 2026',
    author: '@SpaceX',
    content:
      'Starlink is now available in 110 countries and territories. We\'re committed to connecting the unconnected — delivering high-speed internet to rural communities, ships, planes, and emergency responders worldwide.',
    likes: '176K',
    reposts: '29K',
  },
];

function TagBadge({ tag }: { tag: string }) {
  const colors: Record<string, string> = {
    BONDS: 'text-blue-400 border-blue-400/30 bg-blue-400/10',
    EQUITY: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
    OPERATIONS: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10',
    EARNINGS: 'text-[#f97316] border-[#f97316]/30 bg-[#f97316]/10',
  };
  return (
    <span className={`text-[9px] font-bold tracking-widest border px-2 py-0.5 uppercase ${colors[tag] ?? 'text-white/50 border-white/20 bg-white/5'}`}>
      {tag}
    </span>
  );
}

export default function InvestorUpdates() {
  const [tab, setTab] = useState<Tab>('RELEASES');

  return (
    <MobileLayout notificationCount={2}>
      {/* Header */}
      <div className="px-5 pt-7 pb-0 flex items-start justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Investor Updates</h1>
        <a
          href="mailto:ir@spcxipo.live"
          className="mt-1 flex items-center gap-1 border border-white/20 px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase text-white/70 hover:text-white hover:border-white/40 transition-colors"
        >
          CONTACT US
        </a>
      </div>

      {/* Tabs */}
      <div className="px-5 mt-5 border-b border-white/10 flex gap-6">
        {(['RELEASES', '@SPACEX'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 text-sm font-semibold tracking-wide relative transition-colors ${
              tab === t ? 'text-white' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {t}
            {tab === t && (
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-5">
        {tab === 'RELEASES' ? (
          <div className="divide-y divide-white/8">
            {RELEASES.map((item, i) => (
              <div key={i} className="py-7">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-white/40">{item.date}</span>
                  <TagBadge tag={item.tag} />
                </div>
                <h2 className="text-sm font-bold leading-snug mb-3 text-white">
                  {item.title}
                </h2>
                <p className="text-sm text-white/50 leading-relaxed mb-5">
                  {item.excerpt}
                </p>
                <div className="flex items-center gap-5">
                  <button className="flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase text-white/70 hover:text-white transition-colors">
                    LEARN MORE <ArrowUpRight className="w-3 h-3" />
                  </button>
                  <button className="flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase text-white/40 hover:text-white/70 transition-colors">
                    <Download className="w-3 h-3" /> DOWNLOAD
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-white/8">
            {SPACEX_POSTS.map((post, i) => (
              <div key={i} className="py-7">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-white">
                    X
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{post.author}</p>
                    <p className="text-[10px] text-white/40">{post.date}</p>
                  </div>
                </div>
                <p className="text-sm text-white/80 leading-relaxed mb-4">{post.content}</p>
                <div className="flex items-center gap-5 text-xs text-white/30">
                  <span>♥ {post.likes}</span>
                  <span>↻ {post.reposts}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact footer */}
      <div className="mx-5 my-8 border border-white/10 bg-white/[0.02] p-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold mb-1">Investor Relations Contact</p>
          <p className="text-xs text-white/40">ir@spcxipo.live</p>
        </div>
        <a href="mailto:ir@spcxipo.live" className="text-[#f97316]">
          <Mail className="w-5 h-5" />
        </a>
      </div>
    </MobileLayout>
  );
}
