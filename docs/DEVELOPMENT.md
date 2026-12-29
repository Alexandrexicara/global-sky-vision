# Local development

Requirements: Node.js 20+ and npm 10+.

Install and run:

    npm install
    npm run dev

The web workspace uses Vite (normally http://localhost:5173). The API listens on port 4000; health check is /api/health.

Build web:

    npm run --workspace @gsv/web build

No secrets are required for the preview. Future server-only settings may include DATABASE_URL (Neon PostgreSQL), SESSION_SECRET, station identity credentials and provider credentials. Never commit secrets or place them in frontend code. Do not enable billing or paid services without explicit approval.