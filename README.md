# Yoko · C. Mejía

Asistente personal de IA para los flujos contables y administrativos de C. Mejía. Construido con [Next.js 16](https://nextjs.org) (frontend) + [assistant-ui](https://www.assistant-ui.com/) (chat primitives), **Python serverless** (backend) + [Airtable](https://airtable.com) (login por DNI) + [Make.com](https://make.com) (orquestación de escenarios). Listo para integrar el [SDK de Anthropic](https://docs.anthropic.com/en/api) directamente en `api/chat.py`.

## Empezar

1. Copia `.env.example` a `.env.local` y rellena los valores.
2. Instala dependencias y arranca:

```bash
npm install
npm run dev          # solo frontend (Next.js en :3000)
# o
npm run dev:full     # frontend + funciones Python (requiere Vercel CLI)
```

3. Abre http://localhost:3000

> **Nota:** `npm run dev` arranca solo Next.js, así que las rutas `/api/*` (Python) no funcionan localmente. Para probar todo de extremo a extremo en local, instala el Vercel CLI (`npm i -g vercel`) y usa `npm run dev:full`.

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `AIRTABLE_TOKEN` | Personal Access Token de Airtable. |
| `AIRTABLE_BASE_ID` | ID de la base que contiene la tabla de Empleados. |
| `AIRTABLE_TABLE` | Nombre de la tabla (por defecto `Empleados`). |
| `MAKE_WEBHOOK_AI` | Webhook de Make que procesa los mensajes del chat. |
| `MAKE_WEBHOOK_UPLOAD` | Webhook de Make que recibe los archivos adjuntos. |
| `CHANNEL` | Identificador inyectado en el payload (ej. `app_cmejia`). |
| `ANTHROPIC_API_KEY` | (Futuro) clave para llamar a agentes con el SDK de Anthropic. |

## Estructura

```
api/                  # Python serverless (Vercel)
  login.py            # POST {dni} -> consulta Airtable
  chat.py             # POST {message,...} -> proxy MAKE_WEBHOOK_AI (futuro: Anthropic)
  upload.py           # POST multipart -> proxy MAKE_WEBHOOK_UPLOAD
app/
  layout.tsx
  page.tsx            # renderiza <YokoApp />
  globals.css         # paleta MD3 rosewood
components/
  yoko/
    yoko-app.tsx      # contenedor: login + chat + sidebar
    yoko-runtime.tsx  # useExternalStoreRuntime -> /api/chat
    yoko-thread.tsx   # UI del chat (assistant-ui primitives)
    login-screen.tsx  # pantalla de DNI
    modules-sidebar.tsx
  assistant-ui/       # markdown-text, tooltip-icon-button (compartidos)
  ui/                 # button, tooltip (shadcn)
public/
  logo.png            # logo Yoko
pyproject.toml        # dependencias Python (vacío por ahora; agrega `anthropic` cuando lo uses)
vercel.json           # configura runtime python3.12 para api/*.py
```

## Integrar Anthropic en el futuro

1. En `pyproject.toml`, cambia `dependencies = []` por `dependencies = ["anthropic>=0.40.0"]`.
2. Agrega `ANTHROPIC_API_KEY` a `.env.local` y al dashboard de Vercel.
3. Edita `api/chat.py` para llamar al SDK en lugar (o además) del webhook de Make:

```python
import anthropic
client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[{"role": "user", "content": body.get("message", "")}],
)
return self._json(200, {"response": message.content[0].text})
```

## Despliegue

Diseñado para Vercel. Configura las mismas variables de entorno en el dashboard del proyecto. Vercel detecta `api/*.py` automáticamente y los despliega como funciones Python independientes; Next.js maneja el resto.
