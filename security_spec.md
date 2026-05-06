# Security Specification - Fisio Saúde

## Data Invariants
1. A user can only access their own data.
2. Health records must have a valid type and date.
3. Timestamps on records should be consistent.
4. User profile changes (like `isAdmin`) are forbidden for standard users.

## The Dirty Dozen Payloads (Attack Vectors)
1. **Identity Spoofing**: Attempt to write to another user's profile.
2. **Shadow Field Injection**: Adding `isAdmin: true` to a user profile update.
3. **Ghost Record**: Creating a record for a `userId` that doesn't exist.
4. **Id Poisoning**: Using a 2KB string as a record ID.
5. **PII Leak**: Unauthorized 'get' request for another user's profile.
6. **Query Scraping**: Attempting a blanket `list` on all users.
7. **Type Mismatch**: Sending a string for a systolic blood pressure value.
8. **Size Flooding**: Sending a 1MB string in an observation field.
9. **Negative Values**: Sending -100 for blood glucose value.
10. **State Skipping**: Manually setting a status that should be system-calculated.
11. **Orphaned Writes**: Creating a sub-record without a parent user document.
12. **Future Dating**: Sending a future timestamp for a measurement.

## Test Runner (Draft Logic)
The `firestore.rules` will be tested using:
- `isOwner(userId)`
- `isValidUser(data)`
- `isValidHealthRecord(data)`
- `isValidMedication(data)`
- `isValidHydration(data)`
- `isValidCheckIn(data)`
- `isValidGoal(data)`
