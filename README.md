# SchoolCare — School Maintenance & Issue Management

A small, AI-assisted development project for a non-CS course. Staff report fictional operational problems, administrators advance their status, and staff track their own reports. The app uses HTML/CSS/vanilla JS and pinned Firebase CDN compat scripts, no installation or build step. Vercel serves `public/` only. The second instructor brief is followed; its no-build architecture conflicts with the first brief's Vite/npm requirement. There is no AI inference feature.

## 1. Configure Firebase (graphical interface)
1. Open https://console.firebase.google.com/ and sign in. If `schoolproject-4f0db` is your own assigned project, select it; otherwise create a new project with Add project. Analytics is optional and not needed. Do not modify a project you do not control.
2. Project overview > click the web app icon `</>` (or Project settings > General > Your apps > Add app > Web). Name it SchoolCare. Do not select Firebase Hosting. Register app. In SDK setup/configuration choose Config if needed. Copy the six web configuration values. They are not service account secrets. Do not use Admin SDK credentials.
3. Build > Authentication > Get started > Sign-in method > Email/Password > enable the first Email/Password toggle > Save. No public sign-up page is provided.
4. Build > Firestore Database > Create database > Standard edition if prompted > default database ID `(default)` > choose a suitable location > Start in production mode > Create. Use a demo-only database. If this is a shared project, do not overwrite existing rules without permission.
5. Firestore Database > Rules. Open `firestore.rules` from this ZIP with Notepad; select all, copy, replace the console rules and click Publish. Resolve any console compiler errors before proceeding. Do not use open test-mode rules.
6. Firestore Database > Indexes. No composite indexes are needed. Default single-field indexing of `ownerUid` is sufficient; keep it enabled. `firestore.indexes.json` therefore contains empty arrays.

## 2. Create authorized demo accounts
Authentication > Users > Add user. Create two demo accounts, e.g. `admin@example.com` and `staff@example.com` (fictional, not real mailboxes). Use distinct strong passwords of your choosing, kept private. Copy each user's UID shown in the Authentication Users table. Optional: add a third account `staff2@example.com` to test isolation and another Auth user without a role to test denial.

In Firestore Database > Data > Start collection, type **users**. In Document ID paste the administrator's exact Authentication UID (do not use Auto-ID). Add fields using the types below and Save. Then select users > Add document for each staff user; use their own UID and role. The collection is created on the first save.

| Field | Type | Admin value | Staff value |
|---|---|---|---|
| name | string | Demo Administrator | Demo Teacher |
| role | string | admin | staff |

Roles are provisioned manually by the Firebase project owner only. The app cannot grant roles or edit user profiles. No real student or staff personal information should be entered.

## 3. Connect and open the app
1. Extract the archive. The configured copy already contains your web configuration; skip editing if the values match your console. For a different project, open `public/js/firebase.js` in Notepad or another plain-text editor. Replace only the six quoted `PASTE_...` values with the values from Project settings > General > Your apps > SDK setup and configuration > Config. Save as plain text, with the `.js` extension. No environment variables or service accounts are needed.
2. Double-click `public/index.html` in Chrome or Edge while online. If the setup warning persists, check that you edited the correct file and reload. Sign in with the staff demo account.
3. The app uses memory-only authentication and requires online Firebase access. Some browsers, API-key restrictions or Firebase SDK behavior may block calls from a `file://` origin. If direct opening fails after correct configuration, use the Vercel HTTPS deployment below rather than weakening any security restrictions or starting a local server.
4. Submit a sample report: title `Classroom projector not working`; category `IT`; location `Room A12`; priority `Normal`; description `The projector does not display the lesson slides.` The `issues` collection appears automatically after the first successful report. Add a second sample, `Leaking tap in corridor`, Facilities, `Block B`, High, `The corridor tap needs a maintenance inspection.`
5. Log out, sign in as admin, click Start work on a report, confirm, then Resolve and confirm. Log out and sign in as staff. Verify the report is Resolved. Try search, status filtering, sorting and refresh. The dashboard counts are for the loaded records only (max 100).

## 4. Deploy to GitHub and Vercel (no commands)
1. Open https://github.com/ > New repository > name `schoolcare` > select Private if desired > Create repository. Use the web interface, not terminal commands.
2. On the repository page choose uploading an existing file (or Add file > Upload files). In Windows File Explorer open the extracted `schoolcare` folder, select its **contents** (including `public`, `.gitignore`, all `.md` and `.json` files, and `firestore.rules`), and drag them into GitHub's upload area. Verify that the `public/` folder is at the repository root, not nested under an extra schoolcare folder. If your browser does not preserve folder paths, create each file via Add file > Create new file and enter its relative path (e.g. `public/js/firebase.js`) then paste its contents. Commit to `main`. GitHub manual uploads may not honor `.gitignore`; exclude passwords, `.env*`, keys, service account files, database backups, local IDE/cache folders and any private credentials. Do not upload the ZIP itself.
3. Open https://vercel.com/ > sign in with GitHub > Add New > Project > Import the schoolcare repository. Authorize GitHub repository access when asked. Root directory is repository root. Framework preset Other, Build Command empty, Install Command empty, Output Directory `public`. `vercel.json` already declares these. No environment variables. Deploy.
4. Open the resulting HTTPS URL. Firebase Authentication > Settings > Authorized domains > Add domain: enter your Vercel hostname (e.g. `schoolcare-example.vercel.app`, without https or a path). Email/password normally does not need redirect authorization, but this prepares the deployed domain for Auth flows. If your API key is restricted by HTTP referrers, add the Vercel HTTPS origin through the Google Cloud API credentials console using appropriate restrictions; do not loosen restrictions for a shared project.
5. Repeat the staff/admin workflow using the live URL. In Vercel > Project > Settings > Git (or Environments > Production), confirm `main` is the production branch. To verify redeployment, edit the footer in `public/index.html` through GitHub's pencil icon, commit to main, and check Vercel Deployments for the new Ready production deployment and updated live footer. No terminal required.
6. Website changes deploy automatically from GitHub. Firestore rules/indexes do NOT deploy from Vercel: edit and commit `firestore.rules`, then manually publish the same contents in Firebase Console > Firestore > Rules. For any new composite index, update `firestore.indexes.json` and create the matching index in Firebase Console > Firestore > Indexes > Add index; wait until Enabled. There are none for this version.

## 5. Verify security and prepare submission
See SECURITY.md for allowed and denied checks. Capture screenshots after completing real tests: staff report submitted, admin dashboard, resolved staff report, Firestore Data/Rules, GitHub repo, Vercel deployment and denied Rules Playground result. Submit the live URL, GitHub URL, source ZIP and PowerPoint as requested. Do not capture passwords or sensitive account information. This configured copy contains the public web configuration for schoolcare-518008. Live verification remains pending.

## Folder layout
```
public/index.html            Interface
public/css/style.css         Responsive design
public/js/firebase.js        Firebase initialization and config
public/js/auth.js            Sign-in, logout, role lookup
public/js/database.js        Firestore reads/writes
public/js/app.js             UI, validation and workflow
public/assets/               No external images required
.gitignore                   Excluded files
vercel.json                  Static hosting and response headers
firebase.json                Firestore rules/index references
firestore.rules              Backend authorization and validation
firestore.indexes.json       No composite indexes
DATABASE.md                  Collections and fields
SYSTEM_DESIGN.md             Architecture and workflow
SECURITY.md                  Security design and tests
README.md                    This guide
```

Official references: https://firebase.google.com/docs/web/learn-more ; https://firebase.google.com/docs/firestore/security/rules-conditions ; https://firebase.google.com/docs/firestore/security/rules-query ; https://vercel.com/docs/builds/configure-a-build
