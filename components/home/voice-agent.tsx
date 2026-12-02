'use client';

import { useState } from 'react';
import { profile } from '@/lib/site';

/** The voice agent is a separate app; it only loads once someone asks for it. */
export function VoiceAgent() {
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <button type="button" className="btn btn-quiet" onClick={() => setStarted(true)}>
        Start the voice agent
      </button>
    );
  }

  return (
    <iframe
      src={profile.voiceAgentUrl}
      title="Voice agent that answers questions about my work"
      allow="microphone; camera"
      className="h-[600px] w-full max-w-[400px] rounded-sm border border-rule bg-deep"
    />
  );
}
