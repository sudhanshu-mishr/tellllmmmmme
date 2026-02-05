<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# TellMe - Anonymous Social Platform

This is a full-stack application with a React frontend and a FastAPI backend.

View your app in AI Studio: https://ai.studio/apps/drive/1hSjRhKhmq5zd8Q1_NkQqTYry0GFZ5R0J

## Deploy to Render

<a href="https://render.com/deploy" target="_blank">
  <img src="https://render.com/images/deploy-to-render-button.svg" alt="Deploy to Render" />
</a>

1. Click the button above.
2. Grant access to your repository.
3. Render will automatically identify the `render.yaml` blueprint and create the Web Service and Database.
4. You will need to provide your `GEMINI_API_KEY` in the environment configuration step.

## Run Locally

**Prerequisites:** Node.js, Python 3.11+

1. **Install Frontend Dependencies:**
   ```bash
   npm install
   ```

2. **Install Backend Dependencies:**
   ```bash
   pip install -r backend/requirements.txt
   ```

3. **Set Environment Variables:**
   Create a `.env` file (or set in your shell) with:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```
   (Note: The frontend dev server reads `GEMINI_API_KEY` from `.env` or `.env.local`)

4. **Run the Application:**
   You need to run both the backend and frontend.

   **Backend:**
   ```bash
   # In a new terminal
   uvicorn backend.main:app --reload
   ```

   **Frontend:**
   ```bash
   # In a separate terminal
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the app.

   *Note: The frontend is configured to proxy `/api` requests to the backend at `http://localhost:8000`.*
