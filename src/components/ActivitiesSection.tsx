import { Check, Heart, MapPin, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ACTIVITY_COVER_PRESETS,
  type ActivityCategory,
  type ActivityStatus,
  type TripActivity,
} from '../data/tripData';

interface ActivitySelectionState {
  status: ActivityStatus;
  note: string;
}

export interface ActivityFormValues {
  title: string;
  subtitle: string;
  category: ActivityCategory;
  district: string;
  duration: string;
  bestMoment: string;
  description: string;
  insiderTip: string;
  image: string;
  accentMetric: string;
}

interface ActivitiesSectionProps {
  activities: TripActivity[];
  selections: Record<string, ActivitySelectionState>;
  hiddenStarterCount: number;
  onUpdateSelection: (
    activityKey: string,
    status: ActivityStatus,
    note: string,
  ) => Promise<void>;
  onSaveActivity: (
    values: ActivityFormValues,
    existingKey?: string,
  ) => Promise<void>;
  onDeleteActivity: (activityKey: string) => Promise<void>;
  onRestoreStarters: () => Promise<void>;
}

const CATEGORY_LABELS: Record<'all' | ActivityCategory, string> = {
  all: 'All',
  ville: 'City & Night',
  nature: 'Nature & UNESCO',
  gastronomie: 'Food & Tea',
  insolite: 'Unique',
};

const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'ville',
  'nature',
  'gastronomie',
  'insolite',
];

const STATUS_LABELS: Record<ActivityStatus, string> = {
  must_do: 'Must-do',
  planned: 'Planned',
  done: 'Done',
};

const EMPTY_FORM: ActivityFormValues = {
  title: '',
  subtitle: '',
  category: 'ville',
  district: '',
  duration: '',
  bestMoment: '',
  description: '',
  insiderTip: '',
  image: '',
  accentMetric: '',
};

export function ActivitiesSection({
  activities,
  selections,
  hiddenStarterCount,
  onUpdateSelection,
  onSaveActivity,
  onDeleteActivity,
  onRestoreStarters,
}: ActivitiesSectionProps) {
  const [filter, setFilter] = useState<'all' | ActivityCategory>('all');
  const [selectedActivity, setSelectedActivity] = useState<TripActivity | null>(
    null,
  );
  const [draftNote, setDraftNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Add / Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<string | undefined>(undefined);
  const [formValues, setFormValues] = useState<ActivityFormValues>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingActivity, setSavingActivity] = useState(false);

  // Inline delete confirm key
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return activities;
    return activities.filter((a) => a.category === filter);
  }, [activities, filter]);

  const mustDoCount = useMemo(
    () =>
      Object.values(selections).filter((s) => s.status === 'must_do').length,
    [selections],
  );

  useEffect(() => {
    if (selectedActivity) {
      const latest = activities.find((a) => a.key === selectedActivity.key);
      if (latest) {
        setDraftNote(selections[latest.key]?.note || '');
      } else {
        setSelectedActivity(null);
      }
    }
  }, [selectedActivity, selections, activities]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (editorOpen) {
          setEditorOpen(false);
        } else if (selectedActivity) {
          setSelectedActivity(null);
        }
      }
    }
    if (selectedActivity || editorOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [selectedActivity, editorOpen]);

  useEffect(() => {
    if (!confirmDeleteKey) return;
    const timer = window.setTimeout(() => setConfirmDeleteKey(null), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmDeleteKey]);

  function openAddModal() {
    setEditingKey(undefined);
    setFormValues(EMPTY_FORM);
    setFormError(null);
    setEditorOpen(true);
  }

  function openEditModal(activity: TripActivity) {
    setEditingKey(activity.key);
    setFormValues({
      title: activity.title,
      subtitle: activity.subtitle,
      category: activity.category,
      district: activity.district,
      duration: activity.duration,
      bestMoment: activity.bestMoment,
      description: activity.description,
      insiderTip: activity.insiderTip,
      image: activity.image || '',
      accentMetric: activity.accentMetric || '',
    });
    setFormError(null);
    setSelectedActivity(null);
    setEditorOpen(true);
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const trimmedTitle = formValues.title.trim();
    if (trimmedTitle.length < 2 || trimmedTitle.length > 120) {
      setFormError('Title must be between 2 and 120 characters.');
      return;
    }

    try {
      setSavingActivity(true);
      await onSaveActivity(
        {
          title: trimmedTitle,
          subtitle: formValues.subtitle.trim().slice(0, 160),
          category: formValues.category,
          district: formValues.district.trim().slice(0, 100) || 'Chongqing',
          duration: formValues.duration.trim().slice(0, 60) || 'Flexible',
          bestMoment: formValues.bestMoment.trim().slice(0, 80) || 'Anytime',
          description: formValues.description.trim().slice(0, 800),
          insiderTip: formValues.insiderTip.trim().slice(0, 400),
          image: formValues.image.trim().slice(0, 300),
          accentMetric: formValues.accentMetric.trim().slice(0, 40),
        },
        editingKey,
      );
      setEditorOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Could not save this activity right now.',
      );
    } finally {
      setSavingActivity(false);
    }
  }

  async function handleDelete(key: string) {
    if (confirmDeleteKey !== key) {
      setConfirmDeleteKey(key);
      return;
    }
    try {
      setDeletingKey(key);
      await onDeleteActivity(key);
      setConfirmDeleteKey(null);
      if (selectedActivity?.key === key) {
        setSelectedActivity(null);
      }
    } finally {
      setDeletingKey(null);
    }
  }

  async function toggleStatus(activity: TripActivity, nextStatus: ActivityStatus) {
    const existingNote = selections[activity.key]?.note || '';
    await onUpdateSelection(activity.key, nextStatus, existingNote);
  }

  async function saveModalNote() {
    if (!selectedActivity) return;
    setSavingNote(true);
    try {
      const currentStatus =
        selections[selectedActivity.key]?.status || 'planned';
      await onUpdateSelection(
        selectedActivity.key,
        currentStatus,
        draftNote.trim().slice(0, 280),
      );
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <section
      id="activities"
      data-scene="activities"
      className="relative py-24 sm:py-32 px-6 max-w-6xl mx-auto scroll-mt-20"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-sm text-[#E85D3F] font-medium mb-2">
            On-the-Ground Itinerary
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F3EF] text-balance">
            Things to do in Chongqing & the region
          </h2>
          <p className="mt-3 text-sm text-[#B6B9C0] max-w-2xl leading-relaxed">
            Add your own ideas, tweak existing plans, or remove what we don’t
            need — every activity below is completely customizable for our trip.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs text-[#A3A8B2] font-mono-tabular">
            {activities.length} activities · {mustDoCount} must-do
            {mustDoCount === 1 ? '' : 's'}
          </span>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#E85D3F] hover:bg-[#d54e31] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Plus className="w-4 h-4" />
            <span>Add activity</span>
          </button>
        </div>
      </div>

      {/* Interactive Category Filter + Optional Restore */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <div
          role="tablist"
          aria-label="Filter activities by theme"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#10151C]/90 border border-white/10 rounded-xl"
        >
          {(Object.keys(CATEGORY_LABELS) as Array<'all' | ActivityCategory>).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === cat
                    ? 'bg-[#E85D3F] text-white'
                    : 'text-[#B6B9C0] hover:text-[#F5F3EF]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ),
          )}
        </div>

        {hiddenStarterCount > 0 && (
          <button
            type="button"
            onClick={onRestoreStarters}
            className="inline-flex items-center gap-1.5 text-xs text-[#A3A8B2] hover:text-[#F5F3EF] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              Restore {hiddenStarterCount} removed starter{' '}
              {hiddenStarterCount === 1 ? 'activity' : 'activities'}
            </span>
          </button>
        )}
      </div>

      {/* Empty state if user deleted or filtered everything */}
      {filtered.length === 0 ? (
        <div className="bg-[#0F1319]/85 backdrop-blur-md border border-white/10 rounded-2xl p-10 text-center space-y-4">
          <p className="font-display text-2xl font-semibold text-[#F5F3EF]">
            No activities in this view yet
          </p>
          <p className="text-sm text-[#A3A8B2] max-w-md mx-auto">
            Add a new activity for Chongqing or switch filters to see the rest
            of our itinerary.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#E85D3F] hover:bg-[#d54e31] text-white rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add activity</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((activity, idx) => {
            const currentState = selections[activity.key];
            const isMustDo = currentState?.status === 'must_do';
            const isDone = currentState?.status === 'done';
            const isLead = idx === 0 && filter === 'all';
            const isConfirmingDelete = confirmDeleteKey === activity.key;
            const isDeleting = deletingKey === activity.key;

            return (
              <motion.article
                key={activity.key}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.24) }}
                className={`group bg-[#0F1319]/85 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-white/25 transition-colors ${
                  isLead ? 'md:col-span-2' : ''
                }`}
              >
                <div>
                  {activity.image ? (
                    <button
                      type="button"
                      onClick={() => setSelectedActivity(activity)}
                      className="relative w-full aspect-[16/10] overflow-hidden block text-left cursor-pointer bg-[#181E27]"
                    >
                      <img
                        src={activity.image}
                        alt={activity.imageAlt || activity.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1319] via-[#0F1319]/25 to-transparent" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedActivity(activity)}
                      className="relative w-full aspect-[16/10] bg-gradient-to-br from-[#171C24] via-[#12161D] to-[#0D1015] border-b border-white/10 p-6 flex flex-col justify-between text-left cursor-pointer"
                    >
                      <span className="text-xs text-[#E85D3F] font-medium">
                        {CATEGORY_LABELS[activity.category]}
                      </span>
                      <div>
                        <p className="font-mono-tabular text-3xl sm:text-4xl font-semibold text-[#F5F3EF] tracking-tight">
                          {activity.accentMetric || activity.duration || 'Chongqing'}
                        </p>
                        <p className="text-xs text-[#9EA4B0] mt-1">
                          {activity.district}
                        </p>
                      </div>
                    </button>
                  )}

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-[#9EA4B0] mb-2">
                      <span className="text-[#E85D3F] font-medium">
                        {CATEGORY_LABELS[activity.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{activity.district}</span>
                      <span aria-hidden="true">·</span>
                      <span className="whitespace-nowrap">{activity.duration}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedActivity(activity)}
                      className="text-left block w-full cursor-pointer"
                    >
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F3EF] group-hover:text-[#E85D3F] transition-colors leading-snug mb-2">
                        {activity.title}
                      </h3>
                    </button>

                    <p className="text-sm text-[#C8CCD4] leading-relaxed line-clamp-3">
                      {activity.description || activity.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        toggleStatus(activity, isMustDo ? 'planned' : 'must_do')
                      }
                      aria-pressed={isMustDo}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isMustDo
                          ? 'bg-[#E85D3F] border-[#E85D3F] text-white'
                          : 'bg-white/5 border-white/10 text-[#C8CCD4] hover:text-white hover:border-white/25'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${isMustDo ? 'fill-current' : ''}`}
                      />
                      <span>{isMustDo ? 'Must-do' : 'Add'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        toggleStatus(activity, isDone ? 'planned' : 'done')
                      }
                      aria-pressed={isDone}
                      title="Mark as done"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isDone
                          ? 'bg-emerald-600/25 border-emerald-400/40 text-emerald-200'
                          : 'bg-white/5 border-white/10 text-[#9EA4B0] hover:text-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isDone ? 'Done' : 'Mark'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(activity)}
                      aria-label={`Edit ${activity.title}`}
                      title="Edit activity"
                      className="p-2 text-[#A3A8B2] hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(activity.key)}
                      aria-label={
                        isConfirmingDelete
                          ? `Confirm deleting ${activity.title}`
                          : `Delete ${activity.title}`
                      }
                      title={
                        isConfirmingDelete ? 'Click again to delete' : 'Delete activity'
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        isConfirmingDelete
                          ? 'bg-[#E85D3F] text-white'
                          : 'text-[#A3A8B2] hover:text-[#FF8A75] hover:bg-white/10'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {isConfirmingDelete && (
                        <span>{isDeleting ? '...' : 'Confirm?'}</span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedActivity(activity)}
                      className="ml-1 text-xs font-medium text-[#D6D3CD] hover:text-[#E85D3F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Details →
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Activity Detail Modal */}
      <AnimatePresence>
        {selectedActivity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedActivity(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="activity-modal-title"
              className="w-full max-w-2xl bg-[#11151C] border border-white/15 rounded-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              {selectedActivity.image && (
                <div className="relative aspect-[16/9] bg-[#181E27]">
                  <img
                    src={selectedActivity.image}
                    alt={selectedActivity.imageAlt || selectedActivity.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11151C] via-transparent to-black/30" />
                  <button
                    type="button"
                    aria-label="Close details"
                    onClick={() => setSelectedActivity(null)}
                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#9EA4B0] mb-2">
                      <span className="text-[#E85D3F] font-medium">
                        {CATEGORY_LABELS[selectedActivity.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {selectedActivity.district}
                      </span>
                    </div>
                    <h3
                      id="activity-modal-title"
                      className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F3EF]"
                    >
                      {selectedActivity.title}
                    </h3>
                    {selectedActivity.subtitle && (
                      <p className="text-sm text-[#A3A8B2] mt-1">
                        {selectedActivity.subtitle}
                      </p>
                    )}
                  </div>

                  {!selectedActivity.image && (
                    <button
                      type="button"
                      aria-label="Close details"
                      onClick={() => setSelectedActivity(null)}
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/10 text-sm">
                  <div>
                    <p className="text-xs text-[#9EA4B0]">Suggested duration</p>
                    <p className="text-[#F5F3EF] font-medium mt-0.5">
                      {selectedActivity.duration}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#9EA4B0]">Best time to go</p>
                    <p className="text-[#F5F3EF] font-medium mt-0.5">
                      {selectedActivity.bestMoment}
                    </p>
                  </div>
                </div>

                {(selectedActivity.description || selectedActivity.insiderTip) && (
                  <div className="space-y-4">
                    {selectedActivity.description && (
                      <p className="text-sm sm:text-base text-[#D6D3CD] leading-relaxed">
                        {selectedActivity.description}
                      </p>
                    )}
                    {selectedActivity.insiderTip && (
                      <div className="bg-[#181E27] border border-white/10 rounded-xl p-4">
                        <p className="text-xs font-medium text-[#E85D3F] mb-1">
                          Insider tip for our itinerary
                        </p>
                        <p className="text-sm text-[#D0CEC8] leading-relaxed">
                          {selectedActivity.insiderTip}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Personal note & status */}
                <div className="space-y-3 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#C8CCD4]">
                      Status for our trip
                    </span>
                    <div className="inline-flex items-center gap-1 p-1 bg-[#181E27] border border-white/10 rounded-lg">
                      {(['must_do', 'planned', 'done'] as ActivityStatus[]).map(
                        (st) => {
                          const active =
                            (selections[selectedActivity.key]?.status ||
                              'planned') === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => toggleStatus(selectedActivity, st)}
                              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#E85D3F] text-white'
                                  : 'text-[#A3A8B2] hover:text-white'
                              }`}
                            >
                              {STATUS_LABELS[st]}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="activity-note-input"
                      className="block text-xs text-[#9EA4B0] mb-1.5"
                    >
                      Personal note (e.g., preferred day, saved spot)
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="activity-note-input"
                        type="text"
                        maxLength={280}
                        value={draftNote}
                        onChange={(e) => setDraftNote(e.target.value)}
                        placeholder="e.g. Great idea for our first evening after landing..."
                        className="flex-1 px-3.5 py-2 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                      />
                      <button
                        type="button"
                        onClick={saveModalNote}
                        disabled={savingNote}
                        className="px-4 py-2 text-xs font-medium bg-[#E85D3F] hover:bg-[#d54e31] text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        {savingNote ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Modal Edit / Delete footer */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedActivity)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white/10 hover:bg-white/15 text-[#F5F3EF] rounded-lg transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit activity</span>
                  </button>

                  <button
                    type="button"
                    disabled={deletingKey === selectedActivity.key}
                    onClick={() => handleDelete(selectedActivity.key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      confirmDeleteKey === selectedActivity.key
                        ? 'bg-[#E85D3F] text-white'
                        : 'bg-white/5 hover:bg-white/10 text-[#FF8A75]'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      {confirmDeleteKey === selectedActivity.key
                        ? 'Confirm delete?'
                        : 'Delete activity'}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit Activity Modal */}
      <AnimatePresence>
        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            onClick={() => setEditorOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="activity-editor-title"
              className="w-full max-w-2xl bg-[#11151C] border border-white/15 rounded-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <p className="text-xs text-[#E85D3F] font-medium mb-1">
                    {editingKey ? 'Customize activity' : 'New activity'}
                  </p>
                  <h3
                    id="activity-editor-title"
                    className="font-display text-2xl font-semibold text-[#F5F3EF]"
                  >
                    {editingKey ? 'Edit activity' : 'Add something to do'}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close editor"
                  onClick={() => setEditorOpen(false)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="pt-6 space-y-5">
                <div>
                  <label
                    htmlFor="act-title"
                    className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                  >
                    Activity title
                  </label>
                  <input
                    id="act-title"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={formValues.title}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="e.g. Night boat cruise on the Yangtze & Jialing"
                    className="w-full px-4 py-2.5 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#C8CCD4] mb-1.5">
                    Category
                  </span>
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#181E27] border border-white/10 rounded-lg">
                    {ACTIVITY_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setFormValues((prev) => ({ ...prev, category: cat }))
                        }
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          formValues.category === cat
                            ? 'bg-[#E85D3F] text-white'
                            : 'text-[#A3A8B2] hover:text-white'
                        }`}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="act-subtitle"
                    className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                  >
                    Short tagline (optional)
                  </label>
                  <input
                    id="act-subtitle"
                    type="text"
                    maxLength={160}
                    value={formValues.subtitle}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        subtitle: e.target.value,
                      }))
                    }
                    placeholder="e.g. Watching the skyline reflect on both rivers"
                    className="w-full px-4 py-2.5 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="act-district"
                      className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                    >
                      Area / District
                    </label>
                    <input
                      id="act-district"
                      type="text"
                      maxLength={100}
                      value={formValues.district}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                      placeholder="e.g. Chaotianmen"
                      className="w-full px-3.5 py-2 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="act-duration"
                      className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                    >
                      Duration
                    </label>
                    <input
                      id="act-duration"
                      type="text"
                      maxLength={60}
                      value={formValues.duration}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          duration: e.target.value,
                        }))
                      }
                      placeholder="e.g. 2h"
                      className="w-full px-3.5 py-2 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="act-best-moment"
                      className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                    >
                      Best time
                    </label>
                    <input
                      id="act-best-moment"
                      type="text"
                      maxLength={80}
                      value={formValues.bestMoment}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          bestMoment: e.target.value,
                        }))
                      }
                      placeholder="e.g. Evening"
                      className="w-full px-3.5 py-2 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="act-description"
                    className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                  >
                    Description
                  </label>
                  <textarea
                    id="act-description"
                    rows={3}
                    maxLength={800}
                    value={formValues.description}
                    onChange={(e) =>
                      setFormValues((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="What do we want to see, taste, or experience here?"
                    className="w-full px-4 py-2.5 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F] resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="act-tip"
                      className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                    >
                      Insider tip (optional)
                    </label>
                    <input
                      id="act-tip"
                      type="text"
                      maxLength={400}
                      value={formValues.insiderTip}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          insiderTip: e.target.value,
                        }))
                      }
                      placeholder="e.g. Book tickets before sunset"
                      className="w-full px-3.5 py-2 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] placeholder:text-[#7E8591] focus:outline-none focus:border-[#E85D3F]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="act-cover"
                      className="block text-xs font-medium text-[#C8CCD4] mb-1.5"
                    >
                      Card visual
                    </label>
                    <select
                      id="act-cover"
                      value={formValues.image}
                      onChange={(e) =>
                        setFormValues((prev) => ({
                          ...prev,
                          image: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2 text-sm bg-[#181E27] border border-white/10 rounded-lg text-[#F5F3EF] focus:outline-none focus:border-[#E85D3F]"
                    >
                      {ACTIVITY_COVER_PRESETS.map((preset) => (
                        <option key={preset.label} value={preset.image}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#FF8A75]">
                    {formError}
                  </p>
                )}

                <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-[#C8CCD4] hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingActivity}
                    className="px-5 py-2 text-xs font-medium text-white bg-[#E85D3F] hover:bg-[#d54e31] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {savingActivity
                      ? 'Saving...'
                      : editingKey
                        ? 'Save changes'
                        : 'Add activity'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
