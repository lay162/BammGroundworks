# Bamm Groundworks

Marketing site and digital business card for Bamm Groundworks, covering the Cotswolds: Gloucestershire, Winchcombe, Greet, Evesham and the villages around them.

The site has the same pages as the previous groundworks site: home, services, work gallery, reviews, journal, garden visualiser, quote form, and the digital business card at `/BusinessCard/`. Job photos and the garden video are included. The logo, phone number and email are left blank on purpose until the new ones are added.

## Add the logo and contact details

Edit `src/company.js`:

- `logoSrc` — put the logo file in `public/` and set this to its path, for example `"/logo.svg"`.
- `phoneDisplay` — the number as you want it read, for example `"01242 000 000"`.
- `phoneTel` — the dialable form, for example `"+441242000000"`.
- `email` — the public inbox.
- `quoteEmail` — where quote requests should go. You can also set `VITE_BUSINESS_QUOTE_EMAIL` in `.env` (see `.env.example`).

The business card reads the same company name. After the phone and email are in `src/company.js`, say so and the card’s call and email buttons can be switched on to match.

## Run it locally

```bash
npm install
npm run dev
```

The dev server is http://127.0.0.1:4179

```bash
npm run build
npm run preview
```

## What’s in here

- React + Vite site
- Work photos in `public/images/work/`
- Garden video in `public/videos/`
- Digital business card in `public/BusinessCard/`
- Optional Android NFC share app in `android-nfc-share/` (set the live card URL in `BammCard` before you build the app)
