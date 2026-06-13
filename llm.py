import os

RECIPE_PROMPT = """You are a friendly home cook. The user has these ingredients available:

{ingredients}

Suggest ONE simple, realistic recipe they can make. Use mostly their ingredients; note if they need 1–2 common extras (salt, oil, etc.).

Keep it concise. Use this format:

**Recipe name**

**Ingredients**
- bullet list

**Steps**
1. numbered steps

**Tip**
One short optional tip."""


def get_provider() -> str | None:
    preferred = os.getenv("AI_PROVIDER", "").strip().lower()
    google_key = os.getenv("GOOGLE_API_KEY", "").strip()
    groq_key = os.getenv("GROQ_API_KEY", "").strip()

    if preferred == "google" and google_key:
        return "google"
    if preferred == "groq" and groq_key:
        return "groq"
    if google_key:
        return "google"
    if groq_key:
        return "groq"
    return None


def generate_recipe(ingredients: str) -> str:
    provider = get_provider()
    if provider == "google":
        return _generate_google(ingredients)
    if provider == "groq":
        return _generate_groq(ingredients)
    raise RuntimeError(
        "Add GOOGLE_API_KEY or GROQ_API_KEY to your .env file."
    )


def _generate_google(ingredients: str) -> str:
    import google.generativeai as genai

    genai.configure(api_key=os.environ["GOOGLE_API_KEY"])
    model_name = os.getenv("GOOGLE_MODEL", "gemini-2.0-flash")
    model = genai.GenerativeModel(model_name)
    response = model.generate_content(
        RECIPE_PROMPT.format(ingredients=ingredients)
    )
    return response.text.strip()


def _generate_groq(ingredients: str) -> str:
    from groq import Groq

    client = Groq(api_key=os.environ["GROQ_API_KEY"])
    model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    response = client.chat.completions.create(
        model=model_name,
        messages=[
            {
                "role": "user",
                "content": RECIPE_PROMPT.format(ingredients=ingredients),
            }
        ],
        temperature=0.7,
        max_tokens=1024,
    )
    return response.choices[0].message.content.strip()
