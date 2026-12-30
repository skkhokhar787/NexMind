from app.extensions import db
from sqlalchemy.dialects.mysql import LONGTEXT, INTEGER


class Message(db.Model):

    __tablename__ = "messages"

    id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    conversation_id = db.Column(
        db.Integer,
        db.ForeignKey("conversation.id"),
        nullable=False
    )

    role = db.Column(
        db.Enum("user", "assistant", "system"),
        nullable=False
    )

    content = db.Column(LONGTEXT, nullable=False)

    model = db.Column(db.String(255), nullable=True)

    prompt_tokens = db.Column(
        INTEGER(unsigned=True),
        nullable=True
    )

    completion_tokens = db.Column(
        INTEGER(unsigned=True),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime,
        nullable=False,
        server_default=db.text("CURRENT_TIMESTAMP")
    )

    conversation = db.relationship(
        "Conversation",
        back_populates="messages"
    )
    
    def to_dict(self):
        return {
            "id": self.id,
            "conversation_id": self.conversation_id,
            "role": self.role,
            "content": self.content,
            "model": self.model,
            "prompt_tokens": self.prompt_tokens,
            "completion_tokens": self.completion_tokens,
            "created_at": self.created_at.isoformat()
        }