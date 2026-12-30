from groq import Groq
from flask import current_app


def get_client():
    return Groq(
        api_key=current_app.config["GROQ_API_KEY"],
        timeout=60.0
    )


def get_models():
    client = get_client()

    models = client.models.list()

    return models.model_dump()


def generate_response(model, messages):
    client = get_client()

    response = client.chat.completions.create(
        model=model,
        messages=messages
    )

    return response.model_dump()

# ================================================
#                   Streaming
# ================================================

def stream_response(model, messages):

    with get_client() as client:

        stream = client.chat.completions.create(
            model=model,
            messages=messages,
            stream=True
        )

        try:
            for chunk in stream:
                yield chunk

        finally:
            stream.close()