import json
from pathlib import Path
from threading import Lock

import firebase_admin
from firebase_admin import credentials
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from google.auth.exceptions import GoogleAuthError

db = SQLAlchemy()
jwt = JWTManager()

_firebase_lock = Lock()


def init_firebase(app):
    project_id = app.config.get("FIREBASE_PROJECT_ID")
    filename = app.config.get("GOOGLE_APPLICATION_CREDENTIALS")
    if not project_id:
        raise ValueError("FIREBASE_PROJECT_ID is required.")
    if not filename:
        raise ValueError("GOOGLE_APPLICATION_CREDENTIALS must point to a service account JSON file.")

    path = Path(app.root_path).parent / filename
    try:
        with path.open(encoding="utf-8-sig") as file:
            account = json.load(file)
    except FileNotFoundError:
        raise ValueError("GOOGLE_APPLICATION_CREDENTIALS points to a missing file.") from None
    except OSError:
        raise ValueError("Cannot read the Firebase service account file. Check file permissions.") from None
    except ValueError:
        raise ValueError("The Firebase service account file must contain valid JSON.") from None

    if not isinstance(account, dict) or account.get("type") != "service_account":
        raise ValueError("Firebase requires a service account JSON file.")
    if account.get("project_id") != project_id:
        raise ValueError("Service account project_id does not match FIREBASE_PROJECT_ID.")

    with _firebase_lock:
        try:
            existing = firebase_admin.get_app()
        except ValueError:
            existing = None
        if existing is not None:
            if existing.project_id != project_id:
                raise ValueError("Firebase is already initialized for another project.")
            return existing

        try:
            certificate = credentials.Certificate(account)
            return firebase_admin.initialize_app(certificate, {"projectId": project_id})
        except (ValueError, TypeError, KeyError, AttributeError, GoogleAuthError):
            raise ValueError("Invalid Firebase service account credentials. Check the JSON key.") from None
