STRIPON — NEW GITHUB REPOSITORY PACKAGE

FILES IN THIS PACKAGE
- index.html: main STRIPON app (the latest supplied 667 KB build)
- cloud.html: STRIPON Cloud media/account file viewer and uploader
- firestore.rules: merged rules for the existing per-user appData/cloudFiles records plus WebRTC call signaling

IMPORTANT FILE STILL REQUIRED
The main app links to gaming.html. That exact existing gaming page was not present in the available project files used to prepare this package. To avoid deleting or replacing your existing Gaming feature, copy your current gaming.html from your old GitHub repository into this same repository root before publishing. Do not create an empty replacement.

SHORTS PAGE
The current index.html contains its own Shorts section. It does not reference a separate shorts.html file.

GITHUB PAGES SETUP
1. Put index.html, cloud.html, gaming.html, and this repository's other existing required assets in the repository ROOT (not inside a subfolder).
2. In GitHub: Settings -> Pages -> Build and deployment -> Deploy from a branch -> main -> /(root) -> Save.
3. Open the published site URL after GitHub Pages finishes deploying.
4. Keep index.html named exactly index.html; keep cloud.html named exactly cloud.html.

FIRESTORE RULES
1. Open Firebase Console -> project stripon -> Firestore Database -> Rules.
2. Review firestore.rules, then publish its complete contents. This file combines the existing per-user appData/cloudFiles rules with the calls signaling rules.
3. Do not publish a different or permissive rules file over it. Confirm Authentication sign-in providers used by STRIPON are enabled.

CLOUDINARY
The app references cloud name uwzwgktc and unsigned upload preset ml_default. In Cloudinary, verify that the preset is active and restrict allowed formats, file sizes and upload options. Never add an API secret to HTML or GitHub.

YOUTUBE
The app contains a YouTube Data API v3 placeholder. YouTube discovery will need your own API key if you want that feature. Restrict the key to your published site referrer and the YouTube Data API v3 API. Do not put any private service-account key in this repository.

TEST STATUS / LIMITS
- HTML parser check: passed; no duplicate element IDs detected.
- 26 inline JavaScript blocks in index.html and 1 inline block in cloud.html: Node.js syntax checks passed.
- Browser runtime check could not be completed in this environment; external Firebase, Cloudinary, YouTube, media permissions, account sign-in, uploads, messages and calls still need live testing after deployment.
- The four navigation hashes are handled by the app's JavaScript section navigation; they are not standalone HTML anchors.
- gaming.html is required as described above.
- Voice/video calls use Google STUN servers only in this build. Some networks require a TURN relay, so calls are not guaranteed on every mobile network. Incoming-call popups require the page to be open; background notifications need additional secure server-side FCM setup.
- This is not an automated self-paying cloud billing system. It connects app media/account data to Cloudinary and Firebase; paying cloud invoices from STRIPON earnings requires a separate secure backend and supported payment-provider setup.

SECURITY / COST
Firebase web configuration and Cloudinary unsigned upload preset identifiers are visible in a public web app. Do not put private API secrets, service-account credentials, passwords, card numbers or banking details in this repository. Set provider usage limits/alerts where available and keep within free-tier limits until a responsible adult helps review any paid billing setup.
