# Mossbound

A local-first, botanical emotion journal with an illustrated mood terrarium, garden calendar, and customizable potting shed.

## Run

Install Node.js 18 or later, then run `node server.js` in this folder. Open `http://127.0.0.1:8765`. No package installation is needed. You can also use `npm start`.

Run the automated checks with `node --test app.test.cjs` or `npm test`.

## Using the garden

- In **Terrarium**, select a specimen’s + button to write a dated story. Add stamps or a three-second recording.
- In **Sanity Audit**, browse months and years, open a day to inspect its stories, and export a poster or WebM time-lapse.
- In **Tinker**, adjust the atmosphere, pin moods, customize the companion, and export or restore a JSON backup.

## Browser notes

Stories and recordings are saved in browser storage on the current device. Backups include recordings. Clearing browser data can remove the journal, and storage capacity varies by browser.

Microphone recording requires browser permission. Audio, vibration, and video export depend on browser support. Daily nudges appear while the app is open. The web version does not provide device biometric app locking or automatic cloud synchronization. A downloaded backup can be stored in a cloud folder manually.

The preview server listens on the local device only.
