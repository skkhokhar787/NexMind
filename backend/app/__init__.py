from flask import Flask
from config import Config
from app.extensions import db, jwt, init_firebase
from app.routes.main import main_bp, home
from app.routes.ai import ai_bp, models, chat
from app.routes.auth import auth_bp, register, login
from app.routes.conversations import conversation_bp, create_conversation


def create_app():
    app = Flask(__name__)

    app.config.from_object(Config)
    
    db.init_app(app)
    jwt.init_app(app)
    try:
        app.extensions["firebase"] = init_firebase(app)
    except ValueError as error:
        app.logger.error("Google sign-in unavailable: %s", error)
    
    from app import models
    from app import authentication

    app.register_blueprint(main_bp, url_prefix="/api/v1")
    app.register_blueprint(ai_bp, url_prefix="/api/v1")
    app.register_blueprint(auth_bp, url_prefix="/api/v1/auth")
    app.register_blueprint(conversation_bp, url_prefix="/api/v1")
    
    
    
    app.add_url_rule("/", endpoint="root", view_func=home)
    app.add_url_rule("/models", endpoint="models", view_func=models)
    app.add_url_rule("/chat", endpoint="chat", view_func=chat)
    app.add_url_rule("/register", endpoint="register", view_func=register)
    app.add_url_rule("/login", endpoint="login", view_func=login)
    app.add_url_rule("/conversations", endpoint="conversations", view_func="conversations")

    return app
