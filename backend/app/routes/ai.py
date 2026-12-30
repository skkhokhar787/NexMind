from flask import Blueprint, jsonify, request
from groq import GroqError
from flask_jwt_extended import jwt_required

from app.services.groq_service import get_models, generate_response


ai_bp = Blueprint("ai", __name__)


@ai_bp.route("/models", methods=["GET"])
@jwt_required()
def models():
    try:
        data = get_models()

        return jsonify(data), 200

    except GroqError:
        return jsonify({
            "error": "Unable to fetch AI models"
        }), 502


@ai_bp.route("/chat", methods=["POST"])
@jwt_required()
def chat():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    model = data.get("model")
    message = data.get("message")

    if not isinstance(model, str) or not model.strip():
        return jsonify({"error": "Model is required"}), 400

    if not isinstance(message, str) or not message.strip():
        return jsonify({"error": "Message is required"}), 400

    messages = [
        {
            "role": "system",
            "content": "You are NexMind, a helpful AI assistant."
        },
        {
            "role": "user",
            "content": message
        }
    ]

    try:
        response = generate_response(model, messages)

        return jsonify({
            "model": response["model"],
            "message": response["choices"][0]["message"]["content"],
            "usage": response.get("usage")
        }), 200

    except GroqError:
        return jsonify({
            "error": "Unable to generate AI response"
        }), 502