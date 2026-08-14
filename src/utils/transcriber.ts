/**
 * Voice transcription via macOS's built-in SFSpeechRecognizer.
 * Uses a native Tauri Rust command — no API key, no external service, works offline.
 * The Rust command shells out to a bundled Swift script using Apple's own speech engine (same as Siri).
 */

import { invoke } from '@tauri-apps/api/core';

// Convert a Blob to a base64 string for IPC transfer
async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export type ModelStatus =
  | { type: 'idle' }
  | { type: 'ready' }
  | { type: 'error'; message: string };

// No-op — native SFSpeechRecognizer needs no pre-loading
export const initTranscriber = async (): Promise<void> => {};
export const onModelStatus = (_cb: (status: ModelStatus) => void) => () => {};

export const transcribeAudio = async (audioBlob: Blob): Promise<string> => {
  console.log('[Transcriber] Encoding audio for native IPC, size:', audioBlob.size);
  const audioBase64 = await blobToBase64(audioBlob);

  console.log('[Transcriber] Calling native macOS SFSpeechRecognizer via Tauri...');
  const transcript = await invoke<string>('transcribe_audio', { audioBase64 });
  console.log('[Transcriber] Result:', transcript);
  return transcript.trim();
};
