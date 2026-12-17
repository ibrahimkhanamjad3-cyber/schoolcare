# Security design and verification

## Controls
- Default-deny Firestore rules: only explicitly permitted authenticated actions are allowed. Exact field allowlist, type checks, bounded lengths, enum values, owner UID and server timestamp checks on report creation.
- Role documents are read-only to their owners, never writable by clients; only project owners using the trusted console provision roles. The absence of a role blocks report access.
- Staff reads are constrained by ownerUid; rules are not filters, so the staff query includes that exact predicate. Queries are capped at 100. Admin updates only status and updatedAt in a forward sequence. No client deletions.
- All generated content is rendered with textContent, never inserted as HTML. Client checks improve usability; rules are the enforcement boundary. Authentication is memory-only (no persisted browser session after reload). No local storage of passwords. Firebase SDK memory cache is not a secure storage mechanism; UI clears records at logout and server-only reads are used. Use trusted devices for the demo.
- Vercel sends CSP, anti-framing, MIME-sniffing, referrer and permissions headers; Firebase APIs/CDN are explicitly allowed. These hosting headers do not apply when opening the file directly. Firebase web config is public by design, not an admin secret. Never include service account keys. Firebase Auth/Firestore enforce backend access independently of the website UI.
- Network errors show messages. Firestore writes can remain pending during a connection drop; the interface waits for server acknowledgment before saying saved. Reconnect; do not duplicate submissions. No offline mode or persistent cache is enabled.

## Test matrix (perform on configured Firebase project)
| Test | Expected |
|---|---|
| Staff valid login + create valid issue | Allowed; report appears Open |
| Staff reads own reports | Allowed |
| Staff reads another staff user's report | Denied |
| Staff updates status or role | Denied |
| Admin reads all reports | Allowed |
| Admin moves Open -> In progress -> Resolved | Allowed |
| Admin skips Open -> Resolved or reopens | Denied |
| Admin edits owner or description | Denied |
| Unauthenticated read / any client delete | Denied |
| Auth account without users/{uid} | No dashboard access |
| Invalid input, wrong password, offline | Clear error / no success claim |

### Demonstrate an actual backend denial (no coding or terminal)
In Firebase Console > Firestore > Rules > Rules Playground (simulator), choose `get`, path `/issues/ACTUAL_ISSUE_ID` (copy ID from Data tab), enable Authenticated and enter the UID of the staff owner. Run; expect Allow. Repeat with another authorized staff UID; expect Deny. Repeat with Authenticated disabled; expect Deny. If the simulator asks for provider details, email/password uses the password provider. For role escalation, choose `update`, path `/users/STAFF_UID`, Authenticated as the same staff UID, set the simulated document to `name: Demo Teacher`, `role: admin`, both strings; expect Deny. UI labels may vary. If the playground is unavailable, verify via the SDK in browser developer tools only with fictional accounts, or have your instructor review the rule logic. Do not weaken rules to demonstrate a denial. The console Data editor itself bypasses these rules and is not a denial test.

### Limitations and verification status
Static source and browser UI can be checked before setup; live authentication, writes, deployed rules and hosted CSP require the user's real Firebase project and Vercel deployment. No claim of penetration testing or production certification. Firebase console owners are trusted administrators. A malicious authenticated staff user can submit multiple valid fictional reports; rate-limiting, abuse monitoring, audit logs, account recovery and App Check are outside this MVP. Report text may contain personal information if entered; do not use real data. Direct file opening may depend on browser and API key restrictions. Use HTTPS on Vercel for the actual submission.
