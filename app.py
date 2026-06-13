import os

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

from llm import generate_recipe, get_provider

load_dotenv()

app = Flask(__name__)


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/recipe")
def recipe():
    ingredients = (request.json or {}).get("ingredients", "").strip()
    if not ingredients:
        return jsonify({"error": "Please enter at least one ingredient."}), 400

    if not get_provider():
        return jsonify({
            "error": (
                "Server is missing GOOGLE_API_KEY or GROQ_API_KEY. "
                "Add one in your .env file locally, or in your host's environment variables."
            )
        }), 503

    try:
        text = generate_recipe(ingredients)
    except Exception as exc:
        return jsonify({"error": f"Could not generate recipe: {exc}"}), 502

    return jsonify({"recipe": text})


if __name__ == "__main__":
    app.run(debug=True)
