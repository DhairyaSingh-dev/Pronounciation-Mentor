import React from 'react';

function RecordButton({ 
  isRecording, 
  onMouseDown, 
  onMouseUp, 
  onTouchStart, 
  onTouchEnd,
  disabled 
}) {
  return (
    <div className="record-button-container">
      <button
        className={`record-button ${isRecording ? 'recording' : ''}`}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        disabled={disabled}
      >
        <span className="record-icon">
          {isRecording ? '⏹' : '🎤'}
        </span>
        <span className="record-text">
          {isRecording ? 'Release to Stop' : 'Hold to Record'}
        </span>
      </button>
      <p className="record-hint">
        {isRecording ? 'Recording...' : 'Hold the button and speak'}
      </p>
    </div>
  );
}

export default RecordButton;
