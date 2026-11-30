# Security Specification & Payload TDD

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId` and `ownerId == request.auth.uid`. Listing `/users` is strictly denied to prevent PII leakage.
2. An `Appointment` document at `/users/{userId}/appointments/{appointmentId}` cannot exist without a valid parent `UserProfile` at `/users/{userId}` owned by `request.auth.uid`.
3. A `HealthIntake` document at `/users/{userId}/intake/{intakeId}` cannot exist without a valid parent `UserProfile` at `/users/{userId}` owned by `request.auth.uid`.
4. `SavedHospital`, `Prescription`, `LabResult`, `InsurancePolicy`, and `UserNotification` subcollection documents under `/users/{userId}` cannot exist without a valid parent `UserProfile` owned by `request.auth.uid`, enforce bounded string lengths, and restrict mutations to `request.auth.uid == userId` with `email_verified == true`.
5. All `createdAt` and `updatedAt` timestamps must strictly equal `request.time` on creation, and `createdAt` and `ownerId` are immutable on updates.
6. Every string field is bounded by strict `.size()` limits, and document IDs match `^[a-zA-Z0-9_\-]+$`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Profile Read**: Unauthenticated `GET /users/user1` -> `PERMISSION_DENIED`.
2. **Blanket User List Scraping**: Signed-in user `LIST /users` -> `PERMISSION_DENIED`.
3. **Cross-User PII Read**: User A attempts `GET /users/userB` -> `PERMISSION_DENIED`.
4. **Cross-User Appointment List**: User A attempts `LIST /users/userB/appointments` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: User A creates `/users/userA` with `ownerId: "userB"` -> `PERMISSION_DENIED`.
6. **Shadow / Ghost Field Injection**: User A creates `/users/userA` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Unverified Email Spoofing**: User A with `email_verified: false` writes `/users/userA` -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: User A updates `/users/userA` changing `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
9. **Client-Forged Timestamp**: User A creates appointment with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Oversized String / Denial of Wallet**: User A creates appointment with 5,000-char `title` -> `PERMISSION_DENIED`.
11. **Invalid Document ID Poisoning**: User A writes `/users/userA/appointments/bad$id..with..dots` -> `PERMISSION_DENIED`.
12. **Orphaned Subcollection Write**: User A creates `/users/userA/appointments/apt1` when `/users/userA` does not exist -> `PERMISSION_DENIED`.
