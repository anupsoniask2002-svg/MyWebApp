# Anup Soni studio preview

Use Node 22+, pnpm and Python 3. Run `pnpm install --frozen-lockfile`, `pnpm build`, then `pnpm start`. Open http://127.0.0.1:4137. Deploy only the generated dist directory, including its vercel.json. Keep source files, tests and attachments private.

## Preview checks

Run `pnpm exec playwright install chromium` on a supported computer. Run `node smoke.cjs` with the preview server active. The test checks local response headers, demo flow, math, rendering, asset requests, cookies and browser storage. Screenshots go to test-output. For a custom test browser, set STUDIO_BROWSER to the absolute path of a CommonJS module exporting a Playwright launch function.

## Before accepting work

The demo is static. The QR encodes plain text. The success button simulates a completed transaction. The brief is kept in page memory and cleared on dialog close. No contact or payment service is connected. The concept examples are fictional. Review the pricing in app.js, availability, copy and demo address in public/index.html. Keep the page marked noindex until it is ready.

For live payments, use an eligible verified merchant and a separate server integration. Agree scope and final pricing before requesting a deposit. Keep credentials and authoritative order amounts on the server. Verify capture, amount, currency and order association before sending a receipt. Handle delayed confirmations and duplicate notifications. Review the privacy notice and refund terms, limit the content policy to required origins, and test the integration in the provider sandbox before enabling live transactions.

## Standalone file

Run `node offline.js` after building to generate AnupStudio.html. This copy embeds the scripts, images and fonts for local viewing. Use the dist folder for web hosting.

Run `node scroll-test.cjs` against the preview server to check touch scrolling in Chromium. It covers slow and fast swipes, a change of direction, document-relative layout stability and viewport widths from 320 to 1440 pixels.

Run `node flight-test.cjs` after generating the standalone page to compare the 3D transforms along the outbound and return paths at matching scroll positions. The flight is disabled when the browser requests reduced motion.
