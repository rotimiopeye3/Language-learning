# Security Specification for LingoAI

## 1. Data Invariants
- A `Message` cannot exist without a valid `Conversation` ID.
- A `Conversation` must belong to the authenticated user (`userId == auth.uid`).
- `Vocabulary` items must belong to the authenticated user.
- `UserLessonProgress` must belong to the authenticated user.
- `Lesson` documents are read-only for users (system-only creation).

## 2. The Dirty Dozen Payloads (Designed to Fail)
1. **Identity Spoofing**: Attempt to create a `Conversation` for `otherUserUid`.
2. **State Shortcutting**: Attempt to update `xp` of a `User` profile without fulfilling any activity.
3. **Ghost Field Injection**: Adding `isAdmin: true` to a `User` profile.
4. **Orphaned Message**: Creating a `Message` with a non-existent `conversationId`.
5. **Unauthorized Read**: User A trying to read User B's `Conversation` history.
6. **PII Leak**: Accessing another user's email via the `/users` collection.
7. **Bypass Verification**: Writing to a profile while `email_verified` is false.
8. **ID Poisoning**: Using a 2KB string as a `conversationId`.
9. **Spamming**: Creating a message with a 1MB text body.
10. **Immutable Alteration**: Attempting to change `createdAt` on a `Message`.
11. **Relational Sync Failure**: Creating a `Message` in a `Conversation` that the user doesn't own.
12. **System Field Update**: Modifying `language` in a `Lesson` document.

## 3. Test Runner (Draft)
I will implement validation helpers to ensure all these fail.
