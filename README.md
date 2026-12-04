# PiHarvest

A multilingual agricultural-commerce frontend prototype built with [Lovable](https://lovable.dev).

## Implemented experience

- Role-aware farmer/buyer overview, searchable marketplace and saved favorites.
- Local listing creation, editing, status management, photo selection and deletion.
- Buyer request creation, drafts, details and sourcing links.
- Rule-based Smart Match with quantity allocation, proximity, price, availability and quality filters. The initial potato story matches four farmers: 120 + 80 + 150 + 100 = 450 kg of a 500 kg request, leaving 50 kg.
- Supply pool creation, contribution adjustment, totals and completion. The filled 1,000 kg sample pool contains 250 + 200 + 150 + 300 + 100 kg.
- Ten-stage trade journey, guarded demo transitions and participant-side controls.
- Sample multilingual conversations, original/translation toggles, locally sent messages and attachment filenames.
- Transparent sample trust history, produce passports, derived impact metrics, accessibility and profile preferences, demo reset.
- Pre-authored assistant examples and disconnected Pi account/payment preparation.

## Pages

`/`, `/marketplace`, `/match`, `/requests`, `/listings`, `/pools`, `/pools/:id`, `/trades`, `/trades/:id`, `/messages`, `/trust`, `/passport`, `/impact`, `/assistant`, `/payments`, `/settings`.

## Localization and sample data

English, Kiswahili, French, Spanish and Arabic cover navigation, crop names, forms, validation, statuses, trade actions, accessibility labels, empty states and prototype notices. Arabic switches the document to right-to-left. Dates and numbers are formatted for the selected language. Proper names and prices remain unchanged. User-created descriptions and messages are not automatically translated.

Shared types and fictional records live in `src/types` and `src/data`. Pure matching, pooling and trade rules are in `src/lib`. Screens derive current data through shared selectors; browser changes and preferences use localStorage and hydrate after mount.

## Honest limitations

This is **local demo data, not real commerce**. No login, database, live AI, real supply reservations, remote messages, notifications, certification, Pi payments or blockchain records are connected. The trade coordinator can switch participant sides to demonstrate the flow; this is not production authorization. Attachment filenames are stored, not uploaded files. Produce photos are compressed and stored on the device. Browser storage may be unavailable or full, in which case changes work only in memory. QR marks are placeholders. Evidence uploads, live voice and waste-reduction measurement are not implemented.

## Verification

The 39 unit and route tests cover the exact 450/500 kg matching story, unique capped allocations, adjusted quantities, availability filtering, 1,000 kg pooled supply, contribution clamping, unit conversion, localization and the complete guarded trade lifecycle. Browser checks exercised the full listing-to-inquiry-to-completed-trade journey, offer decline, state persistence, live language switching and all five languages. A 129-check screen/layout audit found no horizontal overflow at mobile, tablet or desktop sizes. Preview compilation passed; no manual production build was run (Lovable manages compilation).

```sh
bun install
bun run dev
bunx vitest run --maxWorkers=2
```

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
