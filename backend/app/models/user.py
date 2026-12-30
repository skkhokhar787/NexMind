from app.extensions import db
from sqlalchemy.dialects.mysql import VARCHAR
from werkzeug.security import generate_password_hash, check_password_hash



class User(db.Model):

    __tablename__ = "users"

    id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    username = db.Column(db.String(50), nullable=False)

    email = db.Column(
        db.String(255),
        nullable=False,
        unique=True
    )

    password_hash = db.Column(db.String(255), nullable=True)
    firebase_uid = db.Column(
        db.String(128).with_variant(VARCHAR(128, charset="utf8mb4", collation="utf8mb4_bin"), "mysql"),
        unique=True,
    )
    profile_picture = db.Column(db.Text)

    created_at = db.Column(
        db.DateTime,
        nullable=False,
        server_default=db.text("CURRENT_TIMESTAMP")
    )

    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=db.func.now(),
        onupdate=db.func.now()
    )

    conversations = db.relationship(
        "Conversation",
        back_populates="user"
    )
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return bool(self.password_hash) and check_password_hash(self.password_hash, password)

    def to_dict(self):
        data = {
            "id": self.id,
            "username": self.username,
            "email": self.email
        }
        if self.firebase_uid:
            data.update(provider="google", profile_picture=self.profile_picture)
        return data
