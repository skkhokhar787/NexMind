from flask import jsonify

from app.extensions import db, jwt
from app.models import User


@jwt.user_lookup_loader
def load_user(jwt_header, jwt_data):

    user_id = jwt_data["sub"]

    return db.session.get(User, int(user_id))


@jwt.user_lookup_error_loader
def user_lookup_error(jwt_header, jwt_data):

    return jsonify({
        "error": "Authenticated user no longer exists"
    }), 401