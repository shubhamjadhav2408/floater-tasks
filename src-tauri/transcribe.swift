#!/usr/bin/env swift
// TaskMate Voice Transcription Helper
// Uses macOS built-in SFSpeechRecognizer — no API key needed.
// Usage: swift transcribe.swift <path-to-audio-file>

import Foundation
import Speech
import AVFoundation

guard CommandLine.arguments.count > 1 else {
    fputs("Usage: transcribe.swift <audio-file-path>\n", stderr)
    exit(1)
}

let audioPath = CommandLine.arguments[1]
let audioURL = URL(fileURLWithPath: audioPath)

// Request authorization
let sema = DispatchSemaphore(value: 0)
var authStatus: SFSpeechRecognizerAuthorizationStatus = .notDetermined

SFSpeechRecognizer.requestAuthorization { status in
    authStatus = status
    sema.signal()
}
sema.wait()

guard authStatus == .authorized else {
    fputs("Speech recognition not authorized: \(authStatus.rawValue)\n", stderr)
    exit(2)
}

guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "en-US")),
      recognizer.isAvailable else {
    fputs("SFSpeechRecognizer not available\n", stderr)
    exit(3)
}

let request = SFSpeechURLRecognitionRequest(url: audioURL)
request.shouldReportPartialResults = false

let resultSema = DispatchSemaphore(value: 0)
var transcript = ""

recognizer.recognitionTask(with: request) { result, error in
    if let result = result, result.isFinal {
        transcript = result.bestTranscription.formattedString
        resultSema.signal()
    } else if let error = error {
        fputs("Recognition error: \(error.localizedDescription)\n", stderr)
        resultSema.signal()
    }
}

resultSema.wait()
print(transcript)
