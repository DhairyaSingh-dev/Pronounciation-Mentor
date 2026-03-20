import React, { useState, useEffect } from 'react';
import SentenceDisplay from './components/SentenceDisplay';
import RecordButton from './components/RecordButton';
import MicrophonePermission from './components/MicrophonePermission';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import { sentences } from './data/sentences';

function App() {
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [uploadStatus, setUploadStatus] = useState(null); // null, 'uploading', 'success', 'error'
  const [message, setMessage] = useState('');
  
  const {
    isRecording,
    permissionStatus,
    error: recorderError,
    requestPermission,
    startRecording,
    stopRecording,
    cleanup
  } = useAudioRecorder();

  const currentSentence = sentences[currentSentenceIndex];

  // Get next random sentence
  const getNextSentence = () => {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * sentences.length);
    } while (newIndex === currentSentenceIndex && sentences.length > 1);
    setCurrentSentenceIndex(newIndex);
  };

  // Handle mouse down (start recording)
  const handleRecordStart = async () => {
    if (permissionStatus !== 'granted') {
      await requestPermission();
    }
    await startRecording();
  };

  // Handle mouse up (stop recording and upload)
  const handleRecordStop = async () => {
    // Only attempt to stop and upload if we're actually recording
    if (!isRecording) {
      return;
    }
    
    try {
      const wavBlob = await stopRecording();
      await uploadRecording(wavBlob);
    } catch (err) {
      console.error('Error stopping recording:', err);
      setMessage('Error: Failed to process recording');
      setUploadStatus('error');
    }
  };

  // Upload recording to backend
  const uploadRecording = async (audioBlob) => {
    setUploadStatus('uploading');
    setMessage('Uploading recording...');

    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.wav');
      formData.append('sentence_id', currentSentence.id);
      formData.append('sentence_text', currentSentence.text);

      const response = await fetch('/api/recordings', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      console.log('Upload successful:', data);
      
      setMessage('Recording saved successfully!');
      setUploadStatus('success');
      
      // Get next sentence after short delay
      setTimeout(() => {
        getNextSentence();
        setUploadStatus(null);
        setMessage('');
      }, 2000);
      
    } catch (err) {
      console.error('Upload error:', err);
      setMessage('Error: Failed to upload recording');
      setUploadStatus('error');
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Pronunciation Coach</h1>
        <p className="subtitle">Practice your pronunciation</p>
      </header>

      <main className="app-main">
        <MicrophonePermission 
          status={permissionStatus}
          onRequestPermission={requestPermission}
          error={recorderError}
        />

        {permissionStatus === 'granted' && (
          <>
            <SentenceDisplay sentence={currentSentence} />
            
            <RecordButton
              isRecording={isRecording}
              onMouseDown={handleRecordStart}
              onMouseUp={handleRecordStop}
              onTouchStart={handleRecordStart}
              onTouchEnd={handleRecordStop}
              disabled={uploadStatus === 'uploading'}
            />

            {message && (
              <div className={`message ${uploadStatus}`}>
                {message}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
