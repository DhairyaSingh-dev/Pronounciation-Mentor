import React from 'react';

function SentenceDisplay({ sentence }) {
  if (!sentence) {
    return <div className="sentence-display loading">Loading sentence...</div>;
  }

  return (
    <div className="sentence-display">
      <h2 className="sentence-label">Say this sentence:</h2>
      <p className="sentence-text">{sentence.text}</p>
    </div>
  );
}

export default SentenceDisplay;
