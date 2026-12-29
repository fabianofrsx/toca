/** Prévia demonstrativa: ligada só em desenvolvimento ou com VITE_ENABLE_DEMO=true no build. */
export const DEMO_ENABLED = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO === 'true';
