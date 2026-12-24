# Security Spec — RaporKu SD (Firestore Rules TDD)

## 1. Data Invariants
1. All data belongs strictly to an authenticated, email-verified user (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. PII (`email`, `displayName`, `photoURL`) is isolated in `/users/{userId}/private/profile` and readable/writable only by `userId`.
3. Every `/users/{userId}/terms/{termId}` document has immutable `ownerId == userId`, `termId == termId`, `semester` in `['1 (Ganjil)', '2 (Genap)']`, and `tahunAjaran` matching `^[0-9]{4}/[0-9]{4}$`.
4. Every `/users/{userId}/terms/{termId}/students/{studentId}` document cannot be created or updated unless its parent term exists (`existsAfter` on create, `exists` on update/delete) and belongs to `request.auth.uid`.
5. No client-forged timestamps (`createdAt == request.time` on create, `updatedAt == request.time` on create/update, `createdAt` immutable on update).
6. Shadow fields are rejected via `hasOnly()` allowlists on both top-level documents and nested maps (`settings`, `attendance`).
7. All string fields enforce explicit `.size()` bounds and IDs enforce `^[a-zA-Z0-9_\-]+$` (max 128 chars).

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/terms/2026-2027_1`.
2. Verified user `u2` reading `/users/u1/private/profile`.
3. User `u1` with `email_verified: false` creating `/users/u1/terms/2026-2027_1`.
4. Spoofed `ownerId: "u2"` inside `/users/u1/terms/2026-2027_1`.
5. Shadow field `{ ..., role: "admin" }` injected on profile creation.
6. Invalid `termId` containing spaces or `../` (`"term id!"`).
7. Invalid `semester: "3 (Antara)"` or `tahunAjaran: "2026"` on term create.
8. Client-forged `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
9. Oversized `nama` (121+ chars) or `catatanWali` (1001+ chars) on student create.
10. Orphaned student write to `/users/u1/terms/nonexistent/students/s-1` without parent term.
11. Mutating immutable `ownerId`, `termId`, or `createdAt` on student update.
12. `absenIntegratedSubjects` array with invalid key `"hacked"` or length > 10.
