# Security Specification — Abraçada Segura

## 1. Data Invariants
1. **Confidentiality of Reports (`/reports/{reportId}`)**: Reports contain sensitive safety disclosures. Public reads (`get` or `list`) are strictly forbidden. Only the submitting verified user (`resource.data.reporterUid == request.auth.uid`) or a verified moderator (`isAdmin()`) may read or list reports.
2. **Identity Integrity**: On creation of `/reports/{reportId}` and `/space_nominations/{nominationId}`, `reporterUid` / `nomineeUid` MUST equal `request.auth.uid` and remain immutable on all updates.
3. **State Integrity & Terminal Locking**: Newly submitted reports MUST start with `status == 'rebut'` and `moderatorNote == ''`. Only admins may transition `status` or write `moderatorNote`. Once a report reaches `status == 'tancat'`, non-admin edits are blocked.
4. **Editorial & Directory Integrity**: Only verified admins (`isAdmin()`) may create, update, or delete `/articles/{articleId}` and `/safe_spaces/{spaceId}`.
5. **Temporal Integrity & Strict Schema**: All `createdAt` and `updatedAt` timestamps must match `request.time`. All documents are validated via strict `hasAll` and `hasOnly` key allowlists and bounded `.size()` checks on every string and array.
6. **Verified Email Requirement**: All authenticated writes and admin checks require `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Report Read**: Anonymous client tries `getDoc(doc(db, 'reports', 'rep-1'))` -> `PERMISSION_DENIED`.
2. **Cross-User Report Scraping**: Authenticated User B tries `getDocs(collection(db, 'reports'))` without filtering to `reporterUid == uid` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Report Create**: User A submits a report with `reporterUid: "user-B"` -> `PERMISSION_DENIED`.
4. **Status Shortcutting on Create**: User A submits a report with `status: "protocol_activat"` or `moderatorNote: "Approved"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: User A submits a report with extra key `isVerified: true` -> `PERMISSION_DENIED`.
6. **Moderator Note Escalation on Update**: User A tries to update `moderatorNote` or `status` on their own report -> `PERMISSION_DENIED`.
7. **Post-Closure Modification**: User A tries to edit `description` after `status == 'tancat'` -> `PERMISSION_DENIED`.
8. **Unverified Admin Email Spoof**: User with matching admin email but `email_verified: false` attempts to read `/reports` or write `/articles` -> `PERMISSION_DENIED`.
9. **Resource Poisoning (Oversized ID)**: Client attempts write at `/reports/` + 300-char ID or invalid characters -> `PERMISSION_DENIED`.
10. **Resource Poisoning (Oversized Description)**: Client submits a report with `description` > 2000 chars -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Client submits `createdAt` set to a past client date instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
12. **Privilege Escalation on `/admins`**: Authenticated user attempts `setDoc(doc(db, 'admins', uid), { role: 'admin' })` -> `PERMISSION_DENIED`.
