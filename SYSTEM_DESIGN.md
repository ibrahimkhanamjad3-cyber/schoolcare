# System design

## Scope and problem
Verbal reports and scattered messages make school maintenance issues difficult to track. SchoolCare provides a single authenticated reporting and resolution workflow. Target users: staff/teachers and school administrators. No student records or AI inference. The project was developed with AI assistance, using the instructor's second, static-CDN specification.

## Architecture
```
Staff / administrator browser
        | HTML + CSS + vanilla JS (Vercel static HTTPS)
        |--- firebase.js : initialize official Firebase SDK
        |--- auth.js : sign-in/out and read own profile
        |--- database.js : query, create, advance status
        |--- app.js : validation, UI and rendering
        |
        +-- Firebase Authentication : email/password -> user UID
        +-- Cloud Firestore : security rules -> users / issues
```
The browser is untrusted. Firebase Authentication proves identity; Firestore rules authorize each operation based on the user's role document and the ownership of the record. The administrator of the Firebase project provisions roles via Console, not the website.

## Workflow
1. User signs in; Firebase authenticates credentials and provides a UID.
2. App reads users/{uid} from server. Missing/invalid role signs user out.
3. Staff submits report; client validates fields, rules enforce owner UID, exact schema, Open status and server timestamps.
4. Admin queries reports, confirms Start work and Resolve; rules permit only the next state and updatedAt.
5. Staff refreshes own reports to track progress. Logout clears the visible records. Reload requires login (memory-only Auth).

## Deployment
GitHub main -> Vercel automatic static deployment -> public/ directory -> browser -> Firebase services. Firestore rules and indexes are managed separately in Firebase Console. No build step, backend server or package manager.

## Constraints and next steps
MVP uses up to 100 documents per read and client-side filter/sort. No automatic notification, file upload, user management UI, analytics AI or audit history. For production, consider pagination, activity history, privacy review, account lifecycle, monitoring, App Check, accessibility testing and disaster recovery. Do not submit real sensitive data to this demonstration.
