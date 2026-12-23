# Natok Automation Pro V2 — AI Video Creation Studio
Developed by **Soft Cloud BD**

**Natok Automation Pro V2** is a professional desktop-first AI video creation studio tailored for Bangladeshi creators, editors, and production houses. It automates the end-to-end production of Bangla Natok clips, viral YouTube Shorts (9:16), Facebook Reels, and dramatic storytelling videos.

---

## 🚀 Key Features

1. **Dashboard & Project Management**:
   - Manage multiple Natok projects with auto-save, duplication, and instant recovery.
   - Built-in sample video footage and presets for immediate testing.

2. **Video Import & Deep FFprobe Inspector**:
   - Accepts MP4, MOV, MKV, WebM, AVI files.
   - Automatic extraction of video duration, resolution, frame rate (FPS), audio codecs, sample rate, bitrates, and file size.

3. **Automatic Screenshot Capture (Frame Gallery)**:
   - Extract frames every $N$ seconds between specified start and end timestamps.
   - Multi-select, image preview modal, add frames to timeline, and batch download as a ZIP archive.

4. **AI Story & Screenplay Generator (Powered by Gemini 3.8 Flash)**:
   - Automatically writes viral Bengali drama scripts by genre (Family Drama, Romance, Comedy, Emotional, Thriller, Islamic, Moral).
   - Generates scene-by-scene breakdowns, character profiles, image prompts, camera cues, and background music suggestions.
   - Synchronizes scenes directly into timeline subtitles and voiceover narration with one click.

5. **AI Voice Studio (Gemini 3.8 Flash Lite TTS + Browser Fallback)**:
   - Bengali Text-to-Speech with prebuilt voice personas (`Kore`, `Puck`, `Charon`, `Fenrir`, `Zephyr`).
   - Speaking emotion styles, speed control, pitch control, and direct WAV audio download.
   - Instant browser SpeechSynthesis fallback option.

6. **3-Second Attention Hook Video Generator**:
   - Creates viral opening clips with zoom-in effects, neon pulsing typography, and dramatic boom sound effects.

7. **Extra Frames & Ken Burns Slideshow Animation**:
   - Turn static drama photos into cinematic video slideshows with zoom-in, zoom-out, pan, and smooth crossfades.

8. **Multitrack Timeline Editor**:
   - Tracks: Video, Image Slideshow, Voiceover, Background Music, and Subtitles.
   - Interactive scrubbing playhead, clip splitting, trimming, and zoom controls.

9. **Live Real-time Video Effects & Bangla Subtitles**:
   - Real-time CSS preview filters for brightness, contrast, saturation, blur, grayscale, sepia, horizontal/vertical flips, and speed.
   - Unicode Bangla subtitles with customizable fonts (Hind Siliguri / Noto Sans Bengali), font sizes, stroke outline, shadow, and position.

10. **Audio Mixer & Sidechain Ducking**:
    - Mix video audio, narration, BGM, and sound effects with automatic background music ducking during voiceover.
    - Pre-packaged royalty-free Bengali drama background music loops and SFX cues.

11. **Export & FFmpeg Render Center**:
    - Hardware-accelerated H.264/AAC encoding.
    - Presets: YouTube Shorts (1080×1920), Facebook Reels (1080×1920), YouTube Landscape (1920×1080), Square (1080×1080).
    - Asynchronous background render queue with live progress (%) and stages.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Canvas Confetti
- **Backend**: Node.js, Express, TSX
- **Video & Media**: FFmpeg, FFprobe, Multer, Archiver
- **AI & Speech**: `@google/genai` (Gemini 3.8 Flash for storytelling, Gemini 3.8 Flash Lite TTS for voice)

---

## 💻 Local Windows Setup & Quick Start

### 1. One-Click Launch (Windows)
Double-click `START-NATOK-PRO-V2.bat` in the project root. It will:
- Check for Node.js and FFmpeg
- Install npm dependencies if needed
- Start the server on `http://localhost:3000`
- Open your default browser automatically

### 2. Manual Command Line Startup
```bash
# 1. Install dependencies
npm install

# 2. Run dev server (Full-stack Express + Vite)
npm run dev

# 3. Open browser
http://localhost:3000
```

### 3. Installing FFmpeg on Windows
1. Download the latest FFmpeg release from [gyan.dev/ffmpeg/builds](https://www.gyan.dev/ffmpeg/builds/) (choose `ffmpeg-release-essentials.zip`).
2. Extract the folder (e.g. to `C:\ffmpeg`).
3. Add `C:\ffmpeg\bin` to your Windows **System Environment Variables -> PATH**.
4. Open Command Prompt and verify: `ffmpeg -version`.

---

## 🔑 Gemini API Configuration

To enable live Gemini AI Story & Voice generation:
- Ensure `GEMINI_API_KEY` is configured in your `.env` file or via the **Settings > Secrets** panel in AI Studio.
- The app automatically detects the key server-side.
- If no key is attached, the application provides built-in high-fidelity templates and browser TTS fallback so you can use all features seamlessly!

---

Developed with ❤️ by **Soft Cloud BD**
