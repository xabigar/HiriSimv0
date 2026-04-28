import re

from flask import Blueprint, jsonify, request, g

from app.auth.jwt_handler import create_token
from app.auth.password import hash_password, verify_password
from app.db.user_repo import (
    create_user,
    get_user_by_email,
    get_user_by_id,
    get_user_by_username,
    serialize_user_public,
)
from app.middleware.auth import require_auth


auth_bp = Blueprint("auth", __name__)
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@auth_bp.post("/register")
def register():
    payload = request.get_json(force=True)
    username = payload.get("username", "").strip()
    email = payload.get("email", "").strip()
    password = payload.get("password", "")
    if not username or not email or not password:
        return jsonify({"error": "username, email and password are required"}), 400
    if len(username) < 3 or len(username) > 30:
        return jsonify({"error": "username must be 3-30 characters"}), 400
    if not re.fullmatch(r"[A-Za-z0-9_]+", username):
        return jsonify({"error": "username can only contain letters, numbers and _"}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "invalid email format"}), 400
    if len(password) < 8:
        return jsonify({"error": "password must be at least 8 characters"}), 400

    if get_user_by_username(username):
        return jsonify({"error": "username already exists"}), 409
    if get_user_by_email(email):
        return jsonify({"error": "email already exists"}), 409

    user_id = create_user(
        {
            "username": username,
            "email": email,
            "password_hash": hash_password(password),
        }
    )
    return jsonify({"id": user_id, "username": username, "email": email}), 201


@auth_bp.post("/login")
def login():
    payload = request.get_json(force=True)
    username = payload.get("username", "")
    password = payload.get("password", "")

    user = get_user_by_username(username)
    if not user or not verify_password(password, user["password_hash"]):
        return jsonify({"error": "invalid credentials"}), 401

    token = create_token(str(user["_id"]))
    return jsonify({"token": token, "user": serialize_user_public(user)}), 200


@auth_bp.get("/profile")
@require_auth
def profile():
    user = get_user_by_id(g.user_id)
    if not user:
        return jsonify({"error": "user not found"}), 404
    return jsonify(serialize_user_public(user)), 200
