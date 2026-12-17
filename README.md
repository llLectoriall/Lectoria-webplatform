# Lectoria-webplatform

Panel web para madres, padres y cuidadores de Lectoria. Con la misma cuenta de la app pueden:

- Ver el progreso de cada hijo: racha, puntos, gemas, minutos de los últimos 7 días, libros y comprensión en trivias.
- Ajustar el perfil, los minutos de lectura al día y el horario de descanso.
- Crear misiones con premios, aprobar pedidos de más tiempo y marcar premios entregados.
- Elegir un plan y pagarlo cada mes con Mercado Pago, o cancelarlo.
- Cambiar su nombre y el PIN de la zona de padres de la app.

Stack: Vite + React + TypeScript, React Router y Supabase (el backend está en Lectoria-backend).

## Variables de entorno

| Variable | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://njsmdptdarkbylsouovs.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | La clave `sb_publishable_...` de Supabase (**Project Settings → API Keys**) |

Para desarrollo local, copia `.env.example` como `.env.local` y completa la clave.

## Publicar en Vercel (sin terminal)

1. En [vercel.com/new](https://vercel.com/new), importa el repositorio **Lectoria-webplatform**. Vercel detecta Vite solo.
2. En **Environment Variables**, agrega las dos variables de la tabla.
3. Pulsa **Deploy**. `vercel.json` hace que todas las rutas (por ejemplo `/misiones`) abran la app.
4. En Supabase, **Authentication → URL Configuration → Redirect URLs**, agrega `https://<tu-dominio>/nueva-contrasena` para que funcione "Olvidé mi contraseña".

## Pagos

La página **Plan** llama a la Edge Function `suscripcion` del backend, que crea la suscripción en Mercado Pago y devuelve el enlace de pago. Al volver, Mercado Pago avisa a `mercadopago-webhook` y el plan se actualiza solo. Los pasos para activar los pagos están en el README de Lectoria-backend.

## Comandos

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm run typecheck
npm test
npm run build
```
