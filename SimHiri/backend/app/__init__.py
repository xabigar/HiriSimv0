from flask import Flask, jsonify

from app.db.database import ensure_indexes
from app.middleware.cors import configure_cors
from app.routes.auth import auth_bp
from app.routes.games import games_bp
from app.routes.city_actions import city_actions_bp
from app.routes.budget import budget_bp
from app.routes.combat import combat_bp
from app.routes.turn import turn_bp
from app.routes.queries import queries_bp
from app.routes.cheat import cheat_bp
from app.routes.disaster import disaster_bp


def create_app() -> Flask:
    app = Flask(__name__)
    configure_cors(app)
    ensure_indexes()

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"}), 200

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(games_bp, url_prefix="/api")
    app.register_blueprint(city_actions_bp, url_prefix="/api")
    app.register_blueprint(budget_bp, url_prefix="/api")
    app.register_blueprint(combat_bp, url_prefix="/api")
    app.register_blueprint(turn_bp, url_prefix="/api")
    app.register_blueprint(queries_bp, url_prefix="/api")
    app.register_blueprint(cheat_bp, url_prefix="/api")
    app.register_blueprint(disaster_bp, url_prefix="/api")

    return app
