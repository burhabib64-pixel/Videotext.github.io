# Security Specification & Hardened Rules Audit (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: Every user-created `videos/{videoId}`, `apps/{appId}`, `users/{userId}`, `users/{userId}/private/info`, and `users/{userId}/saved/{savedId}` document must have `ownerId == request.auth.uid` (or `uid == request.auth.uid`) and require `request.auth.token.email_verified == true`.
2. **HTTPS-Only Distribution**: `apps/{appId}` `downloadUrl` and `shareUrl` must match `^https://[^\s]+$` (blocking `javascript:`, `data:`, `http:`, and `vbscript:` injection so GitHub Pages and browsers never flag links as malicious). `videos/{videoId}` `videoUrl` must match `^(https://|\./media/).+$`.
3. **PII Isolation**: User email addresses and provider metadata live exclusively under `/users/{userId}/private/info` and can only be read or written by the matching `userId`.
4. **Master Gate**: `/users/{userId}/saved/{savedId}` writes require parent `/users/{userId}` document existence.
5. **Immutable Provenance & Temporal Integrity**: `ownerId` and `createdAt` are immutable on update; `createdAt` and `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Video**: Create video with extra `isOfficial: true` -> rejected by `hasOnly(...)`.
2. **Shadow Field Injection on App**: Update app with extra `verifiedBadge: true` -> rejected by `affectedKeys().hasOnly(...)`.
3. **Email Spoofing**: Write to `/videos/{id}` with `email_verified: false` -> rejected by `isVerifiedUser()`.
4. **XSS / JavaScript URI Poisoning in App Store**: Create app with `downloadUrl: "javascript:alert(1)"` -> rejected by `^https://[^\s]+$` regex.
5. **Identity Spoofing on Video Create**: Authenticated user A creates video with `ownerId: "userB"` -> rejected by `incoming().ownerId == request.auth.uid`.
6. **PII Blanket Read**: User A reads `/users/userB/private/info` -> rejected by `isOwner(userId)`.
7. **Orphaned Saved Bookmark**: Create `/users/userA/saved/item1` when `/users/userA` does not exist -> rejected by parent `exists(...)` Master Gate.
8. **1MB String Resource Poisoning**: Create video with 2,000-char `title` or 1,500-char `videoId` -> rejected by `isValidId()` and `.size()` limits.
9. **Immutable Timestamp Tampering**: Create app with backdated `createdAt` != `request.time` -> rejected by `incoming().createdAt == request.time`.
10. **Owner Hijack on Update**: User A updates User B's app `ownerId` -> rejected by `existing().ownerId == request.auth.uid` and `incoming().ownerId == existing().ownerId`.
11. **Counter Jump Abuse**: Non-owner increments `downloadsCount` by `+9999` -> rejected by `incoming().downloadsCount == existing().downloadsCount + 1`.
12. **Cross-User Saved Bookmark Deletion**: User A deletes `/users/userB/saved/item1` -> rejected by `isOwner(userId)`.
