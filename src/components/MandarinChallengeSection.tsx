import { ArrowLeft, ArrowRight, Eye, Lightbulb, RotateCcw, Shuffle, Volume2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { MANDARIN_PHRASES } from '../data/tripData';

type HintStage = 0 | 1 | 2 | 3;

export function MandarinChallengeSection() {
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<HintStage>(0);
  const [speaking, setSpeaking] = useState(false);

  const phrase = MANDARIN_PHRASES[index];
  const supportsSpeech =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  function goToIndex(nextIndex: number) {
    const wrapped =
      (nextIndex + MANDARIN_PHRASES.length) % MANDARIN_PHRASES.length;
    setIndex(wrapped);
    setStage(0);
  }

  function pickRandom() {
    if (MANDARIN_PHRASES.length <= 1) return;
    let next = Math.floor(Math.random() * MANDARIN_PHRASES.length);
    if (next === index) {
      next = (index + 1) % MANDARIN_PHRASES.length;
    }
    setIndex(next);
    setStage(0);
  }

  function advanceHint() {
    setStage((prev) => (prev < 3 ? ((prev + 1) as HintStage) : prev));
  }

  function speakPhrase() {
    if (!supportsSpeech) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase.hanzi);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  const nextHintLabel =
    stage === 0
      ? 'Hint 1 · Show Pinyin'
      : stage === 1
        ? 'Hint 2 · Emoji Rebus'
        : stage === 2
          ? 'Reveal Meaning'
          : 'All Hints Shown';

  return (
    <section
      id="mandarin"
      data-scene="countdown"
      className="relative py-20 sm:py-28 px-6 max-w-6xl mx-auto scroll-mt-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-sm text-[#E85D3F] font-medium mb-2">
              Everyday Mandarin · HSK 2–3
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F3EF] text-balance">
              Can we guess what this says?
            </h2>
          </div>

          <p className="text-sm text-[#B6B9C0] max-w-sm leading-relaxed">
            Start from the characters alone, then unlock hints one step at a
            time: Pinyin first, then an emoji rebus before revealing the answer.
          </p>
        </div>

        <div className="bg-[#0F1319]/85 backdrop-blur-md border border-white/12 rounded-2xl p-6 sm:p-10">
          {/* Card Header Metadata + Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="flex items-center gap-2.5 text-xs text-[#9EA4B0]">
              <span className="text-[#E85D3F] font-medium">{phrase.level}</span>
              <span aria-hidden="true">·</span>
              <span>{phrase.context}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {index + 1} / {MANDARIN_PHRASES.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {supportsSpeech && (
                <button
                  type="button"
                  onClick={speakPhrase}
                  aria-label="Listen to Mandarin pronunciation"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    speaking
                      ? 'bg-[#E85D3F] border-[#E85D3F] text-white'
                      : 'bg-white/5 border-white/10 text-[#C8CCD4] hover:text-white hover:border-white/25'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen</span>
                </button>
              )}

              <button
                type="button"
                onClick={pickRandom}
                aria-label="Random phrase"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/5 hover:bg-white/10 text-[#C8CCD4] hover:text-white border border-white/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#E85D3F]" />
                <span>Random</span>
              </button>

              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => goToIndex(index - 1)}
                  aria-label="Previous phrase"
                  className="p-2 text-[#C8CCD4] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => goToIndex(index + 1)}
                  aria-label="Next phrase"
                  className="p-2 text-[#C8CCD4] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Simplified Chinese Stage */}
          <div className="py-8 sm:py-10 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={phrase.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div>
                  <p className="text-xs text-[#8C93A0] mb-2">
                    Simplified Chinese
                  </p>
                  <p
                    lang="zh-Hans"
                    className="text-3xl sm:text-5xl font-semibold tracking-wide text-[#F5F3EF] leading-snug"
                  >
                    {phrase.hanzi}
                  </p>
                </div>

                {/* Progressive Hints Stack */}
                <div className="space-y-4">
                  <AnimatePresence>
                    {stage >= 1 && (
                      <motion.div
                        key="hint-pinyin"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="bg-[#161B23] border border-white/10 rounded-xl px-5 py-4"
                      >
                        <p className="text-xs text-[#E85D3F] font-medium mb-1">
                          Hint 1 · Pinyin (Latin script)
                        </p>
                        <p className="text-lg sm:text-xl text-[#F5F3EF] font-medium tracking-wide">
                          {phrase.pinyin}
                        </p>
                      </motion.div>
                    )}

                    {stage >= 2 && (
                      <motion.div
                        key="hint-rebus"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="bg-[#161B23] border border-white/10 rounded-xl px-5 py-4"
                      >
                        <p className="text-xs text-[#E85D3F] font-medium mb-1">
                          Hint 2 · Emoji Rebus
                        </p>
                        <p className="text-2xl sm:text-3xl tracking-wider leading-relaxed">
                          {phrase.rebus}
                        </p>
                      </motion.div>
                    )}

                    {stage >= 3 && (
                      <motion.div
                        key="hint-meaning"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="bg-[#18202B] border border-white/15 rounded-xl px-5 py-5"
                      >
                        <p className="text-xs text-[#9CD3B0] font-medium mb-1">
                          Meaning
                        </p>
                        <p className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F3EF] leading-snug">
                          “{phrase.meaning}”
                        </p>
                        <p className="text-sm text-[#B6B9C0] mt-2.5 leading-relaxed">
                          {phrase.note}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Progressive Controls Bar */}
          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {stage < 3 ? (
                <button
                  type="button"
                  onClick={advanceHint}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#E85D3F] hover:bg-[#d54e31] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {stage === 2 ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <Lightbulb className="w-4 h-4" />
                  )}
                  <span>{nextHintLabel}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToIndex(index + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#E85D3F] hover:bg-[#d54e31] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Next phrase</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {stage > 0 && (
                <button
                  type="button"
                  onClick={() => setStage(0)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#C8CCD4] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset hints</span>
                </button>
              )}
            </div>

            {/* Direct stage selector for quick jumps */}
            <div className="flex items-center gap-1.5 text-xs text-[#9EA4B0]">
              <button
                type="button"
                onClick={() => setStage(1)}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  stage >= 1
                    ? 'text-[#F5F3EF] bg-white/10'
                    : 'hover:text-[#F5F3EF]'
                }`}
              >
                Pinyin
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setStage(2)}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  stage >= 2
                    ? 'text-[#F5F3EF] bg-white/10'
                    : 'hover:text-[#F5F3EF]'
                }`}
              >
                Rebus
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setStage(3)}
                className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  stage >= 3
                    ? 'text-[#F5F3EF] bg-white/10'
                    : 'hover:text-[#F5F3EF]'
                }`}
              >
                Answer
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
