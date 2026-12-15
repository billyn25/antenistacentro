# Compilar Antenista Centro

Ejecuta `node scripts/crear-centro.mjs` en la raíz y sirve `dist/`. Netlify hace este paso automáticamente. Las fichas municipales se generan desde `content/directorio.json` y los datos públicos del IGN; las ampliaciones editoriales se mantienen por separado en `content/localidades.json`. El cálculo de cercanía es en línea recta. No equivale a cobertura ni a duración de viaje. La web conserva noindex.
