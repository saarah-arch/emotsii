# Emótsii

A local-first, botanical emotion journal with an illustrated mood terrarium, garden calendar, and customizable potting shed.

## Run

Install Node.js 18 or later, then run `node server.js` in this folder. Open `http://127.0.0.1:8765`. No package installation is needed. You can also use `npm start`.

Run the automated checks with `node --test app.test.cjs` or `npm test`.

## Android installation

Emótsii is a Progressive Web App. Run `node build-pwa.js` to create the static `dist/` folder, then publish its contents on an HTTPS static host. Keep the files together at the same URL path.

1. Open the hosted HTTPS address in Chrome on Android.
2. Choose **Install app** from Tinker or Chrome’s **⋮ → Install app** menu.
3. Open Emótsii from the home screen. After the first successful online load, its app shell is available offline.

The desktop preview at `127.0.0.1` refers to the desktop itself. An Android device needs the hosted HTTPS address. The app is a PWA and does not produce an APK.

Journal data is local to each browser/device and origin. Use **Tinker → Seed Vault → Export JSON** and import the backup on Android to transfer existing stories and recordings. Optional online sign-in requires a connection. Microphone access requires browser permission.

When releasing changed app files, increment `CACHE` in `service-worker.js` before rebuilding so installed clients receive the new shell.

## Using the garden

- In **Terrarium**, open a specimen to see its nested story packets. Select + to create a draft and open its unique stationery. Add stamps or a five-second recording.
- In **Sanity Audit**, browse months and years, open a day to inspect its stories, and export a poster or WebM time-lapse.
- In **Tinker**, adjust the atmosphere, pin moods, customize the companion, and export or restore a JSON backup.

## Local mascot dialogue

`dialogue-bank.js` contains 135 lines across nine situations and three tones. `mascot-rotation.js` adds separate pools for each tab and mascot pokes. Rotation remembers the last ten quotes and tracks each pool’s used lines in browser storage. Check-in context can add streak, return, and incineration lines to the selection.

## Visual rooms

Terrarium uses midnight plum and luminous specimens. Sanity Audit uses peach and lavender sunsets. Tinker uses copper, teal, and walnut. Story drawers cycle through ten illustrated artifacts, and each mood has its own gradient stationery and page treatment.

The supplied icon is available in a larger rainbow treatment. `color-icon.ps1` recreates that treatment from the transparent icon on Windows.

The stationery styles use fonts available on the device, with local fallback fonts. The transparent app icon was prepared from the supplied image. `prepare-icon.ps1` can recreate it from a source image on Windows.

## Browser notes

Stories and recordings are saved in browser storage on the current device. Backups include recordings. Clearing browser data can remove the journal, and storage capacity varies by browser.

Microphone recording requires browser permission. Audio, vibration, and video export depend on browser support. Daily nudges appear while the app is open. The web version does not provide device biometric app locking or automatic cloud synchronization. A downloaded backup can be stored in a cloud folder manually. Optional sign-in uses the existing Firebase integration. The dialogue bank requires no external AI service.

The preview server listens on the local device only.
