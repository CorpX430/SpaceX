import { ArrowUpRight, Mail } from 'lucide-react';
import MobileLayout from '@/components/MobileLayout';

const EXECUTIVES = [
  {
    name: 'Elon Musk',
    title: 'Founder & Chief Executive Officer',
    bio: 'Elon Musk is the Founder and CEO of SpaceX, leading the company\'s vision to make life multiplanetary. He founded SpaceX in 2002 with the goal of reducing the cost of space transportation and enabling the colonization of Mars.',
    initials: 'EM',
  },
  {
    name: 'Gwynne Shotwell',
    title: 'President & Chief Operating Officer',
    bio: 'Gwynne Shotwell joined SpaceX in 2002 as VP of Business Development and has served as President and COO since 2008. She oversees day-to-day operations and manages customer relations for the company\'s launch manifest.',
    initials: 'GS',
  },
  {
    name: 'Bret Johnsen',
    title: 'Chief Financial Officer',
    bio: 'Bret Johnsen serves as SpaceX\'s Chief Financial Officer, overseeing all financial operations, treasury, and investor relations functions. He joined SpaceX in 2009 and has led the company through several funding rounds and the SPCX token listing.',
    initials: 'BJ',
  },
  {
    name: 'Tom Mueller',
    title: 'VP, Propulsion Engineering',
    bio: 'Tom Mueller is one of SpaceX\'s original engineers and serves as VP of Propulsion Engineering. He led the development of the Merlin and Raptor engines that power the Falcon 9 and Starship vehicles respectively.',
    initials: 'TM',
  },
];

const GOVERNANCE_DOCS = [
  'Audit Committee Charter',
  'Compensation and Nominating Committee Charter',
  'Code of Business Conduct and Ethics',
  'Corporate Governance Guidelines',
  'Related Party Transactions Policy',
];

export default function Management() {
  return (
    <MobileLayout notificationCount={2}>
      {/* Title */}
      <div className="px-5 pt-7 pb-6 border-b border-white/8">
        <h1 className="text-2xl font-bold tracking-tight">Management</h1>
        <p className="text-sm text-white/40 mt-1">Leadership & corporate governance.</p>
      </div>

      {/* Executives */}
      <div className="px-5 py-6 divide-y divide-white/8">
        {EXECUTIVES.map((exec) => (
          <div key={exec.name} className="py-6">
            <div className="flex items-start gap-4 mb-3">
              <div className="w-12 h-12 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-sm font-bold text-white/70 shrink-0">
                {exec.initials}
              </div>
              <div>
                <h2 className="text-base font-bold text-white">{exec.name}</h2>
                <p className="text-xs text-white/50 mt-0.5">{exec.title}</p>
              </div>
            </div>
            <p className="text-sm text-white/50 leading-relaxed mb-4">{exec.bio}</p>
            <button className="flex items-center gap-1.5 border border-white/20 px-4 py-2 text-[10px] font-bold tracking-widest uppercase text-white/70 hover:text-white hover:border-white/40 transition-colors">
              LEARN MORE <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Contact management */}
      <div className="px-5 pb-8">
        <button className="flex items-center gap-2 border border-white/20 px-6 py-3 text-[11px] font-bold tracking-widest uppercase text-white/70 hover:text-white hover:border-white/40 transition-colors">
          <Mail className="w-4 h-4" /> CONTACT MANAGEMENT
        </button>
      </div>

      {/* Governance documents */}
      <div className="border-t border-white/8 px-5 py-6">
        <h3 className="text-[11px] font-bold tracking-widest uppercase text-white/40 mb-4">
          Corporate Governance
        </h3>
        <div className="divide-y divide-white/8">
          {GOVERNANCE_DOCS.map((doc) => (
            <button
              key={doc}
              className="w-full flex items-center justify-between py-4 text-sm text-white/70 hover:text-white transition-colors group"
            >
              <span>{doc}</span>
              <ArrowUpRight className="w-4 h-4 text-white/30 group-hover:text-white transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {/* SEC filings note */}
      <div className="mx-5 mb-10 border border-white/10 bg-white/[0.02] p-5">
        <p className="text-xs text-white/40 leading-relaxed">
          SpaceX files periodic reports with the Securities and Exchange Commission. All SEC filings 
          are available on the EDGAR database and in the Investor Resources section of this platform.
        </p>
        <button className="mt-3 flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase text-[#f97316]/80 hover:text-[#f97316] transition-colors">
          VIEW SEC FILINGS <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
    </MobileLayout>
  );
}
