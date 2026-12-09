import { ArrowDown } from 'lucide-react';
import { motion } from 'motion/react';

export function HeroSection() {
  return (
    <section
      id="home"
      data-scene="hero"
      className="relative min-h-[100svh] flex flex-col justify-between pt-28 pb-10 px-6 max-w-6xl mx-auto"
    >
      <div aria-hidden="true" className="h-4" />

      <div className="max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#D6D3CD] mb-6 font-mono-tabular"
        >
          <span>Paris Charles-de-Gaulle (CDG)</span>
          <span aria-hidden="true" className="text-[#E85D3F]">→</span>
          <span>Chongqing Jiangbei (CKG)</span>
          <span aria-hidden="true">·</span>
          <span>March 14, 2027 · 11:35 AM</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-semibold tracking-tight text-[#F5F3EF] text-balance leading-[1.06]"
          style={{ fontSize: 'clamp(2.5rem, 5.5vw, 4.85rem)' }}
        >
          Welcome to our next adventure, Chongqing!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 max-w-2xl text-base sm:text-lg text-[#D0CEC8] leading-relaxed"
        >
          A vertical mountain city suspended above two rivers, lantern-lit cliffside
          alleys, and misty limestone canyons. Here is our shared trip journal counting
          down the days until takeoff together.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-wrap items-center gap-6"
        >
          <a
            href="#takeoff"
            className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium bg-[#E85D3F] text-white rounded-lg hover:bg-[#d54e31] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>See the countdown</span>
            <ArrowDown className="w-4 h-4" />
          </a>

          <a
            href="#facts-china"
            className="text-sm font-medium text-[#E4E1DB] hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-[#E85D3F] transition-colors whitespace-nowrap shrink-0"
          >
            Explore facts & activities
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-12 border-t border-white/10"
      >
        <div className="text-xs text-[#B6B9C0]">
          <span>Background: Hongyadong & Qiansimen Bridge</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>Yuzhong District, Chongqing</span>
        </div>

        <a
          href="#takeoff"
          className="inline-flex items-center gap-2 text-xs text-[#C8CCD4] hover:text-[#F5F3EF] transition-colors"
        >
          <span>Scroll to countdown</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
        </a>
      </motion.div>
    </section>
  );
}
