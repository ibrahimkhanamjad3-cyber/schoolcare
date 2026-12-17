# Firestore database
Default database `(default)`. No real personal data; use fictional demo records.

## users/{uid}
Document ID = exact Firebase Authentication UID. `name` (string, e.g. Demo Teacher); `role` (string, `staff` or `admin`). Created by the Firebase console project owner only. Auth stores passwords, not Firestore. Each signed-in user can read only their own profile. No client may create, update, list or delete profiles. For first admin, create Auth account, copy UID, create users document using that UID and fields `name: Demo Administrator`, `role: admin`, both strings. Staff uses own UID and `role: staff`.

## issues/{issueId}
Document ID = Firestore automatically generated ID. Each report references its owner through `ownerUid`, a logical relationship to users/{uid} and Firebase Auth. One staff user can own many reports. No duplication of names/emails.

| Field | Type | Example / constraints |
|---|---|---|
| title | string | Classroom projector not working; 5–80 characters |
| category | string | IT; one of Maintenance, IT, Facilities, Supplies, Other |
| location | string | Room A12; 2–60 characters |
| priority | string | Normal; Low, Normal or High |
| description | string | The projector does not display the lesson slides.; 10–500 characters |
| ownerUid | string | UID of the signed-in staff creator |
| status | string | Open, In progress, Resolved |
| createdAt | timestamp | Server timestamp at creation |
| updatedAt | timestamp | Server timestamp at creation and admin status changes |

Example: create the example above through the staff portal. Its initial status must be Open; timestamps come from Firestore, not client clocks. The app creates the collection automatically when the first authorized write succeeds. Staff query `where('ownerUid','==',uid).limit(100)`; admin query `limit(100)`. Default single-field indexes suffice; no composites. Sort/filter/search are performed only on the loaded subset to avoid additional database reads. The capped demo does not guarantee the newest 100 among larger datasets, and is not intended as institution-wide production reporting.

Permissions: staff can create their own Open report and read their own reports. Admin can read all and change only status and updatedAt, in sequence Open -> In progress -> Resolved. No client deletes reports. No unauthenticated data reads/writes. Project owners using the Firebase console are privileged and can bypass client rules; restrict console access.
