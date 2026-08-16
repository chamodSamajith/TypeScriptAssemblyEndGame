/// <reference types="vite/client" />

// Augments Vite's ImportMetaEnv so `import.meta.env.VITE_*` is typed instead
// of falling back to `any` — this is what makes a typo in an env var name a
// compile error instead of a silent `undefined` at runtime.
interface ImportMetaEnv {
  readonly VITE_OMDB_API_KEY: string
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
