from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, current_user
from sqlalchemy.exc import SQLAlchemyError
from groq import GroqError


from app.extensions import db
from app.models import Conversation, Message
from app.services.groq_service import generate_response

# ==================================================
#               Streaming Imports
# ==================================================

import json

from contextlib import closing
from flask import Response, stream_with_context

from app.services.groq_service import stream_response





conversation_bp = Blueprint("conversations", __name__)

def get_owned_conversation(conversation_id):

    return db.session.scalar(
        db.select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
    )

@conversation_bp.route("/conversations", methods=["POST"])
@jwt_required()
def create_conversation():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    title = data.get("title", "New Chat")

    if not isinstance(title, str) or not title.strip():
        return jsonify({"error": "Invalid title"}), 400

    title = title.strip()

    if len(title) > 255:
        return jsonify({"error": "Title is too long"}), 400

    conversation = Conversation(
        user_id=current_user.id,
        title=title
    )

    db.session.add(conversation)
    db.session.flush()
    db.session.refresh(conversation)

    conversation_data = conversation.to_dict()

    db.session.commit()

    return jsonify({
        "message": "Conversation created successfully",
        "conversation": conversation_data
    }), 201


@conversation_bp.route("/conversations", methods=["GET"])
@jwt_required()
def get_conversations():

    conversations = db.session.scalars(
        db.select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .order_by(
            Conversation.updated_at.desc(),
            Conversation.id.desc()
        )
    ).all()

    return jsonify({
        "conversations": [
            conversation.to_dict()
            for conversation in conversations
        ]
    }), 200


@conversation_bp.route(
    "/conversations/<int:conversation_id>",
    methods=["GET"]
)
@jwt_required()
def get_conversation(conversation_id):

    conversation = get_owned_conversation(conversation_id)

    if not conversation:
        return jsonify({
            "error": "Conversation not found"
        }), 404

    return jsonify({
        "conversation": conversation.to_dict()
    }), 200


@conversation_bp.route(
    "/conversations/<int:conversation_id>",
    methods=["PATCH"]
)
@jwt_required()
def update_conversation(conversation_id):

    conversation = get_owned_conversation(conversation_id)

    if not conversation:
        return jsonify({
            "error": "Conversation not found"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    title = data.get("title")

    if not isinstance(title, str) or not title.strip():
        return jsonify({"error": "Title is required"}), 400

    title = title.strip()

    if len(title) > 255:
        return jsonify({"error": "Title is too long"}), 400

    conversation.title = title

    db.session.flush()
    db.session.refresh(conversation)

    conversation_data = conversation.to_dict()

    db.session.commit()

    return jsonify({
        "message": "Conversation updated successfully",
        "conversation": conversation_data
    }), 200


@conversation_bp.route(
    "/conversations/<int:conversation_id>",
    methods=["DELETE"]
)
@jwt_required()
def delete_conversation(conversation_id):

    conversation = get_owned_conversation(conversation_id)

    if not conversation:
        return jsonify({
            "error": "Conversation not found"
        }), 404

    db.session.delete(conversation)
    db.session.commit()

    return jsonify({
        "message": "Conversation deleted successfully"
    }), 200


@conversation_bp.errorhandler(SQLAlchemyError)
def handle_database_error(error):

    db.session.rollback()

    return jsonify({
        "error": "Database operation failed"
    }), 500


@conversation_bp.route(
    "/conversations/<int:conversation_id>/messages",
    methods=["GET"]
)
@jwt_required()
def get_messages(conversation_id):

    conversation = get_owned_conversation(conversation_id)

    if not conversation:
        return jsonify({
            "error": "Conversation not found"
        }), 404

    messages = db.session.scalars(
        db.select(Message)
        .where(Message.conversation_id == conversation.id)
        .order_by(Message.created_at.asc(), Message.id.asc())
    ).all()

    return jsonify({
        "messages": [
            message.to_dict()
            for message in messages
        ]
    }), 200


def build_context(history, user_message):

    messages = [
        {
            "role": "system",
            "content": """
                        You are NexMind, an intelligent and helpful AI assistant.

                        Format your responses using Markdown when appropriate:
                        - Use headings to organize information.
                        - Use bold text to highlight important concepts.
                        - Use bullet points and numbered lists.
                        - Use fenced code blocks with language identifiers.
                        - Use tables when comparing information.
                        - Keep responses clear, readable, and well structured.
                        - Avoid unnecessary formatting for simple questions.
                        """
        }
    ]

    for message in history:
        messages.append({
            "role": message.role,
            "content": message.content
        })

    messages.append({
        "role": "user",
        "content": user_message
    })

    return messages


@conversation_bp.route(
    "/conversations/<int:conversation_id>/messages",
    methods=["POST"]
)
@jwt_required()
def send_message(conversation_id):

    # Verify conversation ownership
    conversation = get_owned_conversation(conversation_id)

    if not conversation:
        return jsonify({
            "error": "Conversation not found"
        }), 404

    # Receive JSON data
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    model = data.get("model")
    message = data.get("message")

    # Validate model
    if not isinstance(model, str) or not model.strip():
        return jsonify({"error": "Model is required"}), 400

    model = model.strip()

    if len(model) > 255:
        return jsonify({"error": "Invalid model"}), 400

    # Validate message
    if not isinstance(message, str) or not message.strip():
        return jsonify({"error": "Message is required"}), 400

    if len(message) > 12000:
        return jsonify({"error": "Message is too long"}), 400

    # Retrieve recent conversation history
    history = db.session.scalars(
        db.select(Message)
        .where(
            Message.conversation_id == conversation.id,
            Message.role.in_(["user", "assistant"])
        )
        .order_by(Message.id.desc())
        .limit(20)
    ).all()

    history.reverse()

    # Prepare context for Groq
    messages = build_context(history, message)

    try:

        # Generate AI response
        response = generate_response(model, messages)

        choices = response.get("choices") or []

        if not choices:
            return jsonify({
                "error": "AI returned no response"
            }), 502

        ai_content = choices[0]["message"].get("content")

        if not isinstance(ai_content, str) or not ai_content.strip():
            return jsonify({
                "error": "AI returned an empty response"
            }), 502

        usage = response.get("usage") or {}

        # Create user message
        user_message = Message(
            conversation_id=conversation.id,
            role="user",
            content=message
        )

        db.session.add(user_message)
        db.session.flush()

        # Create assistant message
        assistant_message = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=ai_content,
            model=response.get("model", model),
            prompt_tokens=usage.get("prompt_tokens"),
            completion_tokens=usage.get("completion_tokens")
        )

        db.session.add(assistant_message)

        # Automatically generate first conversation title
        if conversation.title == "New Chat" and not history:
            conversation.title = " ".join(message.split())[:50]

        # Update conversation timestamp
        conversation.updated_at = db.func.now()

        db.session.flush()

        db.session.refresh(user_message)
        db.session.refresh(assistant_message)
        db.session.refresh(conversation)

        result = {
            "conversation": conversation.to_dict(),
            "user_message": user_message.to_dict(),
            "assistant_message": assistant_message.to_dict()
        }

        # Commit both messages together
        db.session.commit()

        return jsonify(result), 201

    except GroqError:

        db.session.rollback()

        return jsonify({
            "error": "Unable to generate AI response"
        }), 502

    except SQLAlchemyError:

        db.session.rollback()

        return jsonify({
            "error": "Database operation failed"
        }), 500



# ========================================================
#                Streaming helper Fn & Route
# ========================================================

def sse(event, data):

    return (
        f"event: {event}\n"
        f"data: {json.dumps(data)}\n\n"
    )


@conversation_bp.route(
    "/conversations/<int:conversation_id>/messages/stream",
    methods=["POST"]
)
@jwt_required()
def stream_message(conversation_id):

    conversation = get_owned_conversation(conversation_id)

    if not conversation:
        return jsonify({
            "error": "Conversation not found"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON body"}), 400

    model = data.get("model")
    message = data.get("message")

    if not isinstance(model, str) or not model.strip():
        return jsonify({"error": "Model is required"}), 400

    model = model.strip()

    if len(model) > 255:
        return jsonify({"error": "Invalid model"}), 400

    if not isinstance(message, str) or not message.strip():
        return jsonify({"error": "Message is required"}), 400

    if len(message) > 12000:
        return jsonify({"error": "Message is too long"}), 400

    # Retrieve previous messages
    history = db.session.scalars(
        db.select(Message)
        .where(
            Message.conversation_id == conversation.id,
            Message.role.in_(["user", "assistant"])
        )
        .order_by(Message.id.desc())
        .limit(20)
    ).all()

    history.reverse()

    messages = build_context(history, message)

    user_id = current_user.id
    is_first_message = not history

    # Release the database transaction before calling Groq
    db.session.rollback()

    def generate():

        parts = []
        usage = None
        resolved_model = model
        finish_reason = None

        try:

            # Start streaming from Groq
            with closing(
                stream_response(model, messages)
            ) as stream:

                for chunk in stream:

                    resolved_model = chunk.model

                    # Retrieve token usage when available
                    chunk_usage = getattr(chunk, "usage", None)

                    if chunk_usage is None:
                        x_groq = getattr(chunk, "x_groq", None)
                        chunk_usage = getattr(x_groq, "usage", None)

                    if chunk_usage is not None:
                        usage = chunk_usage

                    if not chunk.choices:
                        continue

                    choice = chunk.choices[0]

                    if choice.finish_reason:
                        finish_reason = choice.finish_reason

                    content = choice.delta.content

                    if content:

                        parts.append(content)

                        yield sse("chunk", {
                            "content": content
                        })

            full_response = "".join(parts)

            if (
                not full_response.strip()
                or finish_reason not in ("stop", "length")
            ):
                yield sse("error", {
                    "message": "AI response was incomplete"
                })
                return

            # Check ownership again before saving
            conversation = db.session.scalar(
                db.select(Conversation).where(
                    Conversation.id == conversation_id,
                    Conversation.user_id == user_id
                )
            )

            if not conversation:
                db.session.rollback()

                yield sse("error", {
                    "message": "Conversation no longer exists"
                })
                return

            # Store user message
            user_message = Message(
                conversation_id=conversation_id,
                role="user",
                content=message
            )

            db.session.add(user_message)
            db.session.flush()

            # Store complete assistant message
            assistant_message = Message(
                conversation_id=conversation_id,
                role="assistant",
                content=full_response,
                model=resolved_model,
                prompt_tokens=getattr(usage, "prompt_tokens", None),
                completion_tokens=getattr(
                    usage, "completion_tokens", None
                )
            )

            db.session.add(assistant_message)

            # Generate conversation title
            if conversation.title == "New Chat" and is_first_message:
                conversation.title = " ".join(message.split())[:50]

            conversation.updated_at = db.func.now()

            db.session.flush()

            db.session.refresh(user_message)
            db.session.refresh(assistant_message)
            db.session.refresh(conversation)

            result = {
                "conversation": conversation.to_dict(),
                "user_message": user_message.to_dict(),
                "assistant_message": assistant_message.to_dict(),
                "finish_reason": finish_reason
            }

            db.session.commit()

            yield sse("done", result)

        except GeneratorExit:

            db.session.rollback()
            raise

        except GroqError:

            db.session.rollback()

            yield sse("error", {
                "message": "Unable to generate AI response"
            })

        except SQLAlchemyError:

            db.session.rollback()

            yield sse("error", {
                "message": "Database operation failed"
            })

    return Response(
        stream_with_context(generate()),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-store",
            "X-Accel-Buffering": "no"
        }
    )