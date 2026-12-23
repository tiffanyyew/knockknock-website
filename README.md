# KNOCKKNOCK

An online store for blind-box collectible dolls inspired by Malaysian culture, with 3D previews and an unboxing game.

**Live site:** https://tyknock-46c05.web.app

> This is a demo store. No real payment is taken, and card details are never saved or sent.

## Features

- Two doll series, plus phone cases and key charms
- 3D character previews and a circular gallery
- Cart and checkout for single boxes, whole boxes and accessories
- Unboxing room with Common, Rare and Secret characters, and a personal collection
- Accounts with order history, saved addresses and a wishlist
- Admin panel for orders, prices and accessories

## Built with

React 19, TypeScript, Vite, Tailwind CSS, Three.js (React Three Fiber), Zustand, and Firebase (Authentication, Firestore, Hosting).

## Run it

You need Node.js 24.12 or newer and a Firebase project with Email/Password sign-in and Firestore turned on.

```
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` with your Firebase web app settings before the last step, then open http://localhost:3000.

The 3D models (`public/models/web/*.glb`) are too large for this repository, so 3D previews stay empty in a fresh copy. They work on the live site.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the local site |
| `npm run lint` | Check the TypeScript types |
| `npm test` | Test the cart and checkout logic |
| `npm run test:rules` | Test the database rules (needs Java 25) |
| `npm run build` | Build the production site |
| `npm run deploy` | Build, then publish the site and the database rules |

## Security

- `firestore.rules` decides who can read and write data. Buyers can create orders only for themselves and at the saved price, and can only open or cancel them.
- To make someone an admin, add a document with their user ID to the `admins` collection in the Firebase Console.
- The character in a box is picked in the browser. That is fine for a demo, but a real store must pick it on a server.

## Project structure

```
src/pages/          one file per page, with the admin panel in admin/
src/components/     shared interface parts and 3D viewers
src/store/          cart, orders and account state
src/lib/            Firebase reads and writes
firestore.rules     database permissions
tests/              checkout and database rule tests
```
