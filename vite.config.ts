import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

type RuntimeWithEnv = typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
};

const isGitHubPages = (globalThis as RuntimeWithEnv).process?.env?.GITHUB_ACTIONS === 'true';

export default defineConfig({
  // GitHub Pages hosts the project under its repository path; Vercel previews use the domain root.
  base: isGitHubPages ? '/yesman-bakery-game/' : '/',
  plugins: [react()],
});
