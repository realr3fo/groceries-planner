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

1. Use a dedicated Firebase project with Cloud Firestore and Anonymous sign-in enabled.
2. Deploy `firestore.rules` to that project with `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`.
3. Register a Firebase web app, then copy `.env.example` to `.env.local` and fill in its public web configuration. Add the same variables to the Vercel project for a shared deployment. Set `VITE_HOUSEHOLD_ID` to match the household document ID if it differs from `groceries`.
4. Create two invite documents at `households/groceries/invites/INVITE_ID`, each with `usedBy` set to null and `remaining` set to the integer 5. Use a separate cryptographically random 48-character lowercase hexadecimal ID per invite (for example, generate one with `openssl rand -hex 24`). Give each person their own private `https://YOUR_APP/#invite=INVITE_ID` link.
5. On each phone, open its invite in the browser you plan to use and enter your full name. The browser stays joined. Open the same private invite on another browser to join there while the invite has device slots available. Remove a member document in Firestore to revoke that device’s access when it reconnects.

Use a separate Firebase project for previews if you want to test on a shared backend. Keep administrative credentials and backups outside the repository. To bring over a local setup after signing in, use **Settings → Use groceries from this device**, or open a backup from another device. Confirm **Import into shared groceries** while online. Imports keep existing shared records with the same ID.

## Todoist

Use **Copy title** and paste it into a new Todoist task. Open that task, select **Add sub-task**, and use **Copy items** to paste the unchecked groceries. The items payload is plain text, one line per grocery. Quantity appears as `Milk — 2 L` when present. Confirm Todoist’s bulk-add prompt if shown.
