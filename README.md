# HuellaQR
Versión independiente en Next.js + Supabase. Panel en español, responsive, registros de mascotas y otros objetos, fotos privadas, enlaces públicos, QR vectorial y PNG de al menos 1024 px, contacto por WhatsApp y teléfono.

## 1. Antes de publicar: Supabase
Usá el proyecto **huellitas qr** que ya creaste. No crees otro. Se espera la tabla `public.qr_profiles` (id UUID, owner_id UUID, category, name, species, breed, age, description, photo_url, contact_name, phone, whatsapp, city, lost, is_public, created_at), bucket privado `profile-photos` y tu usuario de Authentication.

1. Abrí SQL Editor, copiá todo el archivo `supabase/01-configuracion.sql`, pegalo y ejecutalo. No borra registros ni fotos. Actualiza las políticas conocidas y crea la función que autoriza el servidor a mostrar fotos de perfiles publicados. Revisá el resultado: si hay políticas adicionales en la tabla o políticas de Storage que abren este bucket a terceros, revisalas antes del despliegue. No elimines otras políticas sin verificar para qué sirven.
2. Ejecutá `supabase/02-pruebas.sql` en una consulta nueva. Las pruebas crean dos registros ficticios dentro de una transacción y hacen rollback. Debe decir "Pruebas SQL completadas". Si falla, no publiques aún; ante cualquier error, ejecutá ROLLBACK en el editor si la transacción sigue abierta.
3. En Authentication, deshabilitá el registro abierto de usuarios (Allow new users to sign up) y accesos anónimos. Conservá tu usuario existente. El panel no incluye alta pública ni administración global de cuentas; cada usuario autorizado administra sus propios perfiles. El dueño registrante en la base es tu usuario de Supabase, mientras que el nombre/teléfono del contacto pueden ser los de tu cliente.
4. En Settings → API Keys (o Connect), buscá la URL del proyecto, la clave publishable y una clave secret (si solo tenés claves antiguas, podés usar anon y service_role respectivamente). No compartas claves secretas ni contraseñas. No las pegues en el repositorio ni en el chat.

## 2. GitHub (sin usar comandos)
1. Descargá y descomprimí el ZIP en Windows (clic derecho, Extraer todo).
2. Abrí https://github.com/huellitasqr/qr- e iniciá sesión.
3. Si está vacío, elegí **uploading an existing file**. Si ya hay archivos, **Add file → Upload files**.
4. Abrí la carpeta descomprimida y subí su CONTENIDO (app, lib, supabase, tests, package.json, package-lock.json, next.config.mjs, README.md, .gitignore y .env.example). El archivo package.json debe aparecer en la raíz del repositorio, no dentro de otra carpeta. Los directorios deben conservar su estructura. .env.example solo contiene marcadores, no secretos.
5. Elegí Commit changes. No subas node_modules, .next ni archivos .env reales.

## 3. Vercel
1. Entrá en Vercel, Add New → Project e importá huellitasqr/qr-.
2. Framework preset: Next.js; Root Directory: ./; Node.js 22 o superior disponible. Dejá los comandos por defecto.
3. Antes de Deploy, cargá las variables de entorno en el panel de Vercel:

| Nombre | Valor |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | URL https://...supabase.co de tu proyecto |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | publishable (o anon) |
| SUPABASE_SECRET_KEY | secret (o service_role), marcada como sensible si el panel lo permite |
| NEXT_PUBLIC_SITE_URL | URL definitiva de tu sitio; podés omitirla en la primera prueba |

La clave secreta nunca lleva NEXT_PUBLIC_. El servidor la usa únicamente para recuperar fotos después de verificar que el perfil es público y que la foto está en la carpeta de su propietario.

4. Deploy. Cuando tengas una URL de producción, configurala como NEXT_PUBLIC_SITE_URL para que todos los QR apunten a la misma dirección, y volvé a desplegar. En pruebas sin esta variable, el QR usa el origen actual (evitá generar QR definitivos desde previews).
5. Abrí la URL de producción y agregá /admin. Iniciá sesión con el usuario que creaste en Supabase. En Auth → URL Configuration podés indicar la URL de producción como Site URL. No uses rutas públicas de ChatGPT.

**Uso comercial:** Vercel Hobby está limitado a uso personal/no comercial (https://vercel.com/legal/terms). Es apropiado para esta prueba, pero para vender verificá el plan comercial aplicable o elegí un alojamiento compatible con Next.js que autorice uso comercial. No se contrata nada automáticamente. Supabase también tiene cuotas y condiciones: revisalas antes de vender. Los archivos y registros dependen de que tus cuentas y servicios sigan activos.

## 4. Prueba manual antes de imprimir QR
- Abrí /admin en el navegador e ingresá con tu cuenta.
- Creá una mascota ficticia, cargá una imagen JPG/PNG/WEBP menor a 5 MB y guardá como privado.
- Abrí el QR en una ventana incógnita. El perfil no debe mostrarse, ni la foto en /api/photo/ID.
- Editá el perfil, autorizá la publicación y guardá. En incógnito, deben mostrarse sus datos y foto sin iniciar sesión.
- Probá WhatsApp con número internacional (Argentina: 549 y código de área+número sin 0 ni 15, según corresponda) y llamada. No uses datos de clientes reales para la prueba.
- Descargá PNG y SVG. Escaneá el PNG desde otro teléfono; verificá la URL. Probá el QR físicamente al tamaño final de la medallita, con buen contraste y margen blanco.
- Editá nombre, foto y teléfono. El mismo QR debe seguir funcionando. Despublicá: la URL y la foto deben quedar inaccesibles para una nueva consulta. Una imagen ya descargada por terceros no se puede retirar de sus dispositivos.
- Con otra cuenta de prueba creada manualmente en Supabase, verificá que no puede ver ni editar registros de la primera cuenta; después retirala si no la necesitás.
- Eliminá el registro ficticio: el QR dejará de funcionar. No reutilices un identificador.
- Cerrá sesión y revisá que el panel no muestra datos privados; probá una contraseña incorrecta.
- Revisá que las fotos no se puedan listar ni descargar directamente desde Storage sin autenticación.

## 5. Dominio y copias de seguridad
Antes de fabricar medallitas comerciales, obtené un dominio que controles y establecé NEXT_PUBLIC_SITE_URL con él. El QR contiene la URL completa /p/UUID. No cambia al editar el perfil. Si cambiás de dominio, los QR anteriores necesitan que se mantenga el dominio y ruta originales o una redirección compatible. Guardá copias de la base y de Storage por separado; probá restauración. Obtené permiso de cada cliente para publicar sus contactos y fotografías; los perfiles publicados son accesibles a cualquiera con su enlace y pueden ser compartidos.

## Desarrollo local (opcional)
Node.js 22+ y npm. Copiá .env.example a .env.local y completá los valores localmente. Ejecutá `npm ci`, `npm test`, `npm run dev` y abrí http://localhost:3000. `npm run build` verifica compilación y `npm start` sirve la versión compilada.

Arquitectura: RLS para panel y Storage, RPC pública específica por UUID (sin listado), ruta de fotos del servidor sin caché y sin claves privadas en el cliente. No hay alta libre de clientes, pagos ni sincronización con el antiguo Site de ChatGPT. Esta es una reconstrucción original con estética verde y blanca, no una exportación del sitio anterior.
