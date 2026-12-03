# reporting-system-web

Angular and strict TypeScript portal for the Reporting System. Use Node.js 24 and npm. The initial shell is the entry point for the board and operator features in RS-10.

```sh
npm ci
npm start
```

Open http://localhost:4200. To check a change locally:

```sh
npm run format:check
npm run build
npx playwright install chromium
npm run test:e2e
```
