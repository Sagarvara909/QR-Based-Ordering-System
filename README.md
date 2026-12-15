# DineFlow — Smart Restaurant Ordering

A responsive, interactive front-end prototype for restaurant QR ordering, operations, kitchen tickets, table QR previews and digital invoices. The sample restaurant is **The Royal Kitchen**.

> **Prototype notice:** All restaurant records are demo data stored in the browser's LocalStorage. Online/UPI payments are simulated; no payment credentials are requested or processed. WhatsApp is a local preview only. There is no backend, payment gateway, WhatsApp connection or production tax calculation.

## Requirements

- Node.js 20.19+ (Node.js 22+ recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Use the top navigation to switch between **Customer menu**, **Admin dashboard** and **Kitchen display**. A six-step demo walkthrough is available in the left sidebar.

### Try the end-to-end demo

1. In Customer menu, choose Table 01, browse a category and add a dish.
2. Review the cart, add a kitchen note, choose simulated online or counter payment, then place the order.
3. Switch to Admin dashboard → Orders to view and update the order.
4. Open Kitchen display and advance the ticket status.
5. Return to Customer menu to see the live order status.
6. Open Admin dashboard → Tables & QR to preview/download a table QR, or Invoices to print/save a PDF and open the simulated WhatsApp preview.

Use **Reset demo** to restore the original menu and sample orders. Changes persist in LocalStorage for this browser until reset or cleared.

## Build and preview

```bash
npm run build
npm run preview
```

The production bundle is generated in `dist/`.

## Public deployment

This is a static Vite application and can be deployed to any static hosting provider:

1. Push the project to a Git provider or upload the project directory.
2. Set the build command to `npm run build`.
3. Set the publish/output directory to `dist`.
4. Deploy. No environment variables or API keys are required.

For a public demo, use the HTTPS deployment URL when generating table QR codes. QR previews point to the current origin and include branch and table query parameters. The prototype reads those parameters on page load.

## Prototype capabilities

- Mobile-first customer menu with dish search, category filters, customization, add-ons, cart, tax/discount summary and order tracking.
- Admin overview, weekly sales visualization, menu/category management, order statuses, branch switching, 20 table QR previews and invoice views.
- Kitchen ticket queue with synchronized order status updates.
- Invoice print dialog (use the browser's **Save as PDF** option) and simulated WhatsApp invoice preview.
- LocalStorage persistence; no external service integration.

Menu photos are loaded from Unsplash URLs; an image fallback is provided if a remote image fails. Uploaded menu images are stored as data URLs in LocalStorage and are limited to 1.5 MB each.
