import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

// The same rules as before the move to ESLint 9 (`extends: ["next/core-web-vitals"]`).
// eslint-config-next 16 adds React Compiler checks; setState-in-effect is a warning until
// the pages that load data in effects are reworked.
export default defineConfig([
  ...nextVitals,
  { rules: { 'react-hooks/set-state-in-effect': 'warn' } },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
