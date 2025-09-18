### Essential - Chrome Extension (MV3)

A minimal chat-style popup that sends the user's input to `http://localhost:8000/run-task?task=...` and displays the response. Shows a loading spinner while waiting.

### Load in Chrome
- Open `chrome://extensions/`
- Enable Developer mode
- Click "Load unpacked"
- Select this folder: `/Users/athvaithk/Desktop/LLM/EAG_V2/session_2/essential/`

### Usage
- Click the extension icon to open the popup
- Type your task and press Enter or click Send
- The popup will fetch from your FastAPI endpoint and render the response

### Backend endpoint
- Expected at `http://localhost:8000/run-task` with a `task` query parameter
- Should return either JSON or plain text

### Icons
- Source SVG: `icons/icon.svg`
- Generate PNGs (16, 32, 48, 128) from the SVG:
  - Install deps: `npm install`
  - Build icons: `npm run build:icons`
- Manifest uses the generated PNGs for compatibility.

### Notes
- If you see CORS errors, ensure your FastAPI app allows requests from `chrome-extension://*` and `http://localhost` during development.
