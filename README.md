# GoDropa

GoDropa is a mobile-first delivery app interface inspired by the Nigerian Pidgin phrase “Go drop am” — we take responsibility for getting your items to their destination.

This project is currently a UI prototype using sample data.

## Tech stack

- Next.js and React
- TypeScript
- Tailwind CSS
- Leaflet with OpenStreetMap tiles
- Lucide icons
- Manrope

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Checks

```bash
npm run lint
npm run build
```

The map uses OpenStreetMap tiles and needs an internet connection.

## Progressive Web App

The production build includes a web app manifest, GoDropa install icons, and a service worker that caches the app shell and static assets. The service worker is registered in production only. When offline, the cached app shell is available where its resources have been cached; external OpenStreetMap tiles still require an internet connection.

Install prompts require HTTPS in production; `localhost` is treated as a secure origin for local testing. To test the service worker locally, run `npm run build` followed by `npm start`.
