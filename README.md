# CanvasFlow 🎨

CanvasFlow is a real-time, collaborative whiteboard application that allows multiple users to connect, draw, and brainstorm together in the same virtual room. Built with a modern React frontend and a fast Node.js/WebSocket backend, CanvasFlow ensures every stroke and shape is synced instantly across all connected clients.

## ✨ Features
- **Real-Time Collaboration**: Join a room via a shareable ID and see others draw in real time.
- **Rich Toolset**: Pencil, Eraser, Line, Arrow, Rectangle, Diamond, Circle, and Text tools.
- **Object Manipulation**: A dual-layer canvas architecture allows you to use the "Hand" tool to click, drag, and seamlessly reposition shapes without destroying background drawings.
- **Image Support**: Upload images directly onto the canvas, then resize and reposition them before stamping them down.
- **Robust Undo/Eraser**: Full history tracking allows you to undo mistakes. The eraser uses precision hit-testing to delete overlapping lines and shapes effortlessly.
- **Docker Ready**: Fully containerized with `docker-compose` for instant, headache-free local deployment.

## 🚀 Getting Started (Using Docker)
1. Clone the repository: `https://github.com/surajpal9440/CanvasFlow.git`
2. Ensure you have Docker and Docker Compose installed.
3. Run `docker-compose up --build`
4. Access the application at `http://localhost:5173`

## 💻 Getting Started (Local Node.js)
If you prefer not to use Docker, you can run the services manually using Node.js:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/surajpal9440/CanvasFlow.git
   cd CanvasFlow
   ```

2. **Start the Backend Server (WebSockets):**
   ```bash
   cd server
   npm install
   npm run dev
   ```

3. **Start the Frontend App (React + Vite):**
   Open a new terminal window / tab, then:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. Access the application at `http://localhost:5173`
