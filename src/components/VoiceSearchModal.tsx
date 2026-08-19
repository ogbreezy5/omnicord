import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  X, 
  Sparkles, 
  Search, 
  Volume2, 
  Music, 
  Radio, 
  ArrowRight,
  AlertCircle
} from 'lucide-react';

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVoiceResult: (transcript: string) => void;
}

// Check Web Speech API availability
const getSpeechRecognition = (): any => {
  if (typeof window !== 'undefined') {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    return SpeechRecognition ? new SpeechRecognition() : null;
  }
  return null;
};

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({
  isOpen,
  onClose,
  onVoiceResult,
}) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const recognitionRef = useRef<any>(null);
  const animationFrameRef = useRef<number | null>(null);

  const sampleVoicePrompts = [
    'Blinding Lights',
    'Taylor Swift',
    'Daft Punk',
    'As It Was',
    'Adele',
    'Bad Bunny',
    'Miles Davis',
    'Billie Eilish',
  ];

  // Start voice recognition when modal opens
  useEffect(() => {
    if (isOpen) {
      startListening();
    } else {
      stopListening();
      setTranscript('');
      setInterimTranscript('');
      setErrorMsg(null);
    }
    return () => {
      stopListening();
    };
  }, [isOpen]);

  // Audio level animation simulation when listening
  useEffect(() => {
    if (isListening) {
      let phase = 0;
      const animate = () => {
        phase += 0.15;
        // Generate dynamic sound wave height
        const level = Math.sin(phase) * 0.4 + Math.sin(phase * 2.3) * 0.3 + 0.5;
        setAudioLevel(Math.max(0.1, Math.min(1, level)));
        animationFrameRef.current = requestAnimationFrame(animate);
      };
      animationFrameRef.current = requestAnimationFrame(animate);
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setAudioLevel(0);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isListening]);

  const startListening = () => {
    setErrorMsg(null);
    setTranscript('');
    setInterimTranscript('');

    const recognition = getSpeechRecognition();

    if (!recognition) {
      // Speech recognition not natively supported in this browser engine
      setIsListening(false);
      setErrorMsg('Speech recognition is not natively supported in this browser. You can select one of the popular voice suggestions below or type your search.');
      return;
    }

    try {
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMsg(null);
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let currentFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentFinal += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentFinal) {
          const cleaned = currentFinal.trim();
          setTranscript(cleaned);
          setInterimTranscript('');
          setIsListening(false);
          // Auto submit after a brief pause
          setTimeout(() => {
            onVoiceResult(cleaned);
            onClose();
          }, 700);
        } else {
          setInterimTranscript(currentInterim);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMsg('Microphone access was denied or unavailable. Please enable microphone permissions in your browser.');
        } else if (event.error === 'no-speech') {
          setErrorMsg('No speech was detected. Please tap the microphone and try again.');
        } else {
          setErrorMsg(`Voice input note: ${event.error}. You can try again or select a voice prompt.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.warn('Speech recognition start failed:', err);
      setIsListening(false);
      setErrorMsg('Could not initialize speech recognition. Try tapping a sample search below.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleSelectPrompt = (prompt: string) => {
    setTranscript(prompt);
    onVoiceResult(prompt);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 select-none animate-fade-in">
      <div 
        id="voice-search-modal-container"
        className="bg-[#0e1018] border border-white/15 rounded-3xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden flex flex-col items-center text-center space-y-6"
      >
        {/* Ambient background glow */}
        <div 
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none transition-all"
          style={{ transform: `translateX(-50%) scale(${1 + audioLevel * 0.5})` }}
        />

        {/* Top Close Button */}
        <button
          id="close-voice-search-btn"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          title="Close Voice Search"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Title & Status */}
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2">
            <span className="text-[10px] uppercase font-mono tracking-widest text-blue-400 font-bold bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
              OmniStream Voice AI
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-white">
            {isListening ? 'Listening...' : transcript ? 'Voice Recognized' : 'Search by Voice'}
          </h2>
          <p className="text-xs text-white/50 max-w-xs">
            Say any artist, song, playlist, or streaming platform
          </p>
        </div>

        {/* Microphone Button with Pulse Wave Ring Effect */}
        <div className="relative py-4 flex items-center justify-center">
          {/* Animated Pulsing Waves */}
          {isListening && (
            <>
              <div 
                className="absolute w-24 h-24 rounded-full bg-blue-500/20 animate-ping opacity-75 pointer-events-none"
                style={{ animationDuration: '1.8s' }}
              />
              <div 
                className="absolute w-32 h-32 rounded-full border border-blue-400/30 animate-pulse pointer-events-none"
                style={{ transform: `scale(${1 + audioLevel * 0.3})` }}
              />
            </>
          )}

          <button
            id="toggle-voice-listening-btn"
            onClick={isListening ? stopListening : startListening}
            className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl active:scale-95 ${
              isListening
                ? 'bg-gradient-to-tr from-blue-600 to-cyan-500 text-white shadow-[0_0_30px_rgba(59,130,246,0.6)] scale-105'
                : 'bg-white/10 hover:bg-white/15 text-white/80 border border-white/15'
            }`}
            title={isListening ? 'Stop listening' : 'Start listening'}
          >
            {isListening ? (
              <Mic className="w-8 h-8 animate-bounce text-white" />
            ) : (
              <Mic className="w-8 h-8 text-white/70" />
            )}
          </button>
        </div>

        {/* Live Audio Waves Representation */}
        <div className="flex items-center justify-center gap-1 h-8">
          {[0.2, 0.5, 0.9, 0.7, 0.4, 0.8, 1, 0.6, 0.3, 0.7, 0.4].map((multiplier, i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all duration-75 ${
                isListening ? 'bg-blue-400 shadow-[0_0_8px_#3b82f6]' : 'bg-white/10'
              }`}
              style={{
                height: isListening 
                  ? `${Math.max(4, audioLevel * multiplier * 28)}px`
                  : '4px',
              }}
            />
          ))}
        </div>

        {/* Live Transcript / Interim Output */}
        <div className="w-full min-h-[44px] px-4 py-2 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-center">
          {transcript ? (
            <span className="text-sm font-bold text-blue-300">
              &quot;{transcript}&quot;
            </span>
          ) : interimTranscript ? (
            <span className="text-sm text-white/70 italic animate-pulse">
              &quot;{interimTranscript}...&quot;
            </span>
          ) : isListening ? (
            <span className="text-xs text-white/40 italic">
              Speak now, e.g. &quot;Play The Weeknd&quot;
            </span>
          ) : (
            <span className="text-xs text-white/40">
              Tap the microphone to speak
            </span>
          )}
        </div>

        {/* Error Note if any */}
        {errorMsg && (
          <div className="flex items-start gap-2 p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-left text-rose-300 text-[11px]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick Voice Suggestions & Sample Prompts */}
        <div className="w-full space-y-2 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between text-[11px] text-white/40 font-mono">
            <span>Try saying or tapping:</span>
            <Sparkles className="w-3 h-3 text-blue-400" />
          </div>
          
          <div className="flex flex-wrap gap-1.5 justify-center">
            {sampleVoicePrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSelectPrompt(prompt)}
                className="px-2.5 py-1 rounded-full text-xs bg-white/5 hover:bg-blue-600/20 hover:border-blue-500/40 hover:text-blue-300 border border-white/10 text-white/70 transition-all flex items-center gap-1"
              >
                <Music className="w-3 h-3 opacity-50" />
                <span>{prompt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
