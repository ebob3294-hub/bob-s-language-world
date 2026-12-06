import { Capacitor } from "@capacitor/core";

export type SpeechLanguage = "en" | "fr" | "ar";

const LANGUAGE_TAG: Record<SpeechLanguage, string> = {
  en: "en-US",
  fr: "fr-FR",
  ar: "ar-SA",
};

function speakInBrowser(text: string, language: SpeechLanguage, rate: number, pitch: number) {
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGE_TAG[language];
    utterance.rate = rate;
    utterance.pitch = pitch;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {
    // Keep unavailable browser speech from breaking the learning activity.
  }
}

async function speakOnAndroid(text: string, language: SpeechLanguage, rate: number, pitch: number) {
  const { TextToSpeech } = await import("@capacitor-community/text-to-speech");

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await TextToSpeech.speak({
        text,
        lang: LANGUAGE_TAG[language],
        rate,
        pitch,
        volume: 1,
      });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (/language is not supported/i.test(message)) {
        try {
          await TextToSpeech.openInstall();
        } catch {
          // Some Android TV devices do not expose the voice-data installer.
        }
        return false;
      }

      if (/not yet initialized|not available/i.test(message) && attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        continue;
      }

      return false;
    }
  }

  return false;
}

export async function speakText(
  text: string,
  language: SpeechLanguage,
  rate = 0.9,
  pitch = 1,
) {
  if (typeof window === "undefined" || !text.trim()) return;

  if (Capacitor.isNativePlatform()) {
    try {
      if (await speakOnAndroid(text, language, rate, pitch)) return;
    } catch {
      // Fall back to the browser voice if the Android bridge is unavailable.
    }
  }

  speakInBrowser(text, language, rate, pitch);
}