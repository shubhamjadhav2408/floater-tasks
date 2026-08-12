# Floater Tasks

A modern, real-time syncing task management application built with **React**, **Vite**, **TailwindCSS**, and **Supabase**, packaged as a desktop application using **Tauri v2**. 

Features an aesthetic "glassmorphism" design, light/dark modes, floating desktop widget support, drag-and-drop capability, and instant cross-device synchronization.

## Features

- **Real-Time Sync**: Add a task on your phone's browser and watch it instantly appear on your desktop widget.
- **Supabase Backend**: Fully integrated authentication and PostgreSQL database.
- **Cross-Platform**: Runs natively on macOS (via Tauri) and as a responsive web app for iOS/Android.
- **Beautiful UI**: Modern glassmorphism UI with smooth framer-motion animations.
- **Categorization**: Group tasks by custom colors and icons.
- **Subtasks & Priority**: Break tasks down and tag them by importance.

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