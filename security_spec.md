# Security Specification - ForgetMe Firebase Integration

## Data Invariants
1. A user profile (`/users/{userId}`) can only be written by the owner (the user with matching UID).
2. A journal entry (`/journals/{journalId}`) must belong to a user and can only be accessed/modified by that user.
3. An urge event (`/urges/{urgeId}`) must belong to a user and can only be accessed/modified by that user.
4. The leaderboard (listing `/users`) should be publicly readable (for authenticated users) but restricted to specific fields to prevent PII leaks.

## The "Dirty Dozen" Payloads
1. **Identity Spoofing**: Attempt to create a user profile with a different UID than the authenticated user.
2. **PII Leak**: Attempt to read another user's private data (if any was stored).
3. **Ghost Update**: Attempt to update a user's score directly without performing the required actions (journaling/urge interception). *Note: The current implementation allows users to update their own score field, we should harden this if we wanted full authority.*
4. **Orphaned Journal**: Create a journal entry without a `userId` or with a `userId` that doesn't match the auth.
5. **Unauthorized Deletion**: Attempt to delete another user's journal entry.
6. **Query Scraping**: Attempt to list all journals (should be restricted by `userId`).
7. **Resource Poisoning**: Injection of very large strings into `displayName` or `journal` content.
8. **State Shortcutting**: Manually increasing `currentStreak` without waiting for the time to pass (hard to enforce strictly in rules without server timestamps for last action, but we can check `updatedAt`).
9. **Admin Escalation**: Attempt to set a `role: "admin"` field on a user profile.
10. **Timestamp Fraud**: Setting a future `createdAt` date.
11. **Malicious ID**: Creating documents with extremely long or weird IDs.
12. **Anonymous Access to Private Data**: Reading journals without being signed in.

## Test Runner (Conceptual)
All the above payloads should return `PERMISSION_DENIED` based on the new rules.
