# RythuVoice Security Specification

## 1. Data Invariants
1. Every document in `/users/{userId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`. No user can read, list, or write another user's profile or PII (`email`, `village`, `district`).
2. Every document in `/farms`, `/reminders`, `/conversations`, `/cropDiagnoses`, and `/farmExpenses` must carry `userId == request.auth.uid` on create and must never change `userId`, `id`, or `createdAt` on update.
3. Every message in `/conversations/{conversationId}/messages/{messageId}` must belong to an existing parent `/conversations/{conversationId}` owned by `request.auth.uid` (`get()` Master Gate), and must match `incoming().conversationId == conversationId`.
4. Community posts (`/communityPosts/{postId}`) contain zero user PII (only display name, crop, region, title, body), are readable by email-verified signed-in users, and are editable/deletable strictly by `existing().userId == request.auth.uid`. Replies, per-user likes, and reports live in isolated subcollections gated by `exists(/databases/.../communityPosts/$(postId))` and strict field/size checks.
5. All `create` operations must enforce `createdAt == request.time`, and `update` operations must enforce `updatedAt == request.time` and explicit `affectedKeys().hasOnly(...)`.
6. All document IDs must match `^[a-zA-Z0-9_-]+$` and be <= 128 characters. All strings must enforce explicit `.size()` bounds and numeric costs enforce `>= 0` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Profile**: Creating `/users/u1` with `{ uid: "u1", preferredLanguage: "te", isAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` -> Denied (`hasOnly` rejects `isAdmin`).
2. **Identity Spoofing on Farm Crop**: Creating `/farms/c1` as `u1` with `userId: "u2"` -> Denied (`userId == request.auth.uid`).
3. **Unverified Email Write**: Creating `/farms/c1` with `email_verified: false` -> Denied (`email_verified == true`).
4. **PII Cross-User Read**: Reading `/users/u2` while authenticated as `u1` -> Denied (`isOwner`).
5. **Blanket Collection List**: Listing `/farmExpenses` without filtering by `userId == request.auth.uid` -> Denied (`resource.data.userId == request.auth.uid`).
6. **ID Poisoning**: Creating `/reminders/bad$id` or a 300-char ID -> Denied (`isValidId`).
7. **Text Overflow (Denial of Wallet)**: Creating `/conversations/conv1/messages/m1` with `text` length > 4000 -> Denied (`.size() <= 4000`).
8. **Immutable Field Tampering**: Updating `/farmExpenses/e1` to change `userId` or `createdAt` -> Denied (`affectedKeys().hasOnly` + immutability check).
9. **Client Timestamp Forgery**: Creating `/reminders/r1` with a backdated `createdAt` instead of `request.time` -> Denied (`createdAt == request.time`).
10. **Orphaned Subcollection Message**: Creating `/conversations/nonexistent/messages/m1` -> Denied (`exists` + `get` Master Gate on parent conversation).
11. **Negative / Unbounded Expense Injection**: Creating `/farmExpenses/e1` with `seedCost: -500` -> Denied (`isBoundedCost`).
12. **Impersonated Community Like**: Creating `/communityPosts/p1/likes/u2` as `u1` -> Denied (`isOwner(likeUserId)`).
