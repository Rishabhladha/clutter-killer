# Clutter Killer - AI Second Brain 🧠

**Clutter Killer** is an intelligent knowledge management app that transforms scattered notes, images, voice recordings, and links into an auto-organized second brain.

## Features

*   **Smart Ingest**: Upload text, audio, PDFs, images, or links.
*   **AI Processing**: Automatically categorizes, summarizes, and tags content using Google Gemini 2.5 Flash.
*   **Mind Maps**: Auto-generates D3.js visualizations of your knowledge structure.
*   **Flashcards**: Creates study materials automatically from your notes.
*   **AI Chat**: Chat with your knowledge base to find answers instantly.
*   **Local Privacy**: Data is stored in your browser's LocalStorage (no external database required).

## Setup

1.  Clone the repository.
2.  Create a `.env` file and add your API key: `VITE_API_KEY=your_google_api_key`.
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Run locally:
    ```bash
    npm run dev
    ```

## Tech Stack

*   React 19
*   TypeScript
*   Vite
*   Tailwind CSS
*   Google GenAI SDK
*   D3.js
