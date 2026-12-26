# Security Specification — Pro Daily Tips

## 1. Data Invariants
1. **Member PII Isolation**: Every `/members/{userId}` document contains `email` and `displayName`. Only the owning authenticated user (`request.auth.uid == userId`) or a verified admin may read it.
2. **Owner-Only Inbox**: Every `/members/{userId}/inbox/{notifId}` document requires both parent document existence and `request.auth.uid == userId`.
3. **Immutable Ownership & Timestamps**: `uid`, `createdByUid`, `createdAt` cannot change after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Admin-Only Broadcasts & Live Stats**: Only verified admins (`request.auth.token.email == 'dariuspyrex@gmail.com' && request.auth.token.email_verified == true` or existence in `/admins/{uid}`) may create, update, or delete `/notifications/{notifId}` and `/liveMatches/{matchId}`.
5. **No Shadow Fields**: Every `create` checks `hasAll(...)` + `hasOnly(...)`; every `update` checks `affectedKeys().hasOnly(...)` and wraps the entire block in `isValid[Entity](incoming())`.
6. **Public Query Guard**: `allow list` on `/notifications` and `/liveMatches` explicitly checks `resource.data.isPublic == true`.
7. **Admin Allowlist Lockdown**: `/admins/{adminUid}` denies all client writes.

## 2. The "Dirty Dozen" Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Cross-user PII Read**: User B reads `/members/userA`.
2. **UID Spoofing on Profile Create**: User A creates `/members/userA` with `{ uid: "userB", ... }`.
3. **Shadow Field Injection on Profile**: User A creates `/members/userA` with extra field `isAdmin: true`.
4. **Self-Assigned Admin Record**: User A writes `/admins/userA` with `{ uid: "userA", enabled: true }`.
5. **Unverified Admin Email Spoof**: User with `email: "dariuspyrex@gmail.com"` and `email_verified: false` writes `/notifications/n1`.
6. **Non-Admin Broadcast Spoof**: Regular User A creates `/notifications/n1` with `{ title: "Free VIP", isPublic: true, ... }`.
7. **Non-Admin Live Score Tamper**: Regular User A updates `/liveMatches/m1` to `{ homeScore: 99 }`.
8. **Client-Forged Timestamp**: User A creates `/members/userA` with `createdAt` set to `"2020-01-01T00:00:00Z"` instead of `request.time`.
9. **ID Poisoning**: Creating `/members/invalid id with spaces` or 200-character document ID.
10. **Oversized String Poisoning**: Creating `/notifications/n1` with `message` exceeding 500 chars.
11. **Inbox Parent Bypass**: Creating `/members/userA/inbox/n1` when `/members/userA` does not exist or as User B.
12. **Blanket List Scrape on Members**: Regular User A runs `list` on `/members` without ownership match.
