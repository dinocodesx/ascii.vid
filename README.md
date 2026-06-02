# ASCII Video Converter 🎬✨

A high-performance, real-time web-based application that converts video files into expressive ASCII art. Built with modern web technologies, it allows for deep customization of the ASCII output with features like edge detection, color mapping, and frame-by-frame export.

![ASCII Video Converter Preview](src/assets/hero.png)

## 🚀 Key Features

- **Real-time Conversion**: Process and display video as ASCII art in real-time using HTML5 Canvas.
- **Dynamic Controls**:
  - **Resolution**: Adjust the number of columns (density) of the ASCII output.
  - **Playback**: Full control over frame rate (FPS), playback speed, and volume.
  - **Visual Tuning**: Tweak contrast, brightness, and grayscale settings.
- **Advanced Rendering Modes**:
  - **Color Mode**: Full RGB mapping for vibrant, stylized ASCII visuals.
  - **Edge Detection**: Highlights contours for a "blueprint" or "cyberpunk" effect.
  - **Inversion**: Quickly toggle between dark-on-light and light-on-dark themes.
- **Customizable Charsets**: Switch between Dense, Blocks, Binary, Shapes, or Ultra-high detail character sets.
- **Exporter**: Save your favorite frames as high-resolution PNG images directly from the browser.
- **Responsive Workspace**: Auto-scaling ASCII canvas that fits perfectly on any screen size.

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Language**: [TypeScript 6](https://www.typescriptlang.org/)
- **Bundler**: [Vite 8](https://vitejs.dev/)
- **Rendering**: HTML5 Canvas API (for pixel analysis) + CSS/DOM (for ASCII display)
- **State Management**: React Context API
- **Icons**: SVG-based custom icon system

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [pnpm](https://pnpm.io/) (preferred) or `npm` / `yarn`

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/ascii-video.git
   cd ascii-video
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📖 Usage Guide

1. **Load a Video**: Click the "Import Video" button or drag and drop a `.mp4`, `.webm`, or `.ogg` file into the app.
2. **Configure Settings**: Use the **Sidebar** to adjust:
   - **Resolution**: High columns = more detail, fewer columns = more "retro" look.
   - **Charset**: Choose "Binary" for a Matrix vibe or "Shapes" for abstract art.
   - **Color Mode**: Toggle to enable true-color RGB ASCII.
3. **Playback**: Use the bottom **Playback Bar** to play/pause, seek through the video, or adjust the volume.
4. **Export**: Found a perfect frame? Click the **Export Frame** button to save it as a `.png` file with your current settings applied.

## 📂 Project Structure

```text
src/
├── components/         # UI Components (Sidebar, Canvas, PlaybackBar, etc.)
├── context/            # Global state management (ConverterContext)
├── hooks/              # Custom hooks for file handling and conversion logic
├── utils/              # Export logic and formatting helpers
├── constants/          # Default settings, charsets, and theme options
├── types/              # TypeScript definitions
└── assets/             # Static assets (images, global icons)
```

## ⚙️ Development Scripts

- `pnpm dev`: Starts the Vite development server.
- `pnpm build`: Compiles the project into a production-ready bundle.
- `pnpm lint`: Runs ESLint to check for code quality issues.
- `pnpm preview`: Serves the built production files locally for testing.

## 🤝 Contributing

Contributions are welcome! If you have ideas for new features (like audio-to-ASCII or video export), feel free to open an issue or submit a pull request.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the `LICENSE` file for details.

---

*Made with ☕ and ASCII by [Your Name]*
