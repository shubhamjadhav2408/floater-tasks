# TaskMate (Floating Task List)

A minimalist, high-performance macOS floating task manager built with **Tauri v2**, **React**, and **Supabase**. TaskMate acts as a floating, always-on-top widget that you can summon anywhere with a global shortcut.

## Features

- 🪄 **Always on Top Widget:** A sleek, glassy widget that hovers over your other windows.
- ⚡ **Global Shortcut:** Press `Cmd + Shift + Space` from *anywhere* in macOS to instantly summon or dismiss your task list.
- 🎙️ **Offline Voice Transcription:** Built-in native Apple `SFSpeechRecognizer` integration for offline, high-speed task dictation (no API keys required).
- ☁️ **Cloud Sync:** Secure, real-time database sync via Supabase.
- 🎨 **Modern UI:** Built with TailwindCSS and Framer Motion for buttery smooth animations.
- 📉 **Ultra-Lightweight:** Unused packages stripped out and Vite chunk-splitting enabled for a blazing fast <3MB binary.

## Prerequisites

- **Node.js** (v18+)
- **Rust** (Required for Tauri desktop builds)
- A **Supabase** project for the backend database

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   Rename `.env.example` to `.env` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

3. **Set up the Database:**
   Run the provided `schema.sql` code in your Supabase SQL Editor to initialize the `tasks` and `categories` tables, and enable real-time replication.

## Running the App

**For Web / Mobile Browser (Local Network):**
```bash
npm run dev
```
*(You can access the app on your phone by navigating to your computer's local IP address on port 3000, e.g., `http://192.168.1.100:3000`)*

**For macOS Desktop Widget:**
```bash
npm run tauri:dev
```

## Building for Production

**macOS Desktop (.dmg):**
```bash
npm run tauri build
```
*(The `.dmg` file will be generated in `src-tauri/target/release/bundle/dmg/`)*