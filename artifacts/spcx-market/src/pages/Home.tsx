import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowUpRight, FileText, FileBarChart, Presentation, FilePieChart, Globe, Megaphone, TrendingUp, ChevronRight } from "lucide-react";
import logo from "@assets/logo_1784064009733.png";
import heroImg from "@assets/falcon-9_1784064133922.webp";

const MotionLink = motion(Link);

export default function Home() {
  return (
    <div className="w-full bg-black text-white min-h-screen font-sans selection:bg-accent selection:text-white overflow-x-hidden">
      
      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 py-6 px-8 md:px-16 flex justify-between items-center transition-all duration-300 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-[2px]">
        <Link href="/" className="flex items-center">
          <img src={logo} alt="SPCX Market" className="h-6 md:h-8" />
        </Link>
        <Link href="/signin" className="text-xs md:text-sm font-semibold tracking-[0.2em] text-white/90 hover:text-white hover:underline underline-offset-8 decoration-accent transition-all">
          SIGN IN
        </Link>
      </nav>

      {/* HERO SECTION */}
      <section className="relative w-full h-[100svh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImg} 
            alt="Falcon 9 Landing" 
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/60 md:bg-black/40"></div>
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
              <motion.button 
                whileHover={{ backgroundColor: "rgba(255, 255, 255, 1)", color: "rgba(0, 0, 0, 1)" }}
                className="px-8 py-4 border border-white/50 text-white font-semibold tracking-[0.15em] text-xs transition-colors duration-300 flex items-center justify-center gap-2"
              >
                PROSPECTUS <ArrowUpRight className="w-4 h-4" />
              </motion.button>
              <motion.button 
                whileHover={{ backgroundColor: "rgba(255, 90, 0, 1)", borderColor: "rgba(255, 90, 0, 1)" }}
                className="px-8 py-4 border border-white/30 text-white font-semibold tracking-[0.15em] text-xs transition-colors duration-300 flex items-center justify-center gap-2 hover:border-accent group"
              >
                ANNOUNCEMENT <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </div>
          </motion.div>
        </div>
        
        {/* Scroll indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1, duration: 1 }}
        >
          <div className="w-[1px] h-16 bg-gradient-to-b from-white to-transparent"></div>
        </motion.div>
      </section>

      {/* SPCX MARKET DATA */}
      <section className="w-full bg-black py-16 md:py-24 border-b border-white/10 relative z-20">
        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4 mb-12"
          >
            <div className="h-[2px] w-8 bg-accent"></div>
            <h2 className="text-xs md:text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">Market Overview</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-x-0 md:divide-x divide-white/10">
            {[
              { label: "Current Price", value: "$342.80", change: "+1.2%", positive: true },
              { label: "Market Cap", value: "$67.4B", change: null, positive: null },
              { label: "Day Change", value: "+2.4%", change: "+$8.23", positive: true },
              { label: "Volume", value: "1.2M", change: "Shares", positive: null },
            ].map((metric, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col md:px-8 first:px-0"
              >
                <p className="text-xs text-white/50 tracking-[0.1em] uppercase mb-2">{metric.label}</p>
                <p className="text-3xl md:text-4xl font-mono tracking-tight text-white mb-2">{metric.value}</p>
                {metric.change && (
                  <p className={`text-xs font-mono tracking-wider ${metric.positive ? 'text-green-500' : 'text-white/40'}`}>
                    {metric.change}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST ANNOUNCEMENTS */}
      <section className="w-full bg-[#050505] py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="h-[2px] w-8 bg-accent"></div>
                <h2 className="text-xs md:text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">Press & News</h2>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold tracking-tight text-white">LATEST ANNOUNCEMENTS</h3>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Link href="/news" className="text-xs tracking-[0.15em] font-medium text-accent hover:text-white transition-colors flex items-center gap-2 uppercase">
                View All <ArrowUpRight className="w-3 h-3" />
              </Link>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                date: "OCTOBER 14, 2026", 
                title: "SPCX Market Announces Q3 Financial Results & Orbital Launch Milestones", 
                tag: "EARNINGS" 
              },
              { 
                date: "SEPTEMBER 28, 2026", 
                title: "Starlink V3 Deployment Reaches 98% Global Coverage Targeting New Revenue Goals", 
                tag: "MILESTONE" 
              },
              { 
                date: "SEPTEMBER 12, 2026", 
                title: "Mars Transit Infrastructure Funding Round Successfully Closes at $4.2B", 
                tag: "CAPITAL" 
              }
            ].map((news, i) => (
              <motion.a
                href="#"
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className="group flex flex-col p-8 border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300 hover:border-white/30"
              >
                <div className="flex justify-between items-start mb-6">
                  <span className="text-[10px] tracking-[0.2em] text-accent font-semibold px-2 py-1 border border-accent/30 bg-accent/10">{news.tag}</span>
                  <ArrowUpRight className="w-5 h-5 text-white/30 group-hover:text-white transition-colors" />
                </div>
                <p className="text-xs text-white/50 tracking-widest font-mono mb-4">{news.date}</p>
                <h4 className="text-lg md:text-xl font-medium leading-snug text-white/90 group-hover:text-white transition-colors">
                  {news.title}
                </h4>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* INVESTOR RESOURCES */}
      <section className="w-full bg-black py-24 md:py-32 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4 mb-16"
          >
            <div className="h-[2px] w-8 bg-accent"></div>
            <h2 className="text-xs md:text-sm font-semibold tracking-[0.2em] text-white/70 uppercase">Documentation</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Financial Reports", icon: FileBarChart, desc: "Quarterly and annual financial results." },
              { title: "SEC Filings", icon: FileText, desc: "Form 10-K, 10-Q, 8-K and other filings." },
              { title: "Annual Reports", icon: FilePieChart, desc: "Yearly performance and strategic overview." },
              { title: "Corporate Governance", icon: Globe, desc: "Board of Directors and committee charters." },
              { title: "Press Releases", icon: Megaphone, desc: "Company news and official statements." },
              { title: "Events & Presentations", icon: Presentation, desc: "Upcoming webcasts and past transcripts." }
            ].map((resource, i) => (
              <motion.a
                href="#"
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group flex items-start gap-6 p-6 border border-white/5 hover:border-white/20 hover:bg-white/[0.02] transition-all duration-300"
              >
                <div className="p-3 bg-white/5 group-hover:bg-accent/20 group-hover:text-accent transition-colors text-white/70">
                  <resource.icon className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white/90 group-hover:text-white mb-2">{resource.title}</h4>
                  <p className="text-sm text-white/50 leading-relaxed">{resource.desc}</p>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full bg-[#020202] py-12 md:py-16 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-8 md:px-16 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="flex flex-col gap-6">
            <img src={logo} alt="SPCX Market" className="h-5 opacity-80" />
            <p className="text-xs text-white/40 tracking-wider">
              &copy; 2026 SPCX Market, Inc. All Rights Reserved.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-8">
            <a href="#" className="text-xs tracking-[0.1em] text-white/50 hover:text-white transition-colors uppercase">Privacy Policy</a>
            <a href="#" className="text-xs tracking-[0.1em] text-white/50 hover:text-white transition-colors uppercase">Terms of Use</a>
            <a href="#" className="text-xs tracking-[0.1em] text-white/50 hover:text-white transition-colors uppercase">Contact IR</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
