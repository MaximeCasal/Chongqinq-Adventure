# Security Specification — Chongqing 2027 Trip App

## 1. Data Invariants
1. **Identity Integrity (`facts`)**: A fact document may only be created, updated, or deleted when `request.auth != null`, `request.auth.token.email_verified == true`, and `authorId == request.auth.uid`.
2. **Identity Integrity (`activitySelections`)**: An activity selection document may only be created, updated, or deleted by its `ownerId == request.auth.uid` with verified email.
3. **Immutable Ownership & Timestamps**: `authorId`, `tripId`, and `createdAt` on `/facts/{factId}` cannot be mutated on update. `ownerId`, `activityKey`, and `tripId` on `/activitySelections/{selectionId}` cannot be mutated on update.
4. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. **Strict Schema & Bounds**: Unknown keys ("shadow fields") are blocked via `hasOnly()`. All string lengths are bounded (`title <= 120`, `body <= 500`, `authorName <= 80`, `note <= 280`). Document IDs must match `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
6. **PII Isolation**: No email addresses, phone numbers, or private user fields are stored in `/facts` or `/activitySelections`.
7. **Scoped Queries**: `allow list` rules explicitly validate `resource.data.tripId == 'chongqing-2027'` (for shared facts) and `resource.data.ownerId == request.auth.uid` (for personal activity selections).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Fact Create**: `auth: null`, creating `/facts/fact1` -> DENIED.
2. **Unverified Email Fact Create**: `auth: { uid: 'u1', token: { email_verified: false } }` -> DENIED.
3. **Spoofed Author ID**: `auth: { uid: 'u1', token: { email_verified: true } }`, payload `{ authorId: 'u2', ... }` -> DENIED.
4. **Shadow Field Injection on Fact**: Payload includes `{ isAdmin: true, ... }` -> DENIED (`keys().hasOnly()`).
5. **Client-Spoofed Timestamp**: Payload sets `createdAt` to a client Date instead of `request.time` -> DENIED.
6. **Oversized String DoS**: `body` has 501 characters or `title` has 2 characters -> DENIED.
7. **Invalid Category Enum**: `category: 'beijing'` instead of `'china' | 'chongqing'` -> DENIED.
8. **Malformed Document ID Poisoning**: Document path `/facts/../../admin` or ID > 128 chars -> DENIED (`isValidId`).
9. **Cross-User Fact Update/Delete**: User `u2` attempting to update or delete `/facts/fact_owned_by_u1` -> DENIED.
10. **Immutable Field Mutation on Update**: User `u1` updating `createdAt` or `authorId` on their own fact -> DENIED.
11. **Cross-User Activity Selection Read/Write**: User `u2` attempting to read or list `/activitySelections` belonging to `u1` -> DENIED.
12. **Blanket Unscoped Collection List**: Attempting `getDocs(collection(db, 'facts'))` without `where('tripId', '==', 'chongqing-2027')` or unauthenticated list -> DENIED.
