import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail } from 'lucide-react';
import { useCreateAccessRequest } from '@workspace/api-client-react';
import { Link } from 'wouter';

import logo from '@assets/logo_1784064009733.png';
import moonBg from '@assets/section-f_1784066023012.webp';

const formSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});

export default function SignIn() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  });

  const createRequest = useCreateAccessRequest();

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createRequest.mutate(
      { data: { email: values.email } },
      {
        onSuccess: () => {
          setSubmittedEmail(values.email);
        },
        onError: () => {
          form.setError('email', { message: 'Failed to submit request. Please try again.' });
        }
      }
    );
  };

  return (
    <div className="min-h-[100dvh] w-full bg-black text-white relative overflow-hidden font-sans selection:bg-accent selection:text-white">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src={moonBg} 
          alt="Starship on Lunar Surface" 
          className="w-full h-full object-cover object-bottom opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black via-black/80 to-transparent"></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-10 w-full py-6 px-8 md:px-16 flex justify-between items-center">
        <Link href="/">
          <img src={logo} alt="SPCX Market" className="h-5 md:h-6 cursor-pointer" />
        </Link>
        <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-white/80">
          SPCX <span className="text-white/30">|</span> <span className="text-accent animate-pulse">●</span> OPEN
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center min-h-[calc(100dvh-100px)] px-4">
        <AnimatePresence mode="wait">
          {!submittedEmail ? (
            <motion.div
              key="state-a"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="w-full max-w-md"
            >
              <div className="backdrop-blur-xl bg-black/40 border border-white/10 p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>
                
                <h1 className="text-3xl font-bold tracking-tight mb-2 uppercase" style={{ fontFamily: "Inter, sans-serif" }}>Sign In</h1>
                <p className="text-sm text-white/60 mb-8">Access your brokerage account.</p>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 h-4 w-4 text-white/40" />
                      <input
                        {...form.register("email")}
                        type="email"
                        placeholder="Email address"
                        className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/30 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all rounded-none"
                        disabled={createRequest.isPending}
                        data-testid="input-email"
                      />
                    </div>
                    {form.formState.errors.email && (
                      <p className="text-xs text-red-400">{form.formState.errors.email.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={createRequest.isPending}
                    className="w-full bg-transparent border border-accent text-accent font-semibold tracking-widest text-xs py-4 hover:bg-accent hover:text-black transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 uppercase"
                    data-testid="button-submit-email"
                  >
                    {createRequest.isPending ? "Processing..." : "Continue →"}
                  </button>
                </form>

                <div className="flex items-center gap-4 my-6">
                  <div className="h-px bg-white/10 flex-1"></div>
                  <span className="text-xs text-white/30 uppercase tracking-widest">or</span>
                  <div className="h-px bg-white/10 flex-1"></div>
                </div>

                <button
                  type="button"
                  className="w-full bg-transparent border border-white/20 text-white/80 font-semibold tracking-widest text-xs py-4 hover:border-white/50 hover:text-white transition-all duration-300 uppercase"
                  data-testid="button-passkey"
                >
                  Sign In with Passkey
                </button>
              </div>

              <div className="mt-6 text-center">
                <a href="#" className="text-xs text-white/40 hover:text-white hover:underline underline-offset-4 transition-colors tracking-wider">
                  Request Access →
                </a>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="state-b"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
              className="w-full max-w-lg text-center"
            >
              <h2 className="text-4xl md:text-5xl font-bold tracking-tighter text-white mb-6 uppercase">
                Access Pending
              </h2>
              
              <div className="backdrop-blur-xl bg-black/40 border border-white/10 p-8 md:p-12 mb-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>
                <p className="text-white/60 mb-2 tracking-wide text-sm uppercase">Investor access requested for</p>
                <p className="text-accent text-xl md:text-2xl font-mono tracking-tight mb-6">
                  {submittedEmail}
                </p>
                
                <p className="text-white/80 text-sm md:text-base leading-relaxed">
                  Our team personally reviews every request.<br />
                  You'll hear back within 48 hours.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-xs tracking-widest uppercase font-semibold">
                <button 
                  onClick={() => { setSubmittedEmail(null); form.reset(); }}
                  className="text-white/50 hover:text-white transition-colors flex items-center gap-2"
                  data-testid="button-reset-email"
                >
                  ← Different Email
                </button>
                <span className="text-white/20 hidden sm:inline">|</span>
                <a 
                  href="mailto:ir@spcxipo.live" 
                  className="text-white/50 hover:text-white transition-colors"
                  data-testid="link-mailto"
                >
                  ir@spcxipo.live
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
