'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Upload, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { speakingAPI } from '../../services/api';

export default function SpeakingTestPage() {
  const [view, setView] = useState('start');
  const [prompt, setPrompt] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  // Generate speaking prompt
  const generatePrompt = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await speakingAPI.getPrompt('general');

      if (response.success !== false) {
        setPrompt(response.prompt || response);
        setView('question');
      } else {
        throw new Error(response.error || 'Failed to generate question');
      }
    } catch (err) {
      console.error('Error generating prompt:', err);
      setError(err.response?.data?.error || err.message || 'Failed to generate question. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Get supported MIME type for the browser
  const getSupportedMimeType = () => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/mpeg',
      'audio/wav'
    ];

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        console.log('Using MIME type:', type);
        return type;
      }
    }

    console.warn('No preferred MIME type supported, using default');
    return 'audio/webm'; // fallback
  };

  // Start recording
  const startRecording = async () => {
    try {
      setError(null);
      
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      streamRef.current = stream;

      // Determine best MIME type
      const mimeType = getSupportedMimeType();
      
      // Create MediaRecorder with optimal settings
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: mimeType,
        audioBitsPerSecond: 128000
      });

      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          console.log('Audio chunk captured:', event.data.size, 'bytes');
        }
      };

      mediaRecorder.onstop = () => {
        console.log('Recording stopped. Total chunks:', audioChunksRef.current.length);
        
        // Create blob from chunks
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        console.log('Audio blob created:', audioBlob.size, 'bytes, type:', audioBlob.type);
        
        setAudioBlob(audioBlob);
        setAudioURL(URL.createObjectURL(audioBlob));
        
        // Cleanup stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      };

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event.error);
        setError('Recording error: ' + event.error.message);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000); // Collect data every second
      
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      console.log('Recording started with MIME type:', mimeType);

    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Failed to access microphone. Please ensure microphone permissions are granted.');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      console.log('Stopping recording...');
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  // Submit for evaluation
  const submitForEvaluation = async () => {
    if (!audioBlob) {
      setError('No audio recording found. Please record your response first.');
      return;
    }

    if (audioBlob.size === 0) {
      setError('Audio recording is empty. Please try recording again.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      console.log('Preparing to submit audio...');
      console.log('Audio blob size:', audioBlob.size, 'bytes');
      console.log('Audio blob type:', audioBlob.type);

      // Determine file extension based on MIME type
      let fileExtension = 'webm';
      if (audioBlob.type.includes('mp4')) fileExtension = 'mp4';
      else if (audioBlob.type.includes('ogg')) fileExtension = 'ogg';
      else if (audioBlob.type.includes('mpeg') || audioBlob.type.includes('mp3')) fileExtension = 'mp3';
      else if (audioBlob.type.includes('wav')) fileExtension = 'wav';
      
      const fileName = `speaking_test_${Date.now()}.${fileExtension}`;
      console.log('File name:', fileName);

      const formData = new FormData();
      formData.append('audio_file', audioBlob, fileName);
      formData.append('prompt_question', prompt.question);
      formData.append('topic', prompt.topic);
      formData.append('difficulty', prompt.difficulty);

      console.log('Submitting to server...');

      const response = await speakingAPI.submitRecording(formData);

      console.log('Response received:', response);

      if (response.success !== false) {
        setResults(response);
        setView('results');
      } else {
        throw new Error(response.error || 'Evaluation failed');
      }

    } catch (err) {
      console.error('Error submitting recording:', err);
      const errorMessage = err.response?.data?.details || 
                          err.response?.data?.error || 
                          err.message || 
                          'Failed to evaluate recording. Please try again.';
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioURL) URL.revokeObjectURL(audioURL);
    };
  }, []);

  // Start view
  if (view === 'start') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #eff6ff, #dbeafe)', padding: '2rem' }}>
        <div style={{ maxWidth: '48rem', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#1e40af', marginBottom: '0.5rem' }}>
              Speaking Test
            </h1>
            <p style={{ color: '#64748b', fontSize: '1.125rem' }}>
              Practice your English speaking skills with AI evaluation
            </p>
          </div>

          <div style={{ background: 'white', borderRadius: '1rem', padding: '3rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '5rem', height: '5rem', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Mic size={40} color="white" />
              </div>
              
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1e293b', marginBottom: '1rem' }}>
                Ready to Begin?
              </h2>
              
              <p style={{ color: '#64748b', marginBottom: '2rem', lineHeight: '1.6' }}>
                You'll receive a speaking prompt and have time to record your response.
                Our AI will evaluate your fluency, vocabulary, grammar, and pronunciation.
              </p>

              <div style={{ background: '#f1f5f9', borderRadius: '0.5rem', padding: '1.5rem', marginBottom: '2rem', textAlign: 'left' }}>
                <h3 style={{ fontWeight: '600', color: '#1e293b', marginBottom: '1rem' }}>Test Instructions:</h3>
                <ul style={{ color: '#64748b', lineHeight: '1.8', paddingLeft: '1.5rem' }}>
                  <li>Read the question carefully</li>
                  <li>Speak clearly for 60-120 seconds</li>
                  <li>Organize your thoughts with examples</li>
                  <li>Review your recording before submitting</li>
                </ul>
              </div>

              {error && (
                <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={20} color="#dc2626" />
                  <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>
                </div>
              )}

              <button
                onClick={generatePrompt}
                disabled={isLoading}
                style={{
                  background: isLoading ? '#94a3b8' : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                  color: 'white',
                  padding: '1rem 2rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  width: '100%'
                }}
                onMouseOver={(e) => !isLoading && (e.target.style.transform = 'translateY(-2px)')}
                onMouseOut={(e) => !isLoading && (e.target.style.transform = 'translateY(0)')}
              >
                {isLoading ? 'Generating Question...' : 'Start Speaking Test'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Question view
  if (view === 'question') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #eff6ff, #dbeafe)', padding: '2rem' }}>
        <div style={{ maxWidth: '56rem', margin: '0 auto' }}>
          <button
            onClick={() => setView('start')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#3b82f6', marginBottom: '1.5rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
          >
            <ArrowLeft size={20} />
            Back
          </button>

          {/* Question Card */}
          <div style={{ background: 'white', borderRadius: '1rem', padding: '2rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ background: '#dbeafe', color: '#1e40af', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '500' }}>
                {prompt.topic}
              </span>
              <span style={{ background: '#fef3c7', color: '#92400e', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '500' }}>
                {prompt.difficulty}
              </span>
            </div>

            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#1e293b', marginBottom: '1.5rem', lineHeight: '1.4' }}>
              {prompt.question}
            </h2>

            <div style={{ background: '#f8fafc', borderRadius: '0.5rem', padding: '1rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', marginBottom: '0.5rem' }}>
                Points to consider:
              </p>
              <ul style={{ color: '#64748b', paddingLeft: '1.5rem', lineHeight: '1.6' }}>
                {prompt.suggested_points.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
              <span>⏱️</span>
              <span>Recommended time: {prompt.time_limit || 90} seconds</span>
            </div>
          </div>

          {/* Recording Controls */}
          <div style={{ background: 'white', borderRadius: '1rem', padding: '2rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            {error && (
              <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={20} color="#dc2626" />
                <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>
              </div>
            )}

            {!isRecording && !audioBlob && (
              <div style={{ textAlign: 'center' }}>
                <button
                  onClick={startRecording}
                  style={{
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                    color: 'white',
                    padding: '1.5rem',
                    borderRadius: '50%',
                    border: 'none',
                    cursor: 'pointer',
                    margin: '0 auto 1rem',
                    display: 'block',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.transform = 'scale(1.1)'}
                  onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                >
                  <Mic size={48} />
                </button>
                <p style={{ color: '#64748b', fontSize: '1.125rem', fontWeight: '500' }}>
                  Click to start recording
                </p>
              </div>
            )}

            {isRecording && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#ef4444', marginBottom: '1rem', animation: 'pulse 1.5s infinite' }}>
                  {formatTime(recordingTime)}
                </div>
                <button
                  onClick={stopRecording}
                  style={{
                    background: '#64748b',
                    color: 'white',
                    padding: '1rem 2rem',
                    borderRadius: '0.5rem',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    margin: '0 auto',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.background = '#475569'}
                  onMouseOut={(e) => e.target.style.background = '#64748b'}
                >
                  <Square size={20} />
                  Stop Recording
                </button>
              </div>
            )}

            {audioBlob && !isRecording && (
              <div>
                <div style={{ background: '#f1f5f9', borderRadius: '0.5rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle size={20} color="#10b981" />
                      <span style={{ fontWeight: '600', color: '#1e293b' }}>Recording Complete</span>
                    </div>
                    <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
                      Duration: {formatTime(recordingTime)}
                    </span>
                  </div>

                  <audio
                    src={audioURL}
                    controls
                    style={{ width: '100%', marginBottom: '1rem' }}
                  />

                  <p style={{ color: '#64748b', fontSize: '0.875rem', textAlign: 'center' }}>
                    Review your recording before submitting
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <button
                    onClick={() => {
                      setAudioBlob(null);
                      setAudioURL(null);
                      setRecordingTime(0);
                    }}
                    style={{
                      background: 'white',
                      color: '#64748b',
                      border: '2px solid #e2e8f0',
                      padding: '1rem',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600'
                    }}
                  >
                    Re-record
                  </button>

                  <button
                    onClick={submitForEvaluation}
                    disabled={isProcessing}
                    style={{
                      background: isProcessing ? '#94a3b8' : 'linear-gradient(135deg, #10b981, #059669)',
                      color: 'white',
                      padding: '1rem',
                      borderRadius: '0.5rem',
                      border: 'none',
                      cursor: isProcessing ? 'not-allowed' : 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    {isProcessing ? (
                      <>
                        <div style={{ width: '1rem', height: '1rem', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <Upload size={20} />
                        Submit for Evaluation
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <style jsx>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Results view
  if (view === 'results' && results) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #eff6ff, #dbeafe)', padding: '2rem' }}>
        <div style={{ maxWidth: '56rem', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#1e40af', marginBottom: '0.5rem' }}>
              Your Speaking Test Results
            </h1>
            <p style={{ color: '#64748b' }}>
              Detailed analysis of your performance
            </p>
          </div>

          {/* Overall Score */}
          <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '1rem', padding: '2rem', marginBottom: '2rem', color: 'white', textAlign: 'center' }}>
            <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem', opacity: 0.9 }}>Overall IELTS Band Score</p>
            <div style={{ fontSize: '4rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              {results.scores.overall.toFixed(1)}
            </div>
            <p style={{ fontSize: '1rem', opacity: 0.9 }}>
              {results.feedback.band_interpretation}
            </p>
          </div>

          {/* Subscores */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { label: 'Fluency & Coherence', score: results.scores.fluency_coherence, icon: '🗣️' },
              { label: 'Vocabulary', score: results.scores.lexical_resource, icon: '📚' },
              { label: 'Grammar', score: results.scores.grammatical_accuracy, icon: '✍️' },
              { label: 'Pronunciation', score: results.scores.pronunciation, icon: '🎯' }
            ].map((item, idx) => (
              <div key={idx} style={{ background: 'white', borderRadius: '0.75rem', padding: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{item.icon}</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#1e40af', marginBottom: '0.25rem' }}>
                  {item.score.toFixed(1)}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: '500' }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          {/* Equivalent Scores */}
          <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1e293b', marginBottom: '1rem' }}>
              Equivalent Scores in Other Tests
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
              <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>TOEFL Speaking</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e40af' }}>{results.scores.toefl_speaking}/30</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>PTE Speaking</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e40af' }}>{results.scores.pte_speaking}/90</div>
              </div>
              <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Duolingo</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e40af' }}>{results.scores.duolingo_conversation}/160</div>
              </div>
            </div>
          </div>

          {/* Feedback Sections */}
          <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
            {/* Strengths */}
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#059669', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={24} />
                Strengths
              </h3>
              <ul style={{ color: '#64748b', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                {results.feedback.strengths.map((strength, idx) => (
                  <li key={idx}>{strength}</li>
                ))}
              </ul>
            </div>

            {/* Areas for Improvement */}
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#f59e0b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={24} />
                Areas for Improvement
              </h3>
              <ul style={{ color: '#64748b', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                {results.feedback.areas_for_improvement.map((area, idx) => (
                  <li key={idx}>{area}</li>
                ))}
              </ul>
            </div>

            {/* Next Steps */}
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#3b82f6', marginBottom: '1rem' }}>
                📝 Next Steps
              </h3>
              <ul style={{ color: '#64748b', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                {results.feedback.next_steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Detailed Feedback */}
          <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1e293b', marginBottom: '1rem' }}>
              Detailed Feedback
            </h3>
            <p style={{ color: '#64748b', lineHeight: '1.8' }}>
              {results.feedback.detailed_feedback}
            </p>
          </div>

          {/* Transcription */}
          <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1e293b', marginBottom: '1rem' }}>
              Your Response (Transcription)
            </h3>
            <div style={{ background: '#f8fafc', borderRadius: '0.5rem', padding: '1rem', borderLeft: '4px solid #3b82f6' }}>
              <p style={{ color: '#475569', lineHeight: '1.8', fontStyle: 'italic' }}>
                "{results.transcription}"
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <button
              onClick={() => {
                setView('start');
                setPrompt(null);
                setAudioBlob(null);
                setAudioURL(null);
                setResults(null);
                setRecordingTime(0);
              }}
              style={{
                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                color: 'white',
                padding: '1rem',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600'
              }}
            >
              Take Another Test
            </button>

            <button
              onClick={() => window.location.href = '/dashboard'}
              style={{
                background: 'white',
                color: '#3b82f6',
                border: '2px solid #3b82f6',
                padding: '1rem',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600'
              }}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}