# alztest_frontend

Web de **alztest**: página de inicio, la prueba de 90 segundos y el panel interno. Hecha con Next.js 16, React 19 y Tailwind CSS 4.

## Levantarla en tu computadora
```bash
bun install
cp .env.example .env.local     # ALZTEST_API_URL apunta a la API (por defecto http://localhost:8988)
bun run dev                    # http://localhost:3000
```
Necesita la API (`alztest_backend`) corriendo.

## Páginas
| Ruta | Qué es |
|---|---|
| `/` | Página de inicio |
| `/prueba` | La prueba: sobre vos → describir la imagen → resultado |
| `/admin` | Panel del equipo (usuario y contraseña del `.env` de la API) |
| `/api/alztest/...` | Puente hacia la API (el navegador nunca habla con la API directamente) |

## Carpetas
```
app/                  páginas y el puente hacia la API
components/brand/     logo oficial (cabeza con cerebro)
components/ui/        botones y secciones: el estilo se define una sola vez
components/site/      encabezado, pie y botón de tema
components/landing/   cada bloque de la página de inicio
components/screening/ cada pantalla de la prueba
lib/                  conexión con la API, textos del semáforo, grabador de audio, WhatsApp
```

## Reglas de marca (resumen de BRAND.md)
- Solo dos colores: azul `#000080` y papel `#F0F4F8`, más sus mezclas. Están en `app/globals.css`.
- Verde, ámbar y rojo **solo** en el resultado.
- Tipografía Plus Jakarta Sans; «alztest» siempre en minúsculas.
- Tono cercano y calmado, con voseo. No usar: paciente, demencia, enfermo, grave. No repetir «Alzheimer» en los títulos.
- No publicar cifras de la encuesta como prueba social (27 de las 30 respuestas fueron generadas).

## Variables de entorno
| Variable | Para qué |
|---|---|
| `ALZTEST_API_URL` | Dirección de la API |
| `WHATSAPP_NUMBER` | Número para pedir el informe (sin «+»). Vacío = el botón no aparece |

Las dos se leen al momento del pedido: se cambian en Dokploy sin volver a compilar.

## Verificar antes de subir
```bash
bun run lint && bun run typecheck && bun run build
```

## Despliegue
Ver `docs/DOKPLOY.md` en el repositorio `alztest_backend`.
