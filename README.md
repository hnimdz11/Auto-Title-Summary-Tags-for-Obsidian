# AI Assistant for Obsidian (Auto Title, Summary & Tags)

An Obsidian plugin that leverages powerful AI models to automatically organize your notes by generating smart titles, summaries, and tags. It supports both **Google Gemini API** for state-of-the-art performance and **Local Ollama** for privacy and offline use.

## 🚀 Features

- **Smart Title Generation**: Automatically renames your `.md` files based on the content of the note.
- **Bulleted Summary**: Inserts a concise, bulleted summary at the top of your note as a callout blockquote.
- **Auto Tagging**: Generates relevant tags and updates your YAML Frontmatter automatically.
- **Multi-Provider Support**: 
  - **Gemini**: Supports the latest models including Gemini 3.1 Pro/Flash and 2.5 series.
  - **Ollama**: Connect to local LLMs (Llama 3, Mistral, etc.) running on your own machine.
- **Bulk Processing**: Right-click any folder to process all notes inside at once.
- **Clean Context**: Automatically strips code blocks, long URLs, and images before sending data to AI to optimize token usage and accuracy.

## ⚙️ Installation

### Manual Installation
1. Download the latest release (or build from source).
2. Create a folder named `obsidian-ai-assistant` in your vault's `.obsidian/plugins/` directory.
3. Copy `main.js`, `manifest.json`, and `styles.css` (if any) into that folder.
4. Open Obsidian > Settings > Community Plugins.
5. Turn off Restricted Mode, and toggle on **AI Assistant (Title, Summary, Tags)**.

## 🛠️ Setup

1. Go to the plugin settings tab.
2. Choose your **AI Provider** (Gemini or Ollama).
3. If using **Gemini**: Enter your [Google AI Studio API Key](https://aistudio.google.com/app/apikey).
4. If using **Ollama**: Ensure Ollama is running and set the server URL (default: `http://localhost:11434`).
5. Customize your prompts and enable/disable features as needed.

## 📝 Usage

- **Single Note**: Click the robot icon 🤖 in the ribbon menu or use the command `Generate cho bài viết hiện tại`.
- **Bulk Folder**: Right-click on a folder in the File Explorer and select `AI Assistant: Generate cho toàn bộ thư mục`.

## 📜 License

MIT License. Feel free to contribute!
