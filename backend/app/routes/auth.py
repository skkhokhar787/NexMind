from flask import Blueprint, jsonify, request
from email_validator import validate_email, EmailNotValidError
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    current_user
)

from flask import current_app
from firebase_admin import auth as firebase_auth
from firebase_admin.exceptions import FirebaseError
from google.auth.exceptions import GoogleAuthError
from requests.exceptions import RequestException

from app.extensions import db
from app.models import User


auth_bp = Blueprint("auth", __name__)


def login_response(user):
    identity = str(user.id)
    return jsonify({
        "message": "Login successful",
        "access_token": create_access_token(identity=identity),
        "refresh_token": create_refresh_token(identity=identity),
        "user": user.to_dict(),
    }), 200


@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    # Validate username
    if not isinstance(username, str) or not username.strip():
        return jsonify({"error": "Username is required"}), 400

    username = username.strip()

    if not 3 <= len(username) <= 50:
        return jsonify({
            "error": "Username must be between 3 and 50 characters"
        }), 400

    # Validate email
    if not isinstance(email, str) or not email.strip():
        return jsonify({"error": "Email is required"}), 400

    try:
        email = validate_email(
            email.strip(),
            check_deliverability=False
        ).normalized

    except EmailNotValidError:
        return jsonify({"error": "Invalid email address"}), 400

    except Exception:
        current_app.logger.exception("Email validation failed")

        return jsonify({
            "error": "Internal server error"
        }), 500

    # Validate password
    if not isinstance(password, str) or not password.strip():
        return jsonify({"error": "Password is required"}), 400

    if not 15 <= len(password) <= 128:
        return jsonify({
            "error": "Password must be between 15 and 128 characters"
        }), 400

    try:

        # Check if email already exists
        existing_user = db.session.scalar(
            db.select(User).where(User.email == email)
        )

        if existing_user:
            return jsonify({
                "error": "Email already registered"
            }), 409

        # Create a new user
        user = User(
            username=username,
            email=email
        )

        # Hash the password
        user.set_password(password)

        # Save the user
        db.session.add(user)
        db.session.flush()

        user_data = user.to_dict()

        db.session.commit()

        return jsonify({
            "message": "User registered successfully",
            "user": user_data
        }), 201

    except IntegrityError as error:
        db.session.rollback()

        if error.orig.args[0] == 1062:
            return jsonify({
                "error": "Email already registered"
            }), 409

        return jsonify({"error": "Registration failed"}), 500

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({"error": "Database operation failed"}), 500


@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    email = data.get("email")
    password = data.get("password")

    # Validate email
    if not isinstance(email, str) or not email.strip():
        return jsonify({"error": "Email is required"}), 400

    try:
        email = validate_email(
            email.strip(),
            check_deliverability=False
        ).normalized

    except EmailNotValidError:
        return jsonify({"error": "Invalid email address"}), 400

    # Validate password
    if not isinstance(password, str) or not password.strip():
        return jsonify({"error": "Password is required"}), 400

    if len(password) > 128:
        return jsonify({"error": "Invalid email or password"}), 401

    try:

        # Find the user
        user = db.session.scalar(
            db.select(User).where(User.email == email)
        )

        # Verify credentials
        if not user or not user.check_password(password):
            return jsonify({
                "error": "Invalid email or password"
            }), 401

        return login_response(user)

    except SQLAlchemyError:
        db.session.rollback()

        return jsonify({
            "error": "Database operation failed"
        }), 500

@auth_bp.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():

    access_token = create_access_token(
        identity=str(current_user.id)
    )

    return jsonify({
        "access_token": access_token
    }), 200
        

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():

    return jsonify({
        "user": current_user.to_dict()
    }), 200



@auth_bp.route("/google", methods=["POST"])
def google_login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request body"}), 400

    id_token = data.get("id_token")

    if not isinstance(id_token, str) or not id_token.strip():
        return jsonify({"error": "Firebase ID token is required"}), 400

    firebase_app = current_app.extensions.get("firebase")
    if firebase_app is None:
        return jsonify({"error": "Google sign-in is unavailable. Check server Firebase configuration."}), 503

    try:
        decoded_token = firebase_auth.verify_id_token(
            id_token.strip(),
            app=firebase_app,
            check_revoked=True
        )

    except (
        firebase_auth.InvalidIdTokenError,
        firebase_auth.ExpiredIdTokenError,
        firebase_auth.RevokedIdTokenError,
        firebase_auth.UserDisabledError,
        firebase_auth.UserNotFoundError
    ):
        return jsonify({"error": "Invalid or expired Firebase token"}), 401

    except (FirebaseError, GoogleAuthError, RequestException, ValueError):
        current_app.logger.error("Firebase verification unavailable. Check credentials, permissions and connectivity.")
        return jsonify({"error": "Firebase verification unavailable. Please try again later."}), 503

    if decoded_token.get("firebase", {}).get("sign_in_provider") != "google.com":
        return jsonify({"error": "Google authentication required"}), 403

    if decoded_token.get("email_verified") is not True or not isinstance(decoded_token.get("email"), str):
        return jsonify({"error": "Verified email is required"}), 403

    uid = decoded_token.get("uid")
    if not isinstance(uid, str) or not 1 <= len(uid) <= 128 or uid != uid.strip():
        return jsonify({"error": "Invalid Firebase identity"}), 401

    try:
        email = validate_email(decoded_token["email"], check_deliverability=False).normalized
    except EmailNotValidError:
        return jsonify({"error": "Invalid Google email address"}), 403

    try:
        user = db.session.scalar(db.select(User).where(User.firebase_uid == uid))
        if user is None or user.email != email:
            owner = db.session.scalar(db.select(User).where(User.email == email))
            if owner is not None and owner is not user:
                message = ("This email already has a password account. Sign in with your password."
                           if owner.password_hash else "This email belongs to another Google account.")
                return jsonify({"error": message}), 409

        if user is None:
            name = (decoded_token.get("name") or "").strip() or email.split("@")[0]
            user = User(firebase_uid=uid, username=name[:50])
            db.session.add(user)

        user.email = email
        user.profile_picture = decoded_token.get("picture")
        db.session.flush()
        response = login_response(user)
        db.session.commit()
        return response
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Account conflict. Please sign in again."}), 409
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify({"error": "Unable to save the Google account. Please try again."}), 500
