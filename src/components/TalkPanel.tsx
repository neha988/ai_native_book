import React, { useState, useRef } from 'react';
import { AudioRecorder, playAudioFromBase64 } from '@site/src/lib/audio';

interface TalkPanelProps {
  selectedText: string;
  onClose: () => void;
}

const BACKEND_URL = 'http://localhost:8000';

export default function TalkPanel({ selectedText, onClose }: TalkPanelProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [answer, setAnswer] = useState('');
  const [source, setSource] = useState<string | null>(null);
  const [pageReference, setPageReference] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [panelWidth, setPanelWidth] = useState(450);
  const [isResizing, setIsResizing] = useState(false);
  const audioRecorderRef = useRef<AudioRecorder>(new AudioRecorder());

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  };

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = window.innerWidth - e.clientX;
      setPanelWidth(Math.max(320, Math.min(800, newWidth)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const startRecording = async () => {
    try {
      await audioRecorderRef.current.startRecording();
      setIsRecording(true);
      setTranscription('');
      setAnswer('');
      setSource(null);
      setPageReference(null);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to start recording. Please check microphone permissions.');
    }
  };

  const stopRecording = async () => {
    try {
      setIsRecording(false);
      setIsProcessing(true);

      const audioBlob = await audioRecorderRef.current.stopRecording();

      // Send to backend
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.webm');
      formData.append('selected_text', selectedText);

      const response = await fetch(`${BACKEND_URL}/api/talk`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      setTranscription(data.transcription);
      setAnswer(data.answer);
      setSource(data.source);
      setPageReference(data.pageReference);

      // Play audio response
      if (data.audioResponse) {
        playAudioFromBase64(data.audioResponse);
      }
    } catch (error) {
      console.error('Error processing audio:', error);
      setAnswer('Sorry, an error occurred while processing your voice.');
      setSource('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const getSourceBadge = (sourceType: string) => {
    const styles = {
      selected_text: { bg: '#d1fae5', color: '#065f46' },
      book_search: { bg: '#dbeafe', color: '#1e40af' },
      not_found: { bg: '#f3f4f6', color: '#1f2937' },
      error: { bg: '#fee2e2', color: '#991b1b' },
    };

    const labels = {
      selected_text: 'Selected Text',
      book_search: 'Book Search',
      not_found: 'Not Found',
      error: 'Error',
    };

    const style = styles[sourceType as keyof typeof styles];

    return (
      <span
        style={{
          fontSize: '0.75rem',
          padding: '0.25rem 0.5rem',
          borderRadius: '9999px',
          backgroundColor: style.bg,
          color: style.color,
        }}
      >
        {labels[sourceType as keyof typeof labels]}
      </span>
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: 0,
        top: 'var(--ifm-navbar-height, 60px)',
        height: 'calc(100vh - var(--ifm-navbar-height, 60px))',
        width: `${panelWidth}px`,
        backgroundColor: 'white',
        boxShadow: '-20px 0 25px -5px rgba(0, 0, 0, 0.1), -8px 0 10px -6px rgba(0, 0, 0, 0.1)',
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Resize Handle */}
      <div
        onMouseDown={handleMouseDown}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '6px',
          cursor: 'ew-resize',
          backgroundColor: isResizing ? '#2563eb' : 'transparent',
          transition: 'background-color 0.2s',
          zIndex: 100,
        }}
        onMouseEnter={(e) => {
          if (!isResizing) e.currentTarget.style.backgroundColor = '#e5e7eb';
        }}
        onMouseLeave={(e) => {
          if (!isResizing) e.currentTarget.style.backgroundColor = 'transparent';
        }}
      />

      {/* Header */}
      <div
        style={{
          backgroundColor: '#2563eb',
          color: 'white',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <h2 style={{ fontSize: '1.125rem', fontWeight: '600', margin: 0 }}>AI Voice Assistant</h2>
        <button
          onClick={onClose}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '0.25rem',
            borderRadius: '0.25rem',
            fontSize: '1.25rem',
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
        {/* Waveform Animation */}
        {(isRecording || isProcessing) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '8rem',
              marginBottom: '1rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: '0.25rem',
                alignItems: 'flex-end',
                height: '5rem',
              }}
            >
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: '0.5rem',
                    backgroundColor: '#2563eb',
                    borderRadius: '0.25rem',
                    opacity: isProcessing ? 0.5 : 1,
                    animation: isRecording ? `wave 0.6s ease-in-out infinite ${i * 0.1}s` : 'none',
                    height: '50%',
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Status */}
        {isRecording && (
          <p style={{ textAlign: 'center', color: '#2563eb', fontWeight: '500', marginBottom: '1rem' }}>
            Listening...
          </p>
        )}
        {isProcessing && (
          <p style={{ textAlign: 'center', color: '#2563eb', fontWeight: '500', marginBottom: '1rem' }}>
            Processing...
          </p>
        )}

        {/* Transcription */}
        {transcription && (
          <div style={{ marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
              You asked:
            </p>
            <div
              style={{
                backgroundColor: '#eff6ff',
                padding: '0.75rem',
                borderRadius: '0.5rem',
              }}
            >
              <p style={{ fontSize: '0.875rem', color: '#1f2937', margin: 0 }}>{transcription}</p>
            </div>
          </div>
        )}

        {/* Answer */}
        {answer && (
          <div>
            <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
              Answer:
            </p>
            <div
              style={{
                backgroundColor: '#f3f4f6',
                padding: '0.75rem',
                borderRadius: '0.5rem',
              }}
            >
              <p
                style={{
                  fontSize: '0.875rem',
                  color: '#1f2937',
                  whiteSpace: 'pre-wrap',
                  marginBottom: '0.5rem',
                }}
              >
                {answer}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {source && getSourceBadge(source)}
                {pageReference && (
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    Page {pageReference}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        {!isRecording && !isProcessing && !answer && (
          <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: '2rem' }}>
            <p>Click microphone to start recording, click stop when done</p>
          </div>
        )}
      </div>

      {/* Selected Text Preview - Moved above buttons */}
      <div
        style={{
          backgroundColor: '#eff6ff',
          padding: '0.75rem 1rem',
          borderTop: '1px solid #e5e7eb',
        }}
      >
        <p style={{ fontSize: '0.75rem', color: '#1e40af', marginBottom: '0.25rem', fontWeight: '500' }}>
          Selected Text:
        </p>
        <p
          style={{
            fontSize: '0.875rem',
            color: '#1e3a8a',
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {selectedText}
        </p>
      </div>

      {/* Voice Buttons - Increased height */}
      <div style={{ padding: '1.5rem', borderTop: '1px solid #e5e7eb', backgroundColor: 'white' }}>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            style={{
              flex: 1,
              height: '4rem',
              borderRadius: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isRecording ? '#dc2626' : '#2563eb',
              color: 'white',
              border: 'none',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              opacity: isProcessing ? 0.5 : 1,
              fontSize: '1rem',
              fontWeight: '500',
            }}
            onMouseEnter={(e) => {
              if (!isProcessing) {
                e.currentTarget.style.backgroundColor = isRecording ? '#b91c1c' : '#1d4ed8';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = isRecording ? '#dc2626' : '#2563eb';
            }}
          >
            {isRecording ? (
              <>
                <span style={{ marginRight: '0.5rem', fontSize: '1.5rem' }}>⏹</span>
                Stop
              </>
            ) : (
              <>
                <span style={{ marginRight: '0.5rem', fontSize: '1.5rem' }}>🎤</span>
                Record
              </>
            )}
          </button>
        </div>
        <p style={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center', marginTop: '0.75rem', marginBottom: 0 }}>
          {isRecording ? 'Click stop when you\'re done speaking' : 'Click to start voice recording'}
        </p>
      </div>

      <style>{`
        @keyframes wave {
          0%, 100% { height: 30%; }
          50% { height: 100%; }
        }
      `}</style>
    </div>
  );
}
