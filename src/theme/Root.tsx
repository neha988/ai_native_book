/**
 * Docusaurus Root Component
 *
 * This component wraps the entire site with the AnalyticsTracker,
 * enabling automatic tracking of user interactions (page views, scroll depth, etc.)
 *
 * GA4 is configured via the GA4_MEASUREMENT_ID environment variable.
 * If not set, analytics will not load.
 *
 * Also provides global text selection feature (Explain & Talk) on all pages.
 */

import React, { useState } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';
import TextSelectionToolbar from '@site/src/components/TextSelectionToolbar';
import ExplainPanel from '@site/src/components/ExplainPanel';
import TalkPanel from '@site/src/components/TalkPanel';

export default function Root({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'explain' | 'talk' | null>(null);
  const [selectedText, setSelectedText] = useState('');

  const handleExplain = (text: string) => {
    setSelectedText(text);
    setMode('explain');
  };

  const handleTalk = (text: string) => {
    setSelectedText(text);
    setMode('talk');
  };

  const handleClose = () => {
    setMode(null);
    setSelectedText('');
  };

  return (
    <AnalyticsTracker>
      {children}

      {/* Text Selection Toolbar - Available on all pages */}
      <BrowserOnly>
        {() => <TextSelectionToolbar onExplain={handleExplain} onTalk={handleTalk} />}
      </BrowserOnly>

      {/* Panels - Available on all pages */}
      <BrowserOnly>
        {() => (
          <>
            {mode === 'explain' && <ExplainPanel selectedText={selectedText} onClose={handleClose} />}
            {mode === 'talk' && <TalkPanel selectedText={selectedText} onClose={handleClose} />}
          </>
        )}
      </BrowserOnly>
    </AnalyticsTracker>
  );
}
