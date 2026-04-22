"""
api/chat.py
Vercel Python serverless function: proxy seguro hacia el webhook de Make (IA).
El CHANNEL y la URL de Make nunca se exponen al browser.

A futuro (cuando integres Anthropic):
    import anthropic
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
    message = client.messages.create(...)
"""

from http.server import BaseHTTPRequestHandler
import json
import os
import urllib.request
import urllib.error


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length))

            webhook_url = os.environ.get("MAKE_WEBHOOK_AI")
            channel = os.environ.get("CHANNEL", "app_cmejia")

            if not webhook_url:
                return self._json(500, {"error": "Configuración del servidor incompleta."})

            # El canal se inyecta aquí, nunca viene del cliente
            payload = {
                "canal": channel,
                "message": body.get("message", ""),
                "has_attachment": bool(body.get("has_attachment", False)),
                "session_id": body.get("session_id", ""),
            }
            if body.get("batchId"):
                payload["batchId"] = body["batchId"]
            if body.get("dni"):
                payload["dni"] = body["dni"]
            if body.get("nombre"):
                payload["nombre"] = body["nombre"]

            data = json.dumps(payload).encode("utf-8")
            req = urllib.request.Request(
                webhook_url,
                data=data,
                headers={"Content-Type": "application/json"},
                method="POST",
            )

            with urllib.request.urlopen(req, timeout=55) as res:
                content_type = res.headers.get("Content-Type", "")
                raw = res.read().decode("utf-8")

            if "application/json" in content_type:
                try:
                    parsed = json.loads(raw)
                    text = (
                        parsed.get("response")
                        or parsed.get("text")
                        or parsed.get("message")
                        or parsed.get("respuesta")
                        or json.dumps(parsed, ensure_ascii=False)
                    )
                except json.JSONDecodeError:
                    text = raw
            else:
                text = raw

            if text.strip() == "Accepted":
                text = (
                    'He recibido tu mensaje (Make respondió "Accepted"). '
                    'Recuerda configurar el módulo "Webhook Response" en tu escenario.'
                )

            return self._json(200, {"response": text})

        except urllib.error.HTTPError as e:
            print(f"[chat] Error Make HTTP {e.code}")
            return self._json(502, {"error": f"Error del servicio IA: HTTP {e.code}."})

        except json.JSONDecodeError:
            return self._json(400, {"error": "JSON inválido en el cuerpo de la solicitud."})

        except Exception as e:
            print(f"[chat] Error inesperado: {e}")
            return self._json(500, {"error": "Error interno del servidor."})

    # ──────────────────────────────────────────
    # Helpers
    # ──────────────────────────────────────────

    def _json(self, status: int, data: dict):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass
