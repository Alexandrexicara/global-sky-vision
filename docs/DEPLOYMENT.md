# Deployment setup

## Render API
1. In Render, create a new Blueprint from this repository and select `render.yaml`.
2. Add `DATABASE_URL` from the dedicated GLOBAL SKY VISION Neon project (do not reuse another app's database).
3. Set `ADMIN_EMAIL` to the administrator email and `CORS_ORIGINS` to the exact Netlify site origin.
4. Render generates `JWT_SECRET` and `STATION_AGENT_TOKEN`; keep both private. Copy the station token only to the station agent configuration.
5. Wait for `/api/health`. The response must show `database: connected` before registering users.

## Neon
A dedicated PostgreSQL project has been provisioned for GLOBAL SKY VISION in `aws-sa-east-1` (project ID `broad-grass-22414218`, database `global_sky_vision`, PostgreSQL 17). The initial eight application tables and indexes have been created and the pilot station plus labeled preview sources have been seeded. Use this project's pooled connection string as `DATABASE_URL`; do not point this app at another product's database.

## Netlify frontend
1. Import the same GitHub repository into Netlify.
2. The `netlify.toml` file sets the build command and publish directory.
3. Set `VITE_API_URL` to the Render API base URL (no trailing slash), then redeploy.
4. Set Render `CORS_ORIGINS` to the exact deployed Netlify origin, then redeploy the API.

No deployment, database, domain, or billing account is created by committing these configuration files. Confirm the free-tier limits and current provider pricing before provisioning. Keep all secrets in provider environment settings, never in Git.