import React from 'react';

function MicrophonePermission({ status, onRequestPermission, error }) {
  if (status === 'granted') {
    return null; // Don't show anything if permission is granted
  }

  return (
    <div className="microphone-permission">
      {status === 'denied' ? (
        <div className="permission-denied">
          <p className="error-message">{error || 'Microphone access denied.'}</p>
          <p>Please enable microphone access in your browser settings and refresh the page.</p>
        </div>
      ) : (
        <div className="permission-prompt">
          <p>We need access to your microphone to record your pronunciation.</p>
          <button className="permission-button" onClick={onRequestPermission}>
            Enable Microphone
          </button>
        </div>
      )}
    </div>
  );
}

export default MicrophonePermission;
