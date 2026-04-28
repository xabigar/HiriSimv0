from functools import wraps

from flask import jsonify, request, g

from app.auth.jwt_handler import verify_token


def require_auth(handler):
    @wraps(handler)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Missing bearer token"}), 401

        token = auth_header.replace("Bearer ", "", 1).strip()
        try:
            payload = verify_token(token)
        except Exception:
            return jsonify({"error": "Invalid token"}), 401

        g.user_id = payload.get("sub")
        return handler(*args, **kwargs)

    return wrapper
