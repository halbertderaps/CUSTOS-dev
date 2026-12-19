# CUSTOS · Formación policial — v0.1.0 DEV

Nueva base técnica independiente de TESTPMM y CUSTOS 0.6.2. Aplicación PWA para estudiar y realizar exámenes de promoción policial. Mantiene la identidad gráfica azul y oro, cabecera Madrid, icono y tipografía propios. No sustituir el repositorio anterior.

## Inicio rápido

Requisitos: Node.js 22, npm. El repositorio incluye package-lock.json.

```bash
npm ci
npm run dev         # desarrollo
npm test            # motor de test, banco y almacenamiento
npm run build       # TypeScript, Vite y service worker
npx playwright install --with-deps chromium
npm run test:browser
```

## Publicación en GitHub Pages (DEV)

1. Usa el repositorio `halbertderaps/CUSTOS-dev`; conserva tests-PMM como respaldo.
2. Trabaja directamente en la rama `main` (si el repo está vacío, crea primero README en main).
3. En Settings → Pages → Build and deployment selecciona **GitHub Actions**.
4. Descomprime este ZIP y sube **su contenido raíz** a la rama main (incluidas las carpetas ocultas `.github` y el fichero `.gitignore`). En GitHub web puede ser necesario crear manualmente `.github/workflows/pages.yml` si la subida no acepta carpetas ocultas.
5. Comprueba en Actions que el flujo «CUSTOS DEV · pruebas y publicación» termina en verde. La URL prevista es https://halbertderaps.github.io/CUSTOS-dev/; confirma la dirección en Settings → Pages y en el job deploy.
6. Si activaste Pages después del commit, vuelve a ejecutar el workflow desde Actions en main.

No publicar desde una rama estática: GitHub debe compilar Vite. El build usa rutas relativas para funcionar en /nombre-repositorio/. No hay credenciales en el código.

## Estructura

- src/domain — tipos, validación del banco, selección, motor, puntuación, carrera y estadísticas. Sin componentes React.
- src/data — repositorio de banco con caché IndexedDB, persistencia de progreso local versionada, restauración y bloqueo de escrituras entre pestañas.
- src/ui — interfaz React y estilos responsive. main.tsx — entrada y registro PWA.
- public/data/questions.v1.json — 2.336 preguntas de la copia 0.6.2, 24 temas, identificadores originales. Esquema independiente de la UI; revisión y procedencia ampliables. Las preguntas no han sido verificadas legislativamente; se marcan legacy-unverified.
- public/assets — identidad visual anterior reutilizada.
- scripts/build-sw.mjs — precaché generado a partir de todos los archivos publicados, con hash de contenido y ámbito del repositorio. Primera visita necesita conexión; queda disponible offline después de completar la precaché. Las actualizaciones se activan al cerrar todas las ventanas antiguas y volver a abrir.
- tests — pruebas unitarias y de navegador.
- .github/workflows/pages.yml — compila, prueba y despliega solo main del repositorio CUSTOS-dev.

## Funcionalidad inicial

Modo estudio sin penalización, corrección inmediata; examen con penalización seleccionable y temporizador opcional, corrección final. Selección por tema, dificultad, pendientes, no vistas y favoritas. Preguntas sin repetir dentro del test. Navegación táctil horizontal, teclado y botones. Sesión activa recuperable, historial (100 resúmenes; 5 revisiones detalladas), actividad diaria, objetivo editable y carrera. Diseño móvil y escritorio. Doble toque desactivado donde se admite touch-action; pinch-zoom permanece accesible. Icono lleva a Inicio.

## Datos y limitaciones

El progreso anterior no se incluye en el repositorio y no se migra automáticamente. Exportar y restaurar copias JSON desde Ajustes funciona con el nuevo esquema. Progreso local en localStorage, banco en IndexedDB, sin autenticación ni sincronización cloud todavía. No borrar datos del navegador si no hay copia. Las estadísticas y actividad se consolidan cuando se finaliza el test; una sesión abandonada no cuenta. No es una aplicación oficial ni una fuente normativa validada: el contenido importado necesita revisión.

Próximos pasos: separar el repositorio de progreso detrás de una interfaz asíncrona; diseñar identidad de usuario y fusión de eventos idempotentes, Firebase Auth + Firestore con reglas por usuario, emuladores y pruebas de sincronización; después editor y control editorial del banco con referencias y vigencia. Mantener DEV independiente de PRO.
