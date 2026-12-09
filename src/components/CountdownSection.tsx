import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { DEPARTURE_ISO } from '../data/tripData';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  showSeconds: boolean;
  isPast: boolean;
}

function computeTimeLeft(targetMs: number): TimeLeft {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      showSeconds: false,
      isPast: true,
    };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  // Seconds only appear during the final 24 hours before takeoff
  const showSeconds = diff < 24 * 60 * 60 * 1000;
  return { days, hours, minutes, seconds, showSeconds, isPast: false };
}

function padTwo(val: number): string {
  return String(val).padStart(2, '0');
}

interface CountdownCellProps {
  value: string;
  label: string;
}

function CountdownCell({ value, label }: CountdownCellProps) {
  return (
    <div className="bg-[#0F1319]/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
      <div className="overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="block font-mono-tabular text-4xl sm:text-6xl font-semibold tracking-tight text-[#F5F3EF]"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-4 text-xs sm:text-sm text-[#A3A8B2] font-medium">
        {label}
      </span>
    </div>
  );
}

export function CountdownSection() {
  const targetMs = new Date(DEPARTURE_ISO).getTime();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetMs));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetMs));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [targetMs]);

  return (
    <section
      id="takeoff"
      data-scene="countdown"
      className="relative py-24 sm:py-32 px-6 max-w-6xl mx-auto"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-sm text-[#E85D3F] font-medium mb-2">
              Official Countdown
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F3EF] text-balance">
              {timeLeft.isPast
                ? 'The adventure has begun!'
                : 'Counting down until we take off'}
            </h2>
          </div>

          <p className="text-sm text-[#B6B9C0] max-w-sm leading-relaxed">
            Scheduled departure on Sunday, March 14, 2027 at 11:35 AM (Paris time)
            from Paris Charles-de-Gaulle Airport.
          </p>
        </div>

        {timeLeft.showSeconds ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <CountdownCell value={padTwo(timeLeft.hours)} label="Hours" />
            <CountdownCell value={padTwo(timeLeft.minutes)} label="Minutes" />
            <CountdownCell value={padTwo(timeLeft.seconds)} label="Seconds" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <CountdownCell value={String(timeLeft.days)} label="Days" />
            <CountdownCell value={padTwo(timeLeft.hours)} label="Hours" />
            <CountdownCell value={padTwo(timeLeft.minutes)} label="Minutes" />
          </div>
        )}

        {/* Clean full-width flight metadata strip */}
        <div className="mt-8 bg-[#0F1319]/75 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#9EA4B0] mb-1">Departure Airport</p>
            <p className="text-sm font-medium text-[#F5F3EF]">
              Paris Charles-de-Gaulle · CDG
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9EA4B0] mb-1">Destination</p>
            <p className="text-sm font-medium text-[#F5F3EF]">
              Chongqing Jiangbei · CKG
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9EA4B0] mb-1">Takeoff Date & Time</p>
            <p className="text-sm font-medium text-[#F5F3EF] font-mono-tabular">
              14/03/2027 · 11:35 CET
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9EA4B0] mb-1">Distance & Time Zone</p>
            <p className="text-sm font-medium text-[#F5F3EF] font-mono-tabular">
              ~8,470 km · UTC+8 (+7h)
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
