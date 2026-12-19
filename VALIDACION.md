# Validación 0.1.0 DEV

- TypeScript y compilación de producción: OK.
- Vitest: 13/13 pruebas superadas.
- Playwright (Chromium headless): 2/2 recorridos superados, con comprobación móvil 390 px, objetivo editable, corrección inmediata, ausencia de corrección anticipada en examen, navegación, persistencia al recargar y funcionamiento offline tras precaché.
- Simulación de publicación en subruta /custos-dev/: banco, cabecera, tipografía y recursos sin errores HTTP ni errores JavaScript; ancho móvil de 390 px sin desbordamiento horizontal.
- Inspección visual de capturas a 1280 y 390 px.
- Pendiente: prueba física Safari/iOS, despliegue en el repositorio nuevo, revisión normativa del contenido y sincronización Firebase.

No se ha modificado ni publicado el repositorio anterior.

Adaptación del paquete al repositorio CUSTOS-dev: publicación desde main y rutas relativas. Se ha comprobado el contenido del ZIP y que el código de aplicación, el banco, los recursos y las pruebas permanecen idénticos a la versión validada. Falta ejecutar el workflow en GitHub.
