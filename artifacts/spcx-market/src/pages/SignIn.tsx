import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Loader2, Fingerprint, AlertCircle } from 'lucide-react';
import { useLoginAccessRequest } from '@workspace/api-client-react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/context/AuthContext';

import logo from '@assets/logo_1784064009733.png';
import moonBg from '@assets/section-f_1784066023012.webp';

const formSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});

type FormValues = z.infer<typeof formSchema>;

type LoginError = {
  kind: 'pending' | 'declined' | 'notfound' | 'error';
  message: string;
};

export default function SignIn() {
  const [loginError, setLoginError] = useState<LoginError | null>(null);
  const { login } = useAuth();
  const [, navigate] = useLocation();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '' },
  });

  const loginMutation = useLoginAccessRequest();

  const onSubmit = (values: FormValues) => {
    setLoginError(null);
    loginMutation.mutate(
      { data: { email: values.email } },
      {
        onSuccess: (data) => {
          login({
            id: data.id,
            email: data.email,
            name: data.name ?? null,
            phone: data.phone ?? null,
            tokenBalance: data.tokenBalance,
            status: data.status,
          });
          navigate('/dashboard');
        },
        onError: (err: unknown) => {
          const res = (err as { response?: { data?: { error?: string; status?: string } } })?.response?.data;
          if (res?.status === 'pending') {
            setLoginError({ kind: 'pending', message: 'Your access request is still pending review. You\'ll receive an email once approved.' });
          } else if (res?.status === 'declined') {
            setLoginError({ kind: 'declined', message: 'Your access request was not approved. Contact ir@spcxipo.live for more information.' });
          } else if ((err as { response?: { status?: number } })?.response?.status === 404) {
            setLoginError({ kind: 'notfound', message: 'No account found for this email. Please request access first.' });
          } else {
            setLoginError({ kind: 'error', message: 'Something went wrong. Please try again.' });
          }
        },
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
          className="w-full h-full object-cover object-bottom opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/75 to-black/90" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 w-full py-6 px-8 md:px-16 flex justify-between items-center">
        <Link href="/">
          <img src={logo} alt="SPCX Market" className="h-5 md:h-6 cursor-pointer" />
        </Link>
        <div className="flex items-center gap-5 text-xs font-semibold tracking-widest text-white/60">
          <Link href="/signup" className="hover:text-white transition-colors">REQUEST ACCESS</Link>
          <span className="text-white/20">|</span>
          <span className="text-accent animate-pulse">●</span> OPEN
        </div>
      </nav>

      {/* Main */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center min-h-[calc(100dvh-100px)] px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key="signin"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="w-full max-w-md"
          >
            <div className="backdrop-blur-xl bg-black/45 border border-white/12 p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

              <h1 className="text-3xl font-bold tracking-tight mb-1 uppercase">Sign In</h1>
              <p className="text-sm text-white/50 mb-7">Access your SPCX brokerage account.</p>

              {/* Error state */}
              {loginError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-start gap-3 p-4 mb-6 border text-sm leading-relaxed ${
                    loginError.kind === 'pending'
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                      : 'border-red-500/30 bg-red-500/10 text-red-300'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p>{loginError.message}</p>
                    {loginError.kind === 'notfound' && (
                      <Link href="/signup">
                        <span className="text-[#f97316] hover:underline cursor-pointer text-xs mt-1 block">
                          Request access →
                        </span>
                      </Link>
                    )}
                  </div>
                </motion.div>
              )}

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 h-4 w-4 text-white/35" />
                    <input
                      {...form.register('email')}
                      type="email"
                      placeholder="Email address"
                      autoComplete="email"
                      className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/25 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all"
                      disabled={loginMutation.isPending}
                    />
                  </div>
                  {form.formState.errors.email && (
                    <p className="text-xs text-red-400 mt-1">{form.formState.errors.email.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="w-full bg-transparent border border-accent text-accent font-bold tracking-widest text-xs py-4 hover:bg-accent hover:text-black transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 uppercase"
                >
                  {loginMutation.isPending
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Checking…</>
                    : 'Sign In →'}
                </button>
              </form>

              <div className="flex items-center gap-4 my-6">
                <div className="h-px bg-white/8 flex-1" />
                <span className="text-xs text-white/25 uppercase tracking-widest">or</span>
                <div className="h-px bg-white/8 flex-1" />
              </div>

              <button
                type="button"
                className="w-full bg-transparent border border-white/15 text-white/70 font-bold tracking-widest text-xs py-4 hover:border-white/40 hover:text-white transition-all duration-300 uppercase flex items-center justify-center gap-2"
              >
                <Fingerprint className="w-4 h-4" /> Sign In with Passkey
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-xs text-white/35">
                Don't have an account?{' '}
                <Link href="/signup" className="text-white/60 hover:text-white underline underline-offset-4 transition-colors">
                  Request access →
                </Link>
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
