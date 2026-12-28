"use client";

export type AccentCode = "en-GB" | "en-US";

export interface SpeechResult {
  supported: boolean;
  spoken: boolean;
  reason?: string;
}

/**
 * Browser Web Speech API pronunciation helper for development/demo mode.
 * Clearly distinct from hosted Cambridge/Oxford audio recordings.
 */
export function speakWord(word: string, accent: AccentCode): SpeechResult {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return {
      supported: false,
      spoken: false,
      reason: "Browser speech synthesis is unavailable.",
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = accent;
    utterance.rate = 0.92;

    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(accent.toLowerCase())
    );
    if (matched) {
      utterance.voice = matched;
    }

    window.speechSynthesis.speak(utterance);
    return { supported: true, spoken: true };
  } catch {
    return {
      supported: true,
      spoken: false,
      reason: "Unable to play speech synthesis audio.",
    };
  }
}
