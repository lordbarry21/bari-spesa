import { useState, useEffect, useRef } from 'react';

declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

// Pastikan deklarasi global window terdefinisi
const SpeechRecognition = typeof window !== 'undefined' 
  ? (window.SpeechRecognition || window.webkitSpeechRecognition) 
  : null;

interface UseSpeechToTextProps {
  onFinalResult: (text: string) => void;
  onInterimResult?: (text: string) => void;
}

export const useSpeechToText = ({ onFinalResult, onInterimResult }: UseSpeechToTextProps) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const onFinalResultRef = useRef(onFinalResult);
  const onInterimResultRef = useRef(onInterimResult);

  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
    onInterimResultRef.current = onInterimResult;
  }, [onFinalResult, onInterimResult]);

  useEffect(() => {
    if (!SpeechRecognition) {
      setError("Browser tidak mendukung Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Berhenti otomatis jika pengguna diam sejenak
    recognition.interimResults = true; // Menghasilkan teks dinamis secara real-time
    recognition.lang = 'id-ID'; // Mengunci deteksi suara ke Bahasa Indonesia

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      // Kirim teks sementara ke UI (jika dibutuhkan untuk efek mengetik)
      if (interimTranscript && onInterimResultRef.current) {
        onInterimResultRef.current(interimTranscript);
      }

      // Kirim hasil akhir ketika pengguna selesai berbicara
      if (finalTranscript && onFinalResultRef.current) {
        onFinalResultRef.current(finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      if (event.error === 'not-allowed') {
        setError("Izin mikrofon ditolak oleh pengguna.");
      } else {
        setError(`Terjadi kesalahan: ${event.error}`);
      }
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Gagal memulai perekaman:", err);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  return {
    isListening,
    error,
    startListening,
    stopListening,
    isSupported: !!SpeechRecognition
  };
};
