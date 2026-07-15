import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, User, Phone, ArrowUpRight, Check } from 'lucide-react';
import { useCreateAccessRequest } from '@workspace/api-client-react';
import { Link } from 'wouter';
import logo from '@assets/logo_1784064009733.png';
import falconBg from '@assets/falcon-heavy_1784073785073.webp';

const formSchema = z.object({
  name: z.string().min(2, 'Please enter your full name.'),
  email: z.string().email('Please enter a valid Gmail or email address.'),
  phone: z.string().min(7, 'Please enter a valid phone number.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function SignUp() {
  const [submittedData, setSubmittedData] = useState<FormValues | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '', phone: '' },
  });

  const createRequest = useCreateAccessRequest();

  const onSubmit = (values: FormValues) => {
    createRequest.mutate(
      { data: { email: values.email, name: values.name, phone: values.phone } },
      {
        onSuccess: () => setSubmittedData(values),
        onError: () => {
          form.setError('email', { message: 'Failed to submit. Please try again.' });
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] w-full bg-black text-white relative overflow-hidden font-sans">
      {/* Falcon Heavy background */}
      <div className="absolute inset-0 z-0">
        <img
          src={falconBg}
          alt="Falcon Heavy engines"
          className="w-full h-full object-cover object-center opacity-90"
        />
        {/* Dark gradient overlay — heavier on left/top for the form */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/70" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 w-full py-6 px-8 md:px-16 flex justify-between items-center">
        <Link href="/">
          <img src={logo} alt="SPCX Market" className="h-5 md:h-6 cursor-pointer" />
        </Link>
        <div className="flex items-center gap-6 text-xs font-semibold tracking-widest">
          <Link href="/signin" className="text-white/60 hover:text-white transition-colors">
            SIGN IN
          </Link>
          <Link href="/dashboard" className="text-white/60 hover:text-white transition-colors">
            MARKETS
          </Link>
        </div>
      </nav>

      {/* Content */}
      <main className="relative z-10 flex flex-col items-start justify-center min-h-[calc(100dvh-90px)] px-8 md:px-16">
        <AnimatePresence mode="wait">
          {!submittedData ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="w-full max-w-md"
            >
              {/* Label */}
              <p className="text-[#f97316] text-xs font-bold tracking-[0.3em] mb-3 uppercase">
                Request Investor Access
              </p>

              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter uppercase mb-2">
                Join SPCX
              </h1>
              <p className="text-white/50 text-sm mb-8">
                Apply for access to the SpaceX investor relations platform.
                Our team reviews every request personally.
              </p>

              <div className="backdrop-blur-xl bg-black/50 border border-white/12 p-8 shadow-2xl">
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  {/* Name */}
                  <div>
                    <label className="text-[10px] font-bold tracking-widest uppercase text-white/40 block mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3.5 h-4 w-4 text-white/35" />
                      <input
                        {...form.register('name')}
                        type="text"
                        placeholder="Your full name"
                        autoComplete="name"
                        className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/25 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all"
                        disabled={createRequest.isPending}
                      />
                    </div>
                    {form.formState.errors.name && (
                      <p className="text-xs text-red-400 mt-1">{form.formState.errors.name.message}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="text-[10px] font-bold tracking-widest uppercase text-white/40 block mb-1.5">
                      Gmail / Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 h-4 w-4 text-white/35" />
                      <input
                        {...form.register('email')}
                        type="email"
                        placeholder="you@gmail.com"
                        autoComplete="email"
                        className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/25 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all"
                        disabled={createRequest.isPending}
                      />
                    </div>
                    {form.formState.errors.email && (
                      <p className="text-xs text-red-400 mt-1">{form.formState.errors.email.message}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="text-[10px] font-bold tracking-widest uppercase text-white/40 block mb-1.5">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3.5 h-4 w-4 text-white/35" />
                      <input
                        {...form.register('phone')}
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        autoComplete="tel"
                        className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/25 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f97316] focus:border-[#f97316] transition-all"
                        disabled={createRequest.isPending}
                      />
                    </div>
                    {form.formState.errors.phone && (
                      <p className="text-xs text-red-400 mt-1">{form.formState.errors.phone.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={createRequest.isPending}
                    className="w-full bg-transparent border border-[#f97316] text-[#f97316] font-bold tracking-widest text-xs py-4 hover:bg-[#f97316] hover:text-black transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 uppercase mt-2"
                  >
                    {createRequest.isPending ? 'Submitting…' : <>Request Access <ArrowUpRight className="w-4 h-4" /></>}
                  </button>
                </form>

                <p className="text-center text-xs text-white/30 mt-5">
                  Already approved?{' '}
                  <Link href="/signin" className="text-white/60 hover:text-white underline underline-offset-4 transition-colors">
                    Sign in
                  </Link>
                </p>
              </div>

              <p className="text-xs text-white/20 mt-5 leading-relaxed">
                For qualified investors only. Not FDIC insured. By submitting, you agree to our terms.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="w-full max-w-lg"
            >
              {/* Success icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-6"
              >
                <Check className="w-7 h-7 text-emerald-400" />
              </motion.div>

              <h2 className="text-4xl md:text-5xl font-bold tracking-tighter text-white mb-4 uppercase">
                Access Pending
              </h2>

              <div className="backdrop-blur-xl bg-black/50 border border-white/12 p-8 mb-6">
                <p className="text-white/50 text-sm mb-5 uppercase tracking-widest">Your request has been received</p>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm">
                    <User className="w-4 h-4 text-white/30" />
                    <span className="text-white/80">{submittedData.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-white/30" />
                    <span className="text-[#f97316] font-mono">{submittedData.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-white/30" />
                    <span className="text-white/80">{submittedData.phone}</span>
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5">
                  <p className="text-white/70 text-sm leading-relaxed">
                    Our team personally reviews every request.<br />
                    You'll receive an email at <strong className="text-white">{submittedData.email}</strong> once your account is approved — typically within 48 hours.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start gap-4 text-xs tracking-widest uppercase font-semibold">
                <button
                  onClick={() => { setSubmittedData(null); form.reset(); }}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  ← Submit Another
                </button>
                <Link href="/signin" className="text-[#f97316]/70 hover:text-[#f97316] transition-colors">
                  Sign In →
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
