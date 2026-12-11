# Firestore Security Specification — Boundless Gunner

## 1. Data Invariants
- `/leaderboard/{playerId}` holds ONLY non-PII public leaderboard entries (`uid`, `displayName`, `avatarId`, `bestScore`, `bestInfiniteScore`, `highestInfiniteStage`, `bestWave`, `totalKills`, `teamPower`, `createdAt`, `updatedAt`). Never store `email`, `phone`, or private inventory JSON here.
- Every document write requires authenticated and verified Firebase Auth (`request.auth != null && request.auth.token.email_verified == true`), strict ownership (`playerId == request.auth.uid && incoming().uid == request.auth.uid`), strict key allowlists (`hasAll` + `hasOnly`), immutable `uid` and `createdAt`, and server-enforced timestamps (`request.time`).
- Cumulative metrics (`bestScore`, `bestInfiniteScore`, `highestInfiniteStage`, `bestWave`, `totalKills`) are monotonic on update.
- `allow get` supports owner checking their non-existent doc (`resource == null`) so `getDoc` never fails for new users; `allow list` is capped at `request.query.limit <= 50` so ordered top-50 queries succeed cleanly.

## 2. Dirty Dozen Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/leaderboard/uid_1`.
2. Verified user attempting to create or update `/leaderboard/other_uid`.
3. Injecting `email`, `isAdmin`, or unknown shadow fields into `/leaderboard/{uid}`.
4. Setting `incoming().uid != request.auth.uid`.
5. Unbounded `list` query (`limit > 50` or missing limit) on `/leaderboard`.
6. Submitting negative `bestScore`, `bestInfiniteScore`, or values exceeding upper sanity bounds.
7. Submitting `displayName` empty or longer than 24 characters.
8. Forging `createdAt` or `updatedAt` different from `request.time`.
9. Decreasing `bestScore`, `bestInfiniteScore`, `highestInfiniteStage`, `bestWave`, or `totalKills` during an update.
10. Unverified email account (`email_verified == false`) attempting create/update/delete.
11. Malformed `playerId` or `avatarId` failing `^[a-zA-Z0-9_\-]+$`.
12. Deleting another player's `/leaderboard/{other_uid}` document.
