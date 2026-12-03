# Panel local de solicitudes

El panel muestra mensajes entrantes de WhatsApp Business y permite marcarlos como atendidos. Cada mensaje recibido se guarda como una solicitud; no clasifica automáticamente si es un presupuesto. Las respuestas se envían desde WhatsApp, no desde el panel.

## Ejecutar en desarrollo

Necesitas Node.js 22. Abre dos terminales en esta carpeta:

1. En la primera, ejecuta `npm run server` para iniciar el backend y la base de datos SQLite local.
2. En la segunda, ejecuta `npm run dev` para iniciar React.
3. Abre la dirección que muestra Vite y añade `/panel` (normalmente `http://localhost:5173/panel`).

La base de datos se crea en `data/solicitudes.sqlite`. El backend usa `node:sqlite`, una función experimental en Node 22; el aviso en la terminal es normal. El panel no tiene contraseña y está pensado únicamente para desarrollo local. No publiques el frontend ni la API tal como están.

## Conectar WhatsApp Business

Los enlaces `wa.me` por sí solos no entregan mensajes al panel. Necesitas configurar la plataforma oficial de WhatsApp Business de Meta y un número compatible. La disponibilidad y el uso de un número existente dependen de la configuración de tu cuenta de Meta.

1. Configura una aplicación de Meta con WhatsApp Business y su número de teléfono, siguiendo la documentación de Meta para Cloud API.
2. Copia `.env.example` a un archivo llamado `.env`. Elige una frase secreta para `WHATSAPP_VERIFY_TOKEN` y pon el App Secret real de tu aplicación de Meta en `META_APP_SECRET`. No compartas este archivo ni lo subas a Git.
3. Reinicia `npm run server`. Meta necesita una URL HTTPS pública para verificar y enviar eventos a `/webhook`. Para pruebas, configura un túnel o proxy que exponga **solo** las rutas GET y POST `/webhook` al backend local. No expongas `/api`: el panel y la API no tienen autenticación.
4. En la configuración de webhooks de Meta, indica la URL HTTPS terminada en `/webhook`, usa el mismo token de verificación y suscríbete al campo `messages` de WhatsApp Business. Completa cualquier suscripción de la aplicación a la cuenta que exija Meta.
5. Envía un mensaje al número configurado desde otro teléfono y revisa `/panel`. Los mensajes duplicados se ignoran por su identificador de WhatsApp. La llegada de mensajes solo funciona mientras el backend y el túnel estén activos.

Antes de usarlo con clientes reales hace falta proteger el panel, desplegar el backend y la base de datos de forma segura, y revisar la gestión de datos personales. La base local no es una copia de seguridad.
