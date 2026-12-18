# GitHub Codespaces

This repository can be opened in Codespaces while the repository remains private.

1. Open the repository on GitHub and choose **Code → Codespaces → Create codespace on backend/supabase-foundation**.
2. Wait for the container setup to finish. It enables Corepack and installs the locked pnpm dependencies.
3. In the terminal, run `pnpm dev -- --host 0.0.0.0`.
4. Open the forwarded port **5173** from the Ports panel.
5. Keep port visibility set to **Private**. Do not change it to Public when testing personal content.

The Vite preview is a development preview, not permanent hosting. It stops when the Codespace is stopped.

## Supabase configuration

The app's Supabase integration is not considered live until the project's migrations and Edge Functions have been deployed and the browser environment has the public project URL and publishable/anon key. Never put a service-role key, database password, or signing secret in a `VITE_*` variable.

Use only test content in a Codespace until private storage, authentication, invitation redemption, and the final-surprise access checks have been verified end to end.
