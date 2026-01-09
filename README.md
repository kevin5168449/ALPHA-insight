<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1fMqN3OKNAL5KTADqWJ-rhE2_TlrNs4I0

## Run Locally

**Prerequisites:** Node.js (v18+)

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/kevin5168449/ALPHA-insight.git
    cd ALPHA-insight
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Setup Environment Variables:**
    - Create a `.env` file in the root directory (copy from `.env.local` if available).
    - Add your Gemini API key:
      ```
      GEMINI_API_KEY=your_api_key_here
      ```

4.  **Run the app:**
    ```bash
    npm run dev
    ```

## Deployment

This project is configured to automatically deploy to GitHub Pages when you push to the `main` branch.

1.  Ensure you have enabled GitHub Pages in your repository settings:
    - Go to **Settings** > **Pages**.
    - Under **Build and deployment**, select **Source** as `Deploy from a branch` (or GitHub Actions if strictly using the workflow).
    - If using the workflow provided (`.github/workflows/deploy.yml`), GitHub will handle the rest. Ideally, set **Source** to **GitHub Actions**.

2.  Push your changes to `main`.
    ```bash
    git push origin main
    ```

3.  The workflow will build the project and deploy it to the `gh-pages` branch (or via the Actions artifact). Verification can be done in the **Actions** tab.
