import React, { useState } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  source?: string;
  pageReference?: number | null;
}

interface ExplainPanelProps {
  selectedText: string;
  onClose: () => void;
}

const BACKEND_URL = 'http://localhost:8000';

export default function ExplainPanel({ selectedText, onClose }: ExplainPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [panelWidth, setPanelWidth] = useState(450);
  const [isResizing, setIsResizing] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/explain`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selected_text: selectedText,
          question: input,
        }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.answer,
        source: data.source,
        pageReference: data.pageReference,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, an error occurred. Please try again.',
          source: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getSourceBadge = (source?: string) => {
    if (!source) return null;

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

    const style = styles[source as keyof typeof styles];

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
        {labels[source as keyof typeof labels]}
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
        <h2 style={{ fontSize: '1.125rem', fontWeight: '600', margin: 0 }}>AI Assistant</h2>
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

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: '2rem' }}>
            <p>Ask a question about the selected text</p>
          </div>
        )}
        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div
              style={{
                maxWidth: '80%',
                borderRadius: '0.5rem',
                padding: '0.75rem',
                backgroundColor: message.role === 'user' ? '#2563eb' : '#f3f4f6',
                color: message.role === 'user' ? 'white' : '#1f2937',
              }}
            >
              <p style={{ fontSize: '0.875rem', whiteSpace: 'pre-wrap', margin: 0 }}>
                {message.content}
              </p>
              {message.role === 'assistant' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {getSourceBadge(message.source)}
                  {message.pageReference && (
                    <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      Page {message.pageReference}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div
              style={{
                backgroundColor: '#f3f4f6',
                borderRadius: '0.5rem',
                padding: '0.75rem',
              }}
            >
              <div style={{ fontSize: '1.25rem' }}>⏳</div>
            </div>
          </div>
        )}
      </div>

      {/* Selected Text Preview - Moved above input */}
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

      {/* Input - Increased height */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: '1.25rem',
          borderTop: '1px solid #e5e7eb',
          backgroundColor: 'white',
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            disabled={loading}
            rows={3}
            style={{
              flex: 1,
              padding: '0.75rem 1rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              outline: 'none',
              resize: 'none',
              fontFamily: 'inherit',
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = '#2563eb'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
              opacity: loading || !input.trim() ? 0.5 : 1,
              fontSize: '1.25rem',
              height: '3rem',
              minWidth: '3rem',
            }}
            onMouseEnter={(e) => {
              if (!loading && input.trim()) {
                e.currentTarget.style.backgroundColor = '#1d4ed8';
              }
            }}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
          >
            📤
          </button>
        </div>
        <p style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '0.5rem', marginBottom: 0 }}>
          Press Enter to send, Shift+Enter for new line
        </p>
      </form>
    </div>
  );
}
