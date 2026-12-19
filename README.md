# Groceries Planner

A phone-first shopping list with a reusable grocery template. Add a one-off grocery from the top of the page, or tap a usual grocery to toggle it on the list. Fridge check groups the same template by location or category and lets you mark groceries you already have.

## Grocery bundles

Open **Quick add** under **Usual groceries**. Set up Refo’s or Hanna’s breakfast by picking the groceries in that bundle, or use **New bundle** to save another combination. Tap a saved bundle to add the items that are missing from the shopping list. Use its pencil button to add or remove groceries, then select **Save changes**. The grocery editor lets you override each automatically chosen icon.

## Run locally

```sh
npm ci
npm run dev
```

With no Firebase configuration, the app uses IndexedDB on the current device. Settings can download or restore a versioned backup. Run `npm run build` then `npm run preview` to try the installable production build. Load the production app once online before using it offline.

## Share a list

1. Use a dedicated Firebase project with Cloud Firestore and Email/Password sign-in enabled. Create the two household accounts in Authentication.
2. Deploy `firestore.rules` to that project with `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`.
3. In Firestore, create `households/groceries/members/USER_UID` for each approved account. Each document can contain a field such as `active: true`; document existence grants access. Removing a member document revokes access when the device reconnects.
4. Register a Firebase web app, then copy `.env.example` to `.env.local` and fill in its public web configuration. Add the same variables to the Vercel project for a shared deployment. Set `VITE_HOUSEHOLD_ID` to match the household document ID if it differs from `groceries`.
5. Sign in once on each phone while online. Confirm both can add groceries and see the other phone’s changes. Firebase caches the household data for offline browsing and queued writes.

Use a separate Firebase project for previews if you want to test on a shared backend. Keep administrative credentials and backups outside the repository. Local mode and the signed-in household use separate data stores.

## Todoist

Use **Copy title** and paste it into a new Todoist task. Open that task, select **Add sub-task**, and use **Copy items** to paste the unchecked groceries. The items payload is plain text, one line per grocery. Quantity appears as `Milk — 2 L` when present. Confirm Todoist’s bulk-add prompt if shown.
