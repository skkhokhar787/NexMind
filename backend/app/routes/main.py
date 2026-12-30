from flask import Blueprint, jsonify
from app.extensions import db

main_bp = Blueprint("main", __name__)


@main_bp.route("/", methods=["GET"])
def home():
    return jsonify({
        "name": "NexMind",
        "message": "Welcome to NexMind API",
        "version": "1.0.0",
        "status": "running"
    }), 200

@main_bp.route("/db-test", methods=["GET"])
def db_test():

    try:
        db.session.execute(db.text("SELECT 1"))

        return jsonify({
            "status": "success",
            "message": "MySQL connected successfully"
        }), 200

    except Exception:
        return jsonify({
            "status": "error",
            "message": "Database connection failed"
        }), 500