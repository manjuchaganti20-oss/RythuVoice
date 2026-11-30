import { useCallback, useEffect, useRef, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const SPEECH_LOCALE = {
  te: 'te-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        const idx = result.indexOf(',');
        resolve(idx >= 0 ? result.slice(idx + 1) : result);
      } else {
        reject(new Error('Failed to encode audio.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read audio stream.'));
    reader.readAsDataURL(blob);
  });
}

export function useVoiceAssistant(language, autoPlay = true) {
  const [voiceState, setVoiceState] = useState('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [voiceError, setVoiceError] = useState(null);
  const [lastSpokenText, setLastSpokenText] = useState('');

  const audioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const finalSpeechTextRef = useRef('');
  const cancelRecordingRef = useRef(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState((prev) => (prev === 'speaking' ? 'idle' : prev));
  }, []);

  const speakWithBrowserFallback = useCallback(
    (text) => {
      return new Promise((resolve) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          resolve();
          return;
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, ''));
        utterance.lang = SPEECH_LOCALE[language] || 'en-IN';
        utterance.rate = 0.95;
        const voices = window.speechSynthesis.getVoices();
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith(language)) ||
          voices.find((v) => v.lang.toLowerCase().includes('in'));
        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });
    },
    [language]
  );

  const speakText = useCallback(
    async (text, forcePlay = false) => {
      const clean = String(text || '').trim();
      if (!clean) return;
      setLastSpokenText(clean);
      if (!autoPlay && !forcePlay) return;

      stopPlayback();
      setVoiceState('speaking');
      try {
        const resp = await fetch('/api/speech/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: clean.slice(0, 2400), language }),
        });
        if (!resp.ok) {
          throw new Error('Server TTS fallback');
        }
        const data = await resp.json();
        if (!data.audioBase64) {
          throw new Error('Missing audio payload');
        }
        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        audioRef.current = audio;
        await new Promise((resolve) => {
          audio.onended = () => resolve();
          audio.onerror = () => resolve();
          audio.play().catch(() => {
            speakWithBrowserFallback(clean).finally(resolve);
          });
        });
      } catch {
        await speakWithBrowserFallback(clean);
      } finally {
        audioRef.current = null;
        setVoiceState((prev) => (prev === 'speaking' ? 'idle' : prev));
      }
    },
    [autoPlay, language, speakWithBrowserFallback, stopPlayback]
  );

  const replayLast = useCallback(() => {
    if (lastSpokenText) {
      void speakText(lastSpokenText, true);
    }
  }, [lastSpokenText, speakText]);

  const cleanupRecordingHandles = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const stopListeningAndTranscribe = useCallback(async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      return new Promise((resolve) => {
        const recorder = mediaRecorderRef.current;
        recorder.onstop = async () => {
          const capturedBrowserText = finalSpeechTextRef.current.trim();
          const mimeType = recorder.mimeType || 'audio/webm';
          const blob = new Blob(audioChunksRef.current, { type: mimeType });
          audioChunksRef.current = [];
          cleanupRecordingHandles();
          mediaRecorderRef.current = null;

          if (cancelRecordingRef.current) {
            cancelRecordingRef.current = false;
            setVoiceState('idle');
            resolve(null);
            return;
          }

          setVoiceState('processing');

          if (blob.size > 1500) {
            try {
              const audioBase64 = await blobToBase64(blob);
              const resp = await fetch('/api/speech/transcribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioBase64,
                  mimeType,
                  languageHint: language,
                }),
              });
              if (resp.ok) {
                const data = await resp.json();
                if (data.unclear || !data.transcript?.trim()) {
                  if (capturedBrowserText.length >= 3) {
                    resolve(capturedBrowserText);
                    return;
                  }
                  setVoiceError(t.unclearSpeech);
                  setVoiceState('idle');
                  resolve(null);
                  return;
                }
                setLiveTranscript(data.transcript.trim());
                resolve(data.transcript.trim());
                return;
              }
            } catch {
              // Fall back to browser transcript if server transcription errored
            }
          }

          if (capturedBrowserText.length >= 2) {
            resolve(capturedBrowserText);
            return;
          }

          setVoiceError(t.unclearSpeech);
          setVoiceState('idle');
          resolve(null);
        };
        recorder.stop();
      });
    }

    const fallbackText = finalSpeechTextRef.current.trim();
    cleanupRecordingHandles();
    setVoiceState('idle');
    return fallbackText || null;
  }, [cleanupRecordingHandles, language, t.unclearSpeech]);

  const startListening = useCallback(async () => {
    setVoiceError(null);
    setLiveTranscript('');
    finalSpeechTextRef.current = '';
    cancelRecordingRef.current = false;
    stopPlayback();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setVoiceError(t.micUnsupported);
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start(250);

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.lang = SPEECH_LOCALE[language] || 'en-IN';
          rec.interimResults = true;
          rec.continuous = true;
          rec.maxAlternatives = 1;
          rec.onresult = (event) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) {
              text += event.results[i][0]?.transcript || '';
            }
            const clean = text.trim();
            if (clean) {
              finalSpeechTextRef.current = clean;
              setLiveTranscript(clean);
            }
          };
          rec.onerror = () => {
            // Silent fallback
          };
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // Ignore browser SpeechRecognition init failure
        }
      }

      setVoiceState('listening');
      return true;
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setVoiceError(t.micDenied);
      } else {
        setVoiceError(t.micUnsupported);
      }
      cleanupRecordingHandles();
      setVoiceState('idle');
      return false;
    }
  }, [cleanupRecordingHandles, language, stopPlayback, t.micDenied, t.micUnsupported]);

  const cancelListening = useCallback(() => {
    cancelRecordingRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecordingHandles();
      setVoiceState('idle');
    }
  }, [cleanupRecordingHandles]);

  useEffect(() => {
    return () => {
      stopPlayback();
      cleanupRecordingHandles();
    };
  }, [cleanupRecordingHandles, stopPlayback]);

  return {
    voiceState,
    setVoiceState,
    liveTranscript,
    setLiveTranscript,
    voiceError,
    setVoiceError,
    lastSpokenText,
    startListening,
    stopListeningAndTranscribe,
    cancelListening,
    speakText,
    stopPlayback,
    replayLast,
  };
}
