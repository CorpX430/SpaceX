import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowUpRight, FileText, FileBarChart, Presentation, FilePieChart, Globe, Megaphone, TrendingUp, ChevronRight, UserPlus } from "lucide-react";
import logo from "@assets/logo_1784064009733.png";
import moonBg from "@assets/section-f_1784066023012.webp";

export default function Home() {
  return (
    <div className="w-full bg-black text-white min-h-screen font-sans selection:bg-accent selection:text-white overflow-x-hidden">

      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 py-6 px-8 md:px-16 flex justify-between items-center transition-all duration-300 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-[2px]">
        <Link href="/" className="flex items-center">
          <img src={logo} alt="SPCX Market" className="h-6 md:h-8" />
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-xs md:text-sm font-semibold tracking-[0.18em] text-white/70 hover:text-white hover:underline underline-offset-8 decoration-white/40 transition-all">
            MARKETS
          </Link>
          <Link href="/signin" className="text-xs md:text-sm font-semibold tracking-[0.18em] text-white/70 hover:text-white hover:underline underline-offset-8 decoration-white/40 transition-all">
            SIGN IN
          </Link>
        </div>
      </nav>

      {/* HERO SECTION — Starship lunar background */}
      <section className="relative w-full h-[100svh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={moonBg}
            alt="Starship on Lunar Surface"
            className="w-full h-full object-cover object-bottom"
          />
          <div className="absolute inset-0 bg-black/55 md:bg-black/45"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-8 md:px-16 flex flex-col items-start mt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <p className="text-accent font-medium tracking-[0.3em] text-xs md:text-sm mb-4">
              NOW TRADING &middot; SPCX
            </p>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter text-white mb-8 uppercase" style={{ fontFamily: "Inter, sans-serif" }}>
              Investor <br /> Relations
            </h1>

            <div className="flex flex-col sm:flex-row gap-4">
              {/* Primary: Request Access */}
              <Link href="/signup">
                <motion.div
                  whileHover={{ backgroundColor: "rgba(249, 115, 22, 1)", borderColor: "rgba(249, 115, 22, 1)" }}
                  className="px-8 py-4 border border-[#f97316] text-[#f97316] font-semibold tracking-[0.15em] text-xs transition-colors duration-300 flex items-center justify-center gap-2 hover:text-black group cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 group-hover:scale-110 transition-transform" /> REQUEST ACCESS
                </motion.div>
              </Link>
              {/* Secondary: Live Markets */}
              <Link href="/dashboard">
                <motion.div
                  whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.08)", borderColor: "rgba(255, 255, 255, 0.5)" }}
                  className="px-8 py-4 border border-white/30 text-white/80 font-semibold tracking-[0.15em] text-xs transition-colors duration-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  LIVE MARKETS <TrendingUp className="w-4 h-4" />
                </motion.div>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent animate-pulse"></div>
        </motion.div>
      </section>

      {/* LIVE TICKER STRIP */}
      <div className="bg-zinc-950 border-y border-white/10 py-3 px-8 overflow-hidden">
        <div className="flex items-center gap-8 text-xs font-mono text-white/50 whitespace-nowrap">
          <span className="text-white/80 font-semibold">SPCX</span>
          <Link href="/dashboard" className="text-accent hover:underline">View Live Chart →</Link>
          <span className="text-white/30">|</span>
          <span>NASDAQ · USD · IPO TOKEN</span>
          <span className="text-white/30">|</span>
          <span className="text-white/40">SPCX Investor Relations Platform — Private</span>
        </div>
      </div>

      {/* ANNOUNCEMENTS */}
      <section className="py-20 px-8 md:px-16 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-10">
          <div>
            <p className="text-accent tracking-[0.25em] text-xs mb-2 flex items-center gap-2">
              <Megaphone className="w-3 h-3" /> LATEST
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight uppercase">Announcements</h2>
          </div>
          <ChevronRight className="w-5 h-5 text-white/30" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10">
          {[
            {
              date: "JUL 2026",
              tag: "STARSHIP",
              title: "Starship Flight 12 achieves full orbital insertion",
              desc: "SpaceX's Starship successfully completed a full orbital trajectory with payload deployment."
            },
            {
              date: "JUN 2026",
              tag: "STARLINK",
              title: "Starlink surpasses 10 million active subscribers",
              desc: "Global constellation reaches milestone with 7,000 operational satellites providing coverage to 110 countries."
            },
            {
              date: "JUN 2026",
              tag: "IPO",
              title: "SPCX token listing on NASDAQ approved",
              desc: "SpaceX's tokenized equity instrument is now available for qualified investors through the SPCX Market platform."
            }
          ].map((item) => (
            <div key={item.title} className="bg-zinc-950 p-7 group cursor-pointer hover:bg-zinc-900/80 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-mono text-white/30 tracking-widest">{item.date}</span>
                <span className="text-[10px] font-semibold tracking-widest text-accent border border-accent/30 px-2 py-0.5">
                  {item.tag}
                </span>
              </div>
              <h3 className="text-base font-semibold leading-snug mb-3 text-white group-hover:text-accent transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-white/50 leading-relaxed">{item.desc}</p>
              <div className="mt-5 flex items-center gap-1.5 text-xs text-white/30 group-hover:text-accent/60 transition-colors">
                Read more <ArrowUpRight className="w-3 h-3" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MARKET DATA SECTION */}
      <section className="py-16 px-8 md:px-16 bg-zinc-950">
        <div className="max-w-7xl mx-auto">
          <p className="text-accent tracking-[0.25em] text-xs mb-2 flex items-center gap-2">
            <TrendingUp className="w-3 h-3" /> MARKET DATA
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight uppercase mb-10">SPCX Performance</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10">
            {[
              { label: "Current Price", value: "$147.62", sub: "NASDAQ · USD" },
              { label: "Market Cap", value: "$1.92T", sub: "13.00B shares" },
              { label: "52W Range", value: "$135 – $178", sub: "Last 52 weeks" },
              { label: "Avg Daily Vol", value: "25.69M", sub: "30-day average" },
            ].map((item) => (
              <div key={item.label} className="bg-[#0a0a0a] p-7">
                <p className="text-[10px] text-white/40 tracking-widest uppercase mb-2">{item.label}</p>
                <p className="text-2xl font-bold tracking-tight">{item.value}</p>
                <p className="text-xs text-white/30 mt-1">{item.sub}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link href="/dashboard">
              <motion.button
                whileHover={{ backgroundColor: "rgba(249, 115, 22, 0.1)", borderColor: "rgba(249, 115, 22, 0.6)" }}
                className="px-8 py-3.5 border border-white/20 text-white/70 font-semibold tracking-[0.15em] text-xs transition-all duration-300 flex items-center gap-2 mx-auto hover:text-accent"
              >
                VIEW LIVE DASHBOARD <TrendingUp className="w-4 h-4" />
              </motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* INVESTOR RESOURCES */}
      <section className="py-20 px-8 md:px-16 max-w-7xl mx-auto">
        <p className="text-accent tracking-[0.25em] text-xs mb-2">RESOURCES</p>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight uppercase mb-10">Investor Resources</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: FileText, title: "Annual Report", desc: "FY 2025 financial overview and forward guidance" },
            { icon: FileBarChart, title: "SEC Filings", desc: "Regulatory documents and disclosure statements" },
            { icon: Presentation, title: "Investor Day", desc: "Full presentation deck from SpaceX Investor Day" },
            { icon: FilePieChart, title: "SPCX Prospectus", desc: "Token structure, rights, and redemption terms" },
            { icon: Globe, title: "Starlink Revenue", desc: "Quarterly satellite internet performance metrics" },
            { icon: Megaphone, title: "Press Releases", desc: "Official SpaceX investor communications" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="border border-white/10 p-6 group hover:border-accent/30 transition-all duration-300 cursor-pointer hover:bg-accent/[0.02]">
              <Icon className="w-5 h-5 text-accent/70 mb-4 group-hover:text-accent transition-colors" />
              <h3 className="text-sm font-semibold tracking-wide mb-2">{title}</h3>
              <p className="text-xs text-white/45 leading-relaxed">{desc}</p>
              <div className="mt-4 flex items-center gap-1 text-[10px] text-white/25 group-hover:text-accent/50 transition-colors">
                Download <ArrowUpRight className="w-3 h-3" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REQUEST ACCESS CTA BAND */}
      <section className="py-16 px-8 md:px-16 bg-zinc-950 border-t border-white/8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tighter uppercase mb-2">Ready to Invest?</h3>
            <p className="text-white/50 text-sm max-w-md">
              Apply for investor access to the SPCX Market platform and get real-time exposure to SpaceX.
            </p>
          </div>
          <Link href="/signup">
            <motion.div
              whileHover={{ backgroundColor: "rgba(249, 115, 22, 1)" }}
              className="px-10 py-4 border border-[#f97316] text-[#f97316] font-bold tracking-[0.18em] text-xs transition-colors duration-300 flex items-center gap-2 hover:text-black group cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" /> REQUEST ACCESS
            </motion.div>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 py-10 px-8 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <img src={logo} alt="SPCX Market" className="h-5 mb-3 opacity-60" />
            <p className="text-xs text-white/30 max-w-sm leading-relaxed">
              SPCX Market is the official investor relations platform for Space Exploration Technologies Corp. 
              Not FDIC insured. For qualified investors only.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2 text-xs text-white/30">
            <a href="mailto:ir@spcxipo.live" className="hover:text-white transition-colors">ir@spcxipo.live</a>
            <span>© {new Date().getFullYear()} SPCX Market. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
