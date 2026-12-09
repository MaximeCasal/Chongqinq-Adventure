import type { User } from 'firebase/auth';
import { Plus, Shuffle, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState, type FormEvent } from 'react';
import type { FactCategory, TripFact } from '../data/tripData';

interface FactsSectionProps {
  facts: TripFact[];
  user: User | null;
  onAddFact: (input: {
    title: string;
    body: string;
    category: FactCategory;
    authorName: string;
  }) => Promise<void>;
  onDeleteFact: (fact: TripFact) => Promise<void>;
  onSignIn: () => Promise<void>;
  localCount: number;
  onSyncLocalFacts: () => Promise<void>;
}

const CATEGORY_LABELS: Record<FactCategory, string> = {
  china: 'China',
  chongqing: 'Chongqing',
  shared: 'Added by us',
};

export function FactsSection({
  facts,
  user,
  onAddFact,
  onDeleteFact,
  onSignIn,
  localCount,
  onSyncLocalFacts,
}: FactsSectionProps) {
  const [spotlightId, setSpotlightId] = useState<string>(() => facts[0]?.id || '');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const chinaFacts = useMemo(
    () => facts.filter((f) => f.category === 'china'),
    [facts],
  );
  const chongqingFacts = useMemo(
    () => facts.filter((f) => f.category === 'chongqing'),
    [facts],
  );
  const userFacts = useMemo(
    () => facts.filter((f) => f.isUserAdded || f.category === 'shared'),
    [facts],
  );

  const spotlightFact = useMemo(
    () => facts.find((f) => f.id === spotlightId) || facts[0],
    [facts, spotlightId],
  );

  function pickRandomFact() {
    if (facts.length <= 1) return;
    const pool = facts.filter((f) => f.id !== spotlightFact?.id);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) {
      setSpotlightId(chosen.id);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    const effectiveAuthor = (
      user?.displayName?.split(' ')[0] || 'Us'
    ).slice(0, 80);

    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      setFormError('Title must be between 3 and 120 characters.');
      return;
    }
    if (trimmedBody.length < 8 || trimmedBody.length > 500) {
      setFormError('Fact must be between 8 and 500 characters.');
      return;
    }

    try {
      setSubmitting(true);
      await onAddFact({
        title: trimmedTitle,
        body: trimmedBody,
        category: 'shared',
        authorName: effectiveAuthor,
      });
      setTitle('');
      setBody('');
      setFormSuccess(
        user
          ? 'Fact posted and synced to our shared journal.'
          : 'Fact saved locally on this device.',
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not save this fact right now.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function renderFactCard(fact: TripFact, index: number) {
    const canDelete =
      fact.isUserAdded &&
      (fact.isLocalOnly || (user && fact.authorId === user.uid));

    return (
      <motion.article
        key={fact.id}
        layout
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.24) }}
        className="bg-[#0F1319]/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-white/20 transition-colors"
      >
        <div>
          <div className="flex items-center justify-between gap-3 text-xs text-[#9EA4B0] mb-3">
            <div className="flex items-center gap-2 truncate">
              <span className="text-[#E85D3F] font-medium">
                {CATEGORY_LABELS[fact.category]}
              </span>
              {fact.isLocalOnly && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Local</span>
                </>
              )}
            </div>

            {canDelete && (
              <button
                type="button"
                onClick={() => onDeleteFact(fact)}
                aria-label={`Delete fact ${fact.title}`}
                className="p-1.5 text-[#9EA4B0] hover:text-[#E85D3F] rounded-md transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <h3 className="font-display text-xl font-semibold text-[#F5F3EF] leading-snug mb-3">
            {fact.title}
          </h3>
          <p className="text-sm text-[#C8CCD4] leading-relaxed">{fact.body}</p>
        </div>
      </motion.article>
    );
  }

  return (
    <div data-scene="facts" className="relative py-20 px-6 max-w-6xl mx-auto space-y-24">
      {/* Random Fact Spotlight */}
      {spotlightFact && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="bg-[#10151C]/85 backdrop-blur-md border border-white/12 rounded-2xl p-7 sm:p-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <p className="text-xs text-[#E85D3F] font-medium mb-1">
                Random Discovery
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F3EF]">
                Fact of the Moment
              </h2>
            </div>

            <button
              type="button"
              onClick={pickRandomFact}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-white/10 hover:bg-white/15 text-[#F5F3EF] border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F]"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#E85D3F]" />
              <span>Draw another fact</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={spotlightFact.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="pt-6"
            >
              <p className="text-xs text-[#9EA4B0] mb-2">
                {CATEGORY_LABELS[spotlightFact.category]}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F3EF] mb-3 text-balance">
                {spotlightFact.title}
              </h3>
              <p className="text-base text-[#D0CEC8] leading-relaxed max-w-3xl">
                {spotlightFact.body}
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}

      {/* Section 1: China in General */}
      <section id="facts-china" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm text-[#E85D3F] font-medium mb-2">
              01. China in General
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F3EF] text-balance">
              Good to know before we land
            </h2>
          </div>
          <p className="text-sm text-[#A3A8B2] font-mono-tabular">
            {chinaFacts.length} facts
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {chinaFacts.map((fact, idx) => renderFactCard(fact, idx))}
        </div>
      </section>

      {/* Section 2: Chongqing */}
      <section id="facts-chongqing" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm text-[#E85D3F] font-medium mb-2">
              02. Chongqing Focus
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F3EF] text-balance">
              Curiosities of the mountain city
            </h2>
          </div>
          <p className="text-sm text-[#A3A8B2] font-mono-tabular">
            {chongqingFacts.length} facts
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {chongqingFacts.map((fact, idx) => renderFactCard(fact, idx))}
        </div>
      </section>

      {/* Section 3: Simplified Collaborative Fact Addition */}
      <section id="add-fact" className="space-y-8 scroll-mt-24">
        <div className="bg-[#0F1319]/85 backdrop-blur-md border border-white/12 rounded-2xl p-7 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm text-[#E85D3F] font-medium">
                03. Our Shared Notes
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#F5F3EF] text-balance">
                Add your own fact
              </h2>
              <p className="text-sm text-[#C8CCD4] leading-relaxed">
                Found a surprising detail, a travel tip, or a cool story before
                March 14, 2027? Just give it a title, write a note, and post it
                here.
              </p>

              {!user ? (
                <div className="pt-2 space-y-3">
                  <p className="text-xs text-[#9EA4B0] leading-relaxed">
                    Your notes save right away on this device. Sign in with
                    Google anytime to sync them across both of our devices.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="inline-flex items-center px-4 py-2 text-xs font-medium text-[#F5F3EF] bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors cursor-pointer"
                  >
                    Sync with Google
                  </button>
                </div>
              ) : (
                <div className="pt-2 space-y-3">
                  <p className="text-xs text-[#A3A8B2]">
                    Signed in as{' '}
                    <span className="text-[#F5F3EF] font-medium">
                      {user.displayName || user.email}
                    </span>{' '}
                    · Shared sync active.
                  </p>
                  {localCount > 0 && (
                    <button
                      type="button"
                      onClick={onSyncLocalFacts}
                      className="inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-[#E85D3F] hover:bg-[#d54e31] rounded-lg transition-colors cursor-pointer"
                    >
                      Sync {localCount} local fact{localCount > 1 ? 's' : ''} to
                      cloud
                    </button>
                  )}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
              <div>
                <label
                  htmlFor="fact-title"
                  className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                >
                  Title
                </label>
                <input
                  id="fact-title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. The deepest subway station in China"
                  className="w-full px-4 py-2.5 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="fact-body"
                    className="block text-xs font-medium text-[#C8CCD4]"
                  >
                    Fact or note
                  </label>
                  <span className="text-xs text-[#8C93A0] font-mono-tabular">
                    {body.length}/500
                  </span>
                </div>
                <textarea
                  id="fact-body"
                  required
                  minLength={8}
                  maxLength={500}
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write whatever you discovered..."
                  className="w-full px-4 py-2.5 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F] resize-y"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs text-[#FF8A75]">
                  {formError}
                </p>
              )}
              {formSuccess && (
                <p role="status" className="text-xs text-[#9CD3B0]">
                  {formSuccess}
                </p>
              )}

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#E85D3F] hover:bg-[#d54e31] text-white rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Plus className="w-4 h-4" />
                  <span>{submitting ? 'Posting...' : 'Post fact'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {userFacts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {userFacts.map((fact, idx) => renderFactCard(fact, idx))}
          </div>
        )}
      </section>
    </div>
  );
}
