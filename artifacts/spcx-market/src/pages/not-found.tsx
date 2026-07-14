import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="w-full min-h-screen bg-black text-white flex flex-col items-center justify-center p-8 selection:bg-accent selection:text-white">
      <div className="max-w-md w-full text-center">
        <h1 className="text-[120px] font-bold leading-none tracking-tighter text-white/20 font-mono mb-8">
          404
        </h1>
        <h2 className="text-2xl tracking-[0.2em] font-semibold mb-4 uppercase">
          Signal Lost
        </h2>
        <p className="text-white/50 text-sm mb-12">
          The trajectory you requested could not be found or has been removed from the network.
        </p>
        <Link href="/" className="inline-block px-8 py-4 border border-white/30 text-white font-semibold tracking-[0.15em] text-xs hover:bg-white hover:text-black transition-colors duration-300">
          RETURN TO LAUNCHPAD
        </Link>
      </div>
    </div>
  );
}
