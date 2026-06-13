# Recipe from Ingredients (Fridge Chef)

A simple web app: type what's in your fridge, get a recipe idea powered by AI.
## Live Demo

🚀 https://fridge-chef-0l69.onrender.com

Uses **Google Gemini** or **Groq** — whichever API key you configure.

## Local setup

1. Create a virtual environment and install dependencies:

   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. Copy `.env.example` to `.env` and add **one** of your keys:

   ```bash
   copy .env.example .env
   ```

   ```env
   GOOGLE_API_KEY=your-google-key
   ```

   or

   ```env
   GROQ_API_KEY=your-groq-key
   ```

   If you add both keys, Google is used by default. Set `AI_PROVIDER=groq` to use Groq instead.

3. Run the app:

   ```bash
   python app.py
   ```

4. Open http://127.0.0.1:5000 in your browser.

## Deploy free on Render

[Render](https://render.com) has a free tier that works well for small Flask apps.

### 1. Push code to GitHub

If you haven't already:

```bash
git add .
git commit -m "Add Fridge Chef UI and Render deploy config"
git remote add origin https://github.com/YOUR_USERNAME/recipe-from-ingredients.git
git push -u origin main
```

### 2. Create a Render web service

1. Sign up at [render.com](https://render.com) (free).
2. Click **New +** → **Blueprint** (or **Web Service** if you prefer manual setup).
3. Connect your GitHub repo.
4. If using **Blueprint**, Render reads `render.yaml` automatically.
5. If using **Web Service** manually, set:
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `gunicorn app:app --bind 0.0.0.0:$PORT`
   - **Instance type:** Free

### 3. Add environment variables

In Render → your service → **Environment**:

| Key | Value |
|-----|-------|
| `GOOGLE_API_KEY` | your key *(or use Groq below)* |
| `GROQ_API_KEY` | your key |
| `AI_PROVIDER` | `groq` *(optional, if both keys are set)* |

Click **Save Changes** — Render will redeploy automatically.

### 4. Open your live URL

Render gives you a URL like `https://fridge-chef.onrender.com`.

> **Note:** Free Render services sleep after ~15 minutes of inactivity. The first visit after sleep may take 30–60 seconds to wake up.

## Other free options

| Platform | Good for |
|----------|----------|
| [Railway](https://railway.app) | Easy deploy, limited free credits |
| [Fly.io](https://fly.io) | Small always-on apps |
| [PythonAnywhere](https://www.pythonanywhere.com) | Beginner-friendly Python hosting |

The same `gunicorn app:app` start command works on most platforms.

## Project structure

```
recipe-from-ingredients/
├── app.py              # Flask server
├── llm.py              # Google / Groq recipe generation
├── render.yaml         # Render deploy config
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── app.js
├── requirements.txt
└── .env                # Local API keys (not committed)
```
