# ClickID — Categorías, actualización 2

En este ZIP hay una actualización parcial del proyecto que ya está publicado. No es un proyecto nuevo.

## Instalación
1. Extraé el ZIP en una carpeta.
2. Abrí https://github.com/huellitasqr/qr-/tree/main/app.
3. Verificá que la ruta de GitHub sea qr-/app, no qr-.
4. Entrá en Add file / Upload files.
5. Abrí la carpeta app EXTRAÍDA y arrastrá todo SU CONTENIDO a GitHub (las carpetas admin, p y los archivos profile-categories.mjs y style.css). No arrastres la carpeta app por encima de la ruta qr-/app.
6. Verificá que figure style.css, profile-categories.mjs, /admin/page.jsx, /p/[id]/page.jsx y /p/[id]/Photo.jsx. Confirmá cambios.
7. Vercel desplegará automáticamente. No reemplaces ni elimines otros archivos, no ejecutes SQL y no cambies variables de entorno.
8. Probá primero el perfil anterior de Wanda, luego creá un equipaje privado de prueba, publicalo con datos ficticios autorizados y verificá la página pública y el QR. Despublicalo al terminar.
9. Opcional: subí también tests/categories.test.mjs a la carpeta tests del repositorio. Se ejecuta junto con las pruebas existentes mediante npm test.

## Cambios
- Vista de categorías con cantidad de perfiles y filtros combinados por nombre, estado y categoría.
- Formularios adaptados a mascotas, equipajes, objetos personales y QR personalizados de perfil.
- Página pública con datos etiquetados y contacto al principio.
- Se siguen usando los campos existentes (species, breed, age, etc.); no se agregan columnas. En equipajes y objetos representan tipo, marca/referencia y antigüedad.
- Los QR, IDs y rutas /p/[id] siguen iguales.
- No cambia el host usado por QR. El dominio clickid.com.ar se configurará cuando Vercel confirme su conexión y HTTPS.
- Salud, adultos mayores y comercios quedan pendientes. Los perfiles publicados siguen siendo accesibles por enlace; no deben contener información médica u otros datos sensibles.

## Verificaciones
12 pruebas unitarias pasan y Next.js compila. La prueba de sesión real, almacenamiento y la inspección visual se hacen tras desplegar en la cuenta del usuario. No se modificó la autenticación, las políticas de Supabase ni la API de fotos.
