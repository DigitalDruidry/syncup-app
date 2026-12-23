# KorumKlub

A shared timeline of catchups for a group of friends. React and Vite, with Firebase for sign-in and data, deployed on Vercel.

## Development

```bash
npm install
npm run dev    # uses the live Firebase project, so changes are real
npm test
npm run lint
```

## Access

Everyone is signed in anonymously, so access depends on `firestore.rules`. Those rules let a device in only after someone enters the group code on it. Until they are published, the app works but doesn't ask for a code.

To turn this on, **after** this version of the app is live:

1. In the [Firebase console](https://console.firebase.google.com/project/syncup-app-a9d21/firestore), open Firestore Database > Data.
2. Under `artifacts` > `friend-group-catchups`, start a collection called `private`. Give it a document with the ID `access` and a string field `code` holding your group code. Use something long and hard to guess: there is no limit on attempts. Capitals don't matter.
3. Open the Rules tab, replace everything with the contents of `firestore.rules`, and publish.
4. Open the app, enter the code, and share it with the group.

To lock everyone out, change `code`. Each device then has to enter the new one.

## Past events

When an event ends, the app asks "Did this happen?" and offers to mark it as past, reschedule it, or record that it didn't happen. Events without an end time count as ended three hours after they start. Unanswered events move to History after 30 days.
