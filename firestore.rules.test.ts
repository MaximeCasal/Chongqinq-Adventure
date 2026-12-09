/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Intended for validation with @firebase/rules-unit-testing against Firestore Emulator.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: 'facts' | 'activitySelections';
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Fact Create',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      title: 'Test fact',
      body: 'Unauthenticated write attempt.',
      category: 'chongqing',
      authorId: 'anon',
      authorName: 'Anon',
      tripId: 'chongqing-2027',
    },
  },
  {
    id: 2,
    name: 'Unverified Email Fact Create',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Spoofed Author ID',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      title: 'Spoofed author',
      body: 'Trying to impersonate another friend.',
      category: 'china',
      authorId: 'other-user-uid',
      authorName: 'Impostor',
      tripId: 'chongqing-2027',
    },
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Fact',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      title: 'Shadow field test',
      body: 'Injecting an extra unexpected property.',
      category: 'chongqing',
      authorId: 'u1',
      authorName: 'Max',
      tripId: 'chongqing-2027',
      isAdmin: true,
    },
  },
  {
    id: 5,
    name: 'Client-Spoofed Timestamp',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized String DoS (>500 chars)',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      title: 'Too long',
      body: 'x'.repeat(501),
      category: 'china',
      authorId: 'u1',
      authorName: 'Max',
      tripId: 'chongqing-2027',
    },
  },
  {
    id: 7,
    name: 'Invalid Category Enum',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: {
      title: 'Wrong category',
      body: 'Category outside allowlist.',
      category: 'beijing',
      authorId: 'u1',
      authorName: 'Max',
      tripId: 'chongqing-2027',
    },
  },
  {
    id: 8,
    name: 'Malformed Document ID Poisoning',
    collection: 'facts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Cross-User Fact Update/Delete',
    collection: 'facts',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Mutation on Update',
    collection: 'facts',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Cross-User Activity Selection Read',
    collection: 'activitySelections',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unscoped Collection List',
    collection: 'facts',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
];
