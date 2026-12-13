# STRIPON complete replacement package

## GitHub Pages website files (put these in the repository root)
- `index.html` — complete STRIPON app. This is the current latest saved build, including the recent login/create-account repair attempt.
- `stripon-sw.js` — offline shell service worker. Keep it beside `index.html`.

Upload the two files above to the ROOT of `finlayomari3-spec/Stripon-` and replace the old `index.html` and `stripon-sw.js`.

## Cloudflare backend source (kept in Git for version control; deployed separately)
- `cloudflare/worker.js` — signed upload gateway and operations API.
- `cloudflare/wrangler.toml` — Worker + D1 configuration template. Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` with the real D1 database ID.
- `cloudflare/migrations/0001_operations.sql` — D1 migration.
- `cloudflare/STRIPON_OPERATIONS_SCHEMA.sql` — standalone schema copy.

Deploy from the `cloudflare` folder using Wrangler. First create the D1 database, put its returned ID in `wrangler.toml`, then apply migrations and deploy. Required Worker secrets: `FIREBASE_WEB_API_KEY`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_UIDS` (comma-separated Firebase Auth UIDs). Never commit these secrets or a `.env` containing them.

## Firebase rules backup
- `firebase/firestore.rules` — rules text for version control. This file is NOT automatically applied by GitHub Pages. Paste/publish it separately in Firebase Console → Firestore Database → Rules, and confirm it matches the collections/fields used by the deployed app before publishing.
- Firebase Authentication provider settings are configured separately in Firebase Console; Firestore rules do not enable or repair sign-in.

## Required one-time app configuration
In `index.html`, set `STRIPON_SIGNED_UPLOAD_ENDPOINT` to the deployed Worker URL. It is blank in this package, so secure uploads will show a not-configured error until you deploy the Worker and set the URL.

## Important
- GitHub Pages only hosts the website files. It does not deploy the Cloudflare Worker or D1 database.
- This package does not include secret keys, Cloudinary credentials, a D1 database ID, or an admin UID.
- Live Firebase sign-up/login, real uploads, two-user messaging/calls, and production Cloudflare behavior have NOT been verified by this package build. Test them after deployment.
- Free tiers have limits; do not enable paid billing without checking provider pricing.
