import React, { useState } from 'react';
import { useSpeechToText } from '../../hooks/useSpeechToText';

interface AddTransactionFormProps {
  onSubmit: (text: string) => Promise<void>;
  isLoading: boolean;
}

export const AddTransactionForm: React.FC<AddTransactionFormProps> = ({ onSubmit, isLoading }) => {
  const [inputText, setInputText] = useState("");
  
  const { isListening, error, startListening, stopListening, isSupported } = useSpeechToText({
    onFinalResult: (text) => {
      setInputText(text);
    },
    onInterimResult: (text) => {
      setInputText(text);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    
    await onSubmit(inputText);
    setInputText("");
  };

  const toggleRecording = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  React.useEffect(() => {
    if (error) {
      console.error("Speech API Error:", error);
      // Remove alert to prevent annoyance, just let it fail gracefully
      setInputText("");
    }
  }, [error]);

  return (
    <form onSubmit={handleSubmit} className="floating-input w-full max-w-[600px] rounded-full p-2 flex items-center gap-2 pointer-events-auto">
      <div className="flex-1 px-4 py-2 flex items-center gap-2">
        <input 
          className="w-full bg-transparent border-none focus:ring-0 text-white font-body-md text-body-md placeholder-on-surface-variant/50 px-0 outline-none disabled:opacity-60" 
          placeholder={isListening ? "Mendengarkan suaramu..." : "Barusan beli apa?"} 
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading || isListening}
          autoComplete="off"
        />
      </div>
      
      {isSupported && (
        <button 
          type="button"
          onClick={toggleRecording}
          disabled={isLoading}
          className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors disabled:opacity-50 ${
            isListening 
              ? 'bg-error text-on-error animate-pulse shadow-[0_0_15px_rgba(255,180,171,0.3)]' 
              : 'bg-surface-container-high text-on-surface hover:bg-surface-variant'
          }`}
          title={isListening ? "Berhenti Merekam" : "Mulai Merekam"}
        >
          <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>
            {isListening ? 'stop' : 'mic'}
          </span>
        </button>
      )}

      <button 
        type="submit"
        disabled={isLoading || isListening || !inputText.trim()}
        className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-on-primary hover:bg-primary-fixed transition-colors active:scale-95 flex-shrink-0 shadow-[0_0_15px_rgba(78,222,163,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>send</span>
      </button>
    </form>
  );
};
