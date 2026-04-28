from flask_cors import CORS

from app.config import Config


def configure_cors(app):
    origins = [Config.FRONTEND_ORIGIN]
    # Also allow common dev origins
    for port in ("3000", "5173"):
        o = f"http://localhost:{port}"
        if o not in origins:
            origins.append(o)
    CORS(
        app,
        resources={r"/api/*": {"origins": origins}},
        supports_credentials=True,
    )
