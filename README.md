# A Little World Made for You

A personalized, mobile-first adventure with a garden, memory scrapbook, letters, small games, promises, and a final surprise.

## Open a private preview with GitHub Codespaces

This repository can stay **Private**. A Codespace does not make the repository public.

1. Open this private repository on GitHub.
2. Select **Code → Codespaces → Create codespace on backend/supabase-foundation**.
3. Wait for the setup to install dependencies.
4. In the Codespaces terminal, run:

   ```bash
   pnpm dev -- --host 0.0.0.0
   ```

5. Open port **5173** from the Ports panel. Keep its visibility **Private**.

The Codespaces development server is temporary; it is not permanent hosting. Stop the Codespace when finished.

## Local development

Requirements: Node.js 24 and pnpm.

```bash
corepack enable
pnpm install
pnpm dev
```

Useful checks:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Current app features

- Welcome screen and adventure selection
- Interactive world and Phaser game experience
- Love garden, flowers, and collectible messages
- Memory scrapbook and timeline
- Sealed letters and reading view
- Mini-games, promises, settings, themes, music, and progress
- Creator Studio for names, photos, letters, memories, and final-surprise content
- A creator-side content preview that reflects the current draft
- Recipient welcome and invitation-code screens

## Current integration status

Creator drafts and player progress are currently stored on the device. The Supabase migrations and Edge Functions in `supabase/` are a backend foundation, not proof of a deployed backend. Secure account sign-in, cloud photo upload, publishing, invitation redemption, cross-device progress, and recipient access to the protected final surprise must be deployed and tested against the actual Supabase project before being used with private content.

Do not enter personal photographs or private letters into a public preview. Do not expose a Supabase service-role key, database password, JWT secret, or other privileged credential in frontend code or any `VITE_*` variable. Only the public anon/publishable key belongs in browser configuration.

See [Codespaces setup](.devcontainer/README.md) and [.env.example](.env.example).
