/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivitiesSection,
  type ActivityFormValues,
} from './components/ActivitiesSection';
import { CountdownSection } from './components/CountdownSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FactsSection } from './components/FactsSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MandarinChallengeSection } from './components/MandarinChallengeSection';
import {
  CURATED_ACTIVITIES,
  CURATED_FACTS,
  REGIONAL_SCENES,
  TRIP_ID,
  type ActivityCategory,
  type ActivityStatus,
  type FactCategory,
  type RegionalScene,
  type TripActivity,
  type TripFact,
} from './data/tripData';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './firebase';

const LOCAL_FACTS_KEY = 'chongqing_2027_local_facts_v1';
const LOCAL_ACTIVITIES_KEY = 'chongqing_2027_local_activities_v1';
const LOCAL_CUSTOM_ACTIVITIES_KEY = 'chongqing_2027_custom_activities_v1';

interface ActivitySelectionMap {
  [key: string]: {
    status: ActivityStatus;
    note: string;
  };
}

interface StoredTripActivity {
  activityKey: string;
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
  isDeleted: boolean;
  updatedAtMs?: number;
}

function readLocalFacts(): TripFact[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_FACTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalFacts(items: TripFact[]) {
  try {
    window.localStorage.setItem(LOCAL_FACTS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalActivities(): ActivitySelectionMap {
  try {
    const raw = window.localStorage.getItem(LOCAL_ACTIVITIES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalActivities(map: ActivitySelectionMap) {
  try {
    window.localStorage.setItem(LOCAL_ACTIVITIES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalCustomActivities(): Record<string, StoredTripActivity> {
  try {
    const raw = window.localStorage.getItem(LOCAL_CUSTOM_ACTIVITIES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalCustomActivities(map: Record<string, StoredTripActivity>) {
  try {
    window.localStorage.setItem(LOCAL_CUSTOM_ACTIVITIES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function parseCategory(val: unknown): ActivityCategory {
  if (val === 'ville' || val === 'nature' || val === 'gastronomie' || val === 'insolite') {
    return val;
  }
  return 'ville';
}

function TripApp() {
  const [activeSceneId, setActiveSceneId] = useState<RegionalScene['id']>('hero');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [cloudFacts, setCloudFacts] = useState<TripFact[]>([]);
  const [localFacts, setLocalFacts] = useState<TripFact[]>(() => readLocalFacts());

  const [cloudSelections, setCloudSelections] = useState<ActivitySelectionMap>({});
  const [localSelections, setLocalSelections] = useState<ActivitySelectionMap>(() =>
    readLocalActivities(),
  );

  const [cloudActivitiesMap, setCloudActivitiesMap] = useState<
    Record<string, StoredTripActivity>
  >({});
  const [localActivitiesMap, setLocalActivitiesMap] = useState<
    Record<string, StoredTripActivity>
  >(() => readLocalCustomActivities());

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Scroll-driven regional backdrop observer
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-scene]'),
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topEntry = visible[0];
        if (topEntry) {
          const sceneAttr = topEntry.target.getAttribute(
            'data-scene',
          ) as RegionalScene['id'] | null;
          if (sceneAttr) {
            setActiveSceneId(sceneAttr);
          }
        }
      },
      {
        rootMargin: '-25% 0px -35% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Firestore real-time subscription for shared facts (gated on verified auth)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setCloudFacts([]);
      return;
    }

    const factsPath = 'facts';
    const q = query(
      collection(db, factsPath),
      where('tripId', '==', TRIP_ID),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: TripFact[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const ts = data.createdAt as Timestamp | undefined;
          const cat: FactCategory =
            data.category === 'china'
              ? 'china'
              : data.category === 'chongqing'
                ? 'chongqing'
                : 'shared';
          return {
            id: docSnap.id,
            title: String(data.title || ''),
            body: String(data.body || ''),
            category: cat,
            authorName: String(data.authorName || 'Us'),
            authorId: String(data.authorId || ''),
            isUserAdded: true,
            isLocalOnly: false,
            createdAtMs: ts?.toMillis ? ts.toMillis() : 0,
          };
        });
        items.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setCloudFacts(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, factsPath);
      },
    );

    return unsubscribe;
  }, [authReady, user]);

  // Firestore real-time subscription for user's activity selections
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setCloudSelections({});
      return;
    }

    const selectionsPath = 'activitySelections';
    const q = query(
      collection(db, selectionsPath),
      where('ownerId', '==', user.uid),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nextMap: ActivitySelectionMap = {};
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const key = String(data.activityKey || '');
          if (key) {
            nextMap[key] = {
              status:
                data.status === 'must_do' || data.status === 'done'
                  ? data.status
                  : 'planned',
              note: String(data.note || ''),
            };
          }
        });
        setCloudSelections(nextMap);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, selectionsPath);
      },
    );

    return unsubscribe;
  }, [authReady, user]);

  // Firestore real-time subscription for shared custom/edited activities
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setCloudActivitiesMap({});
      return;
    }

    const activitiesPath = 'tripActivities';
    const q = query(
      collection(db, activitiesPath),
      where('tripId', '==', TRIP_ID),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nextMap: Record<string, StoredTripActivity> = {};
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const key = String(data.activityKey || docSnap.id);
          const ts = data.updatedAt as Timestamp | undefined;
          nextMap[key] = {
            activityKey: key,
            title: String(data.title || ''),
            subtitle: String(data.subtitle || ''),
            category: parseCategory(data.category),
            district: String(data.district || 'Chongqing'),
            duration: String(data.duration || 'Flexible'),
            bestMoment: String(data.bestMoment || 'Anytime'),
            description: String(data.description || ''),
            insiderTip: String(data.insiderTip || ''),
            image: String(data.image || ''),
            accentMetric: String(data.accentMetric || ''),
            isDeleted: Boolean(data.isDeleted),
            updatedAtMs: ts?.toMillis ? ts.toMillis() : 0,
          };
        });
        setCloudActivitiesMap(nextMap);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, activitiesPath);
      },
    );

    return unsubscribe;
  }, [authReady, user]);

  const handleSignIn = useCallback(async () => {
    try {
      setAuthLoading(true);
      await signInWithGoogle();
    } catch (err) {
      console.error('Google Sign-In error:', err);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      setAuthLoading(true);
      await signOutUser();
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleAddFact = useCallback(
    async (input: {
      title: string;
      body: string;
      category: FactCategory;
      authorName: string;
    }) => {
      if (user && user.emailVerified) {
        const factsPath = 'facts';
        try {
          await addDoc(collection(db, factsPath), {
            title: input.title,
            body: input.body,
            category: input.category,
            authorId: user.uid,
            authorName: input.authorName,
            tripId: TRIP_ID,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, factsPath);
        }
        return;
      }

      const newLocalFact: TripFact = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: input.title,
        body: input.body,
        category: input.category,
        authorName: input.authorName,
        isUserAdded: true,
        isLocalOnly: true,
        createdAtMs: Date.now(),
      };
      setLocalFacts((prev) => {
        const updated = [newLocalFact, ...prev];
        writeLocalFacts(updated);
        return updated;
      });
    },
    [user],
  );

  const handleDeleteFact = useCallback(
    async (fact: TripFact) => {
      if (fact.isLocalOnly) {
        setLocalFacts((prev) => {
          const updated = prev.filter((item) => item.id !== fact.id);
          writeLocalFacts(updated);
          return updated;
        });
        return;
      }

      if (user && user.emailVerified && fact.authorId === user.uid) {
        const docPath = `facts/${fact.id}`;
        try {
          await deleteDoc(doc(db, 'facts', fact.id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, docPath);
        }
      }
    },
    [user],
  );

  const handleSyncLocalFacts = useCallback(async () => {
    if (!user || !user.emailVerified || localFacts.length === 0) return;
    const factsPath = 'facts';
    for (const lf of localFacts) {
      try {
        await addDoc(collection(db, factsPath), {
          title: lf.title.slice(0, 120),
          body: lf.body.slice(0, 500),
          category: lf.category,
          authorId: user.uid,
          authorName: (lf.authorName || user.displayName?.split(' ')[0] || 'Us').slice(
            0,
            80,
          ),
          tripId: TRIP_ID,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, factsPath);
      }
    }
    setLocalFacts([]);
    writeLocalFacts([]);
  }, [localFacts, user]);

  const handleUpdateActivitySelection = useCallback(
    async (activityKey: string, status: ActivityStatus, note: string) => {
      if (user && user.emailVerified) {
        const safeKey = activityKey.replace(/[^a-zA-Z0-9_-]/g, '');
        const selectionId = `${user.uid}_${safeKey}`.slice(0, 128);
        const docPath = `activitySelections/${selectionId}`;
        try {
          await setDoc(doc(db, 'activitySelections', selectionId), {
            activityKey: safeKey,
            ownerId: user.uid,
            authorName: (user.displayName?.split(' ')[0] || 'Traveler').slice(
              0,
              80,
            ),
            status,
            note: note.slice(0, 280),
            tripId: TRIP_ID,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, docPath);
        }
        return;
      }

      setLocalSelections((prev) => {
        const updated = {
          ...prev,
          [activityKey]: { status, note },
        };
        writeLocalActivities(updated);
        return updated;
      });
    },
    [user],
  );

  const handleSaveActivity = useCallback(
    async (values: ActivityFormValues, existingKey?: string) => {
      const safeKey = existingKey
        ? existingKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
        : `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      const payload: StoredTripActivity = {
        activityKey: safeKey,
        title: values.title.slice(0, 120),
        subtitle: values.subtitle.slice(0, 160),
        category: values.category,
        district: values.district.slice(0, 100),
        duration: values.duration.slice(0, 60),
        bestMoment: values.bestMoment.slice(0, 80),
        description: values.description.slice(0, 800),
        insiderTip: values.insiderTip.slice(0, 400),
        image: values.image.slice(0, 300),
        accentMetric: values.accentMetric.slice(0, 40),
        isDeleted: false,
      };

      if (user && user.emailVerified) {
        const docPath = `tripActivities/${safeKey}`;
        try {
          await setDoc(doc(db, 'tripActivities', safeKey), {
            ...payload,
            authorId: user.uid,
            tripId: TRIP_ID,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, docPath);
        }
        return;
      }

      setLocalActivitiesMap((prev) => {
        const updated = {
          ...prev,
          [safeKey]: { ...payload, updatedAtMs: Date.now() },
        };
        writeLocalCustomActivities(updated);
        return updated;
      });
    },
    [user],
  );

  const handleDeleteActivity = useCallback(
    async (activityKey: string) => {
      const isStarter = CURATED_ACTIVITIES.some((a) => a.key === activityKey);
      const safeKey = activityKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);

      if (user && user.emailVerified) {
        const docPath = `tripActivities/${safeKey}`;
        if (isStarter) {
          const starter = CURATED_ACTIVITIES.find((a) => a.key === activityKey)!;
          try {
            await setDoc(doc(db, 'tripActivities', safeKey), {
              activityKey: safeKey,
              title: starter.title.slice(0, 120),
              subtitle: starter.subtitle.slice(0, 160),
              category: starter.category,
              district: starter.district.slice(0, 100),
              duration: starter.duration.slice(0, 60),
              bestMoment: starter.bestMoment.slice(0, 80),
              description: starter.description.slice(0, 800),
              insiderTip: starter.insiderTip.slice(0, 400),
              image: (starter.image || '').slice(0, 300),
              accentMetric: (starter.accentMetric || '').slice(0, 40),
              isDeleted: true,
              authorId: user.uid,
              tripId: TRIP_ID,
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, docPath);
          }
        } else {
          try {
            await deleteDoc(doc(db, 'tripActivities', safeKey));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, docPath);
          }
        }
        return;
      }

      setLocalActivitiesMap((prev) => {
        const updated = { ...prev };
        if (isStarter) {
          const starter = CURATED_ACTIVITIES.find((a) => a.key === activityKey)!;
          updated[safeKey] = {
            activityKey: safeKey,
            title: starter.title,
            subtitle: starter.subtitle,
            category: starter.category,
            district: starter.district,
            duration: starter.duration,
            bestMoment: starter.bestMoment,
            description: starter.description,
            insiderTip: starter.insiderTip,
            image: starter.image || '',
            accentMetric: starter.accentMetric || '',
            isDeleted: true,
            updatedAtMs: Date.now(),
          };
        } else {
          delete updated[safeKey];
        }
        writeLocalCustomActivities(updated);
        return updated;
      });
    },
    [user],
  );

  const handleRestoreStarters = useCallback(async () => {
    const starterKeys = new Set(CURATED_ACTIVITIES.map((a) => a.key));
    if (user && user.emailVerified) {
      for (const [key, entry] of Object.entries(cloudActivitiesMap)) {
        if (starterKeys.has(key) && entry.isDeleted) {
          const docPath = `tripActivities/${key}`;
          try {
            await deleteDoc(doc(db, 'tripActivities', key));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, docPath);
          }
        }
      }
      return;
    }

    setLocalActivitiesMap((prev) => {
      const updated = { ...prev };
      for (const [key, entry] of Object.entries(updated)) {
        if (starterKeys.has(key) && entry.isDeleted) {
          delete updated[key];
        }
      }
      writeLocalCustomActivities(updated);
      return updated;
    });
  }, [cloudActivitiesMap, user]);

  const allFacts = useMemo(
    () => [...cloudFacts, ...localFacts, ...CURATED_FACTS],
    [cloudFacts, localFacts],
  );

  const activeOverridesMap = user?.emailVerified
    ? cloudActivitiesMap
    : localActivitiesMap;

  const { mergedActivities, hiddenStarterCount } = useMemo(() => {
    const starterKeys = new Set(CURATED_ACTIVITIES.map((a) => a.key));
    let hiddenCount = 0;

    // 1. Custom activities created by the users (shown first)
    const customList: TripActivity[] = Object.values(activeOverridesMap)
      .filter((item) => !starterKeys.has(item.activityKey) && !item.isDeleted)
      .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0))
      .map((item) => ({
        key: item.activityKey,
        title: item.title,
        subtitle: item.subtitle,
        category: item.category,
        district: item.district,
        duration: item.duration,
        bestMoment: item.bestMoment,
        description: item.description,
        insiderTip: item.insiderTip,
        image: item.image || undefined,
        accentMetric: item.accentMetric || undefined,
      }));

    // 2. Curated starter activities (with any edits or tombstones applied)
    const starterList: TripActivity[] = [];
    for (const starter of CURATED_ACTIVITIES) {
      const override = activeOverridesMap[starter.key];
      if (override?.isDeleted) {
        hiddenCount += 1;
        continue;
      }
      if (override) {
        starterList.push({
          key: starter.key,
          title: override.title,
          subtitle: override.subtitle,
          category: override.category,
          district: override.district,
          duration: override.duration,
          bestMoment: override.bestMoment,
          description: override.description,
          insiderTip: override.insiderTip,
          image: override.image || undefined,
          imageAlt: starter.imageAlt,
          accentMetric: override.accentMetric || undefined,
        });
      } else {
        starterList.push(starter);
      }
    }

    return {
      mergedActivities: [...customList, ...starterList],
      hiddenStarterCount: hiddenCount,
    };
  }, [activeOverridesMap]);

  const activeSelections = user?.emailVerified ? cloudSelections : localSelections;
  const currentScene =
    REGIONAL_SCENES.find((s) => s.id === activeSceneId) || REGIONAL_SCENES[0];

  return (
    <div className="relative min-h-screen bg-[#090B0E] text-[#F5F3EF] overflow-x-hidden">
      {/* Dynamic Fixed Regional Backdrops */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#090B0E]"
      >
        {REGIONAL_SCENES.map((scene) => {
          const isActive = scene.id === activeSceneId;
          return (
            <div
              key={scene.id}
              className="absolute inset-0 transition-opacity duration-700 ease-out"
              style={{ opacity: isActive ? 1 : 0 }}
            >
              <img
                src={scene.image}
                alt={scene.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.03]"
              />
            </div>
          );
        })}

        {/* Measured multi-stop scrim guaranteeing >= 4.5:1 text legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#090B0E]/75 via-[#090B0E]/68 to-[#090B0E]/92" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#090B0E]/35 to-[#090B0E]/85" />
      </div>

      {/* Discrete live regional scene caption on desktop */}
      <div
        aria-hidden="true"
        className="hidden xl:flex fixed bottom-5 right-6 z-20 pointer-events-none items-center gap-2 text-xs text-[#C8CCD4]/80 bg-[#090B0E]/60 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-1.5"
      >
        <span className="text-[#E85D3F] font-medium">{currentScene.label}</span>
        <span>·</span>
        <span>{currentScene.location}</span>
      </div>

      <Header
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="relative z-10">
        <HeroSection />
        <CountdownSection />
        <MandarinChallengeSection />
        <FactsSection
          facts={allFacts}
          user={user}
          onAddFact={handleAddFact}
          onDeleteFact={handleDeleteFact}
          onSignIn={handleSignIn}
          localCount={localFacts.length}
          onSyncLocalFacts={handleSyncLocalFacts}
        />
        <ActivitiesSection
          activities={mergedActivities}
          selections={activeSelections}
          hiddenStarterCount={hiddenStarterCount}
          onUpdateSelection={handleUpdateActivitySelection}
          onSaveActivity={handleSaveActivity}
          onDeleteActivity={handleDeleteActivity}
          onRestoreStarters={handleRestoreStarters}
        />

        {/* Personal closing dedication */}
        <section
          data-scene="activities"
          className="relative py-20 sm:py-28 px-6 max-w-4xl mx-auto text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#0F1319]/80 backdrop-blur-md border border-white/12 rounded-2xl px-7 py-10 sm:px-12 sm:py-14"
          >
            <p className="font-display italic text-2xl sm:text-3xl font-medium text-[#F5F3EF] leading-relaxed text-balance">
              “Thanks sweetie for adding me to your trip — it means a lot to me,
              and I’ll do my best to make it unforgettable, in a good way.”
            </p>
            <p className="mt-6 text-xs text-[#A3A8B2] font-mono-tabular">
              Paris CDG → Chongqing CKG · March 14, 2027
            </p>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#090B0E]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-semibold text-[#F5F3EF]">
              Chongqing ’27
            </p>
            <p className="text-xs text-[#9EA4B0] mt-1">
              Paris CDG → Chongqing CKG · Departure on March 14, 2027 at 11:35 AM
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-xs text-[#B6B9C0]">
            <a href="#home" className="hover:text-[#F5F3EF] transition-colors">
              Home
            </a>
            <a href="#takeoff" className="hover:text-[#F5F3EF] transition-colors">
              Countdown
            </a>
            <a href="#facts-china" className="hover:text-[#F5F3EF] transition-colors">
              China & Chongqing Facts
            </a>
            <a href="#activities" className="hover:text-[#F5F3EF] transition-colors">
              Activities
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <TripApp />
      </MotionConfig>
    </ErrorBoundary>
  );
}
