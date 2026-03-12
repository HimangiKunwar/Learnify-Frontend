'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Square, 
  RefreshCw, 
  Clock, 
  MessageSquare,
  Lightbulb,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Simple UI Components
const Card = ({ children, className = '' }) => (
  <div className={`card ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className = '' }) => (
  <div className={`card-header ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ children, className = '' }) => (
  <h3 className={`card-title ${className}`}>
    {children}
  </h3>
);

const CardContent = ({ children, className = '' }) => (
  <div className={`card-content ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, disabled = false, variant = 'default', size = 'default', className = '' }) => {
  const variantClass = {
    default: 'btn-primary',
    destructive: 'btn-destructive',
    outline: 'btn-outline',
    secondary: 'btn-secondary'
  }[variant];
  
  const sizeClass = {
    default: '',
    sm: '',
    lg: 'btn-lg'
  }[size];
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`btn ${variantClass} ${sizeClass} ${className}`}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, className = '', variant = 'default' }) => {
  const variantClass = {
    default: 'badge-default',
    outline: 'badge-outline'
  }[variant];
  
  return (
    <span className={`badge ${variantClass} ${className}`}>
      {children}
    </span>
  );
};

const Separator = ({ className = '' }) => (
  <div className={`border-t ${className}`} style={{ margin: '1rem 0' }} />
);

const Alert = ({ children, variant = 'default', className = '' }) => {
  const variantClass = {
    default: 'alert-default',
    destructive: 'alert-destructive'
  }[variant];
  
  return (
    <div className={`alert ${variantClass} ${className}`}>
      {children}
    </div>
  );
};

const AlertDescription = ({ children, className = '' }) => (
  <div className={`text-sm ${className}`}>
    {children}
  </div>
);

// Toast function
const toast = {
  success: (message) => {
    // Simple console log for now, you can implement a proper toast later
    console.log('✅ Success:', message);
  },
  error: (message) => {
    console.log('❌ Error:', message);
  }
};

const HuggingFaceSpeakingTest = () => {
  console.log('🎯 HuggingFaceSpeakingTest component loaded');
  
  // State management
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [preparationTime, setPreprationTime] = useState(0);
  const [isPreparationPhase, setIsPreparationPhase] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Test configuration
  const [difficulty, setDifficulty] = useState('medium');
  const [topic, setTopic] = useState('general');
  const [questionType, setQuestionType] = useState('single'); // single, ielts, topic-based
  const [ieltsPartNumber, setIeltsPartNumber] = useState(2);
  
  // Refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const preparationTimerRef = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (preparationTimerRef.current) clearInterval(preparationTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // Refresh token function
  const refreshToken = async () => {
    console.log('🔄 Attempting to refresh token...');
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${API_BASE_URL}/api/auth/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh: refreshToken
        })
      });

      if (!response.ok) {
        console.log('❌ Token refresh failed:', response.status);
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      localStorage.setItem('access_token', data.access);
      console.log('✅ Token refreshed successfully');
      return data.access;
    } catch (error) {
      console.error('❌ Token refresh failed:', error);
      // Clear invalid tokens
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('token');
      throw error;
    }
  };

  // Fallback questions
  const getFallbackQuestion = () => {
    const fallbackQuestions = {
      easy: {
        general: {
          question: "Tell me about your daily routine. What do you usually do in the morning?",
          preparation_time: 30,
          response_time: 90,
          tips: ["Speak clearly and at a natural pace", "Use simple present tense", "Include specific details"]
        },
        hobbies: {
          question: "What is your favorite hobby? Why do you enjoy it?",
          preparation_time: 30,
          response_time: 90,
          tips: ["Explain why you like it", "Give examples", "Use descriptive words"]
        }
      },
      medium: {
        general: {
          question: "Describe a memorable experience from your childhood. What made it special?",
          preparation_time: 45,
          response_time: 120,
          tips: ["Use past tense correctly", "Include emotions and feelings", "Provide specific details"]
        },
        hobbies: {
          question: "Talk about a hobby or activity you enjoy in your free time. Why do you find it interesting?",
          preparation_time: 45,
          response_time: 120,
          tips: ["Explain the benefits", "Compare with other activities", "Use varied vocabulary"]
        },
        technology: {
          question: "How has technology changed the way people communicate? Give examples.",
          preparation_time: 45,
          response_time: 120,
          tips: ["Compare past and present", "Give specific examples", "Express your opinion"]
        }
      },
      hard: {
        general: {
          question: "Some people believe that social media has more negative effects than positive ones. What is your opinion?",
          preparation_time: 60,
          response_time: 150,
          tips: ["Present both sides", "Use complex sentence structures", "Support with examples"]
        },
        education: {
          question: "Discuss the advantages and disadvantages of online learning compared to traditional classroom education.",
          preparation_time: 60,
          response_time: 150,
          tips: ["Compare both methods", "Use academic vocabulary", "Provide balanced arguments"]
        }
      }
    };

    const difficultyQuestions = fallbackQuestions[difficulty] || fallbackQuestions.medium;
    const topicQuestions = difficultyQuestions[topic] || difficultyQuestions.general;
    
    return {
      id: Math.floor(Math.random() * 1000),
      topic: topic.charAt(0).toUpperCase() + topic.slice(1),
      difficulty: difficulty,
      question_text: topicQuestions.question,
      question: topicQuestions.question,
      preparation_time: topicQuestions.preparation_time,
      response_time: topicQuestions.response_time,
      tips: topicQuestions.tips
    };
  };

  // Generate question using API with proper auth handling
  const generateQuestion = async () => {
    console.log('🚀 Starting question generation...');
    setIsLoading(true);
    setError(null);
    
    try {
      let token = localStorage.getItem('access_token') || localStorage.getItem('token');
      
      if (!token) {
        console.log('❌ No token found, using fallback');
        throw new Error('No authentication token');
      }

      let response = await fetch(`${API_BASE_URL}/api/questions/speaking/generate-prompt/?difficulty=${difficulty}&topic=${topic}&count=1`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // If unauthorized, try to refresh token
      if (response.status === 401) {
        console.log('🔄 Token expired, attempting refresh...');
        try {
          token = await refreshToken();
          response = await fetch(`${API_BASE_URL}/api/questions/speaking/generate-prompt/?difficulty=${difficulty}&topic=${topic}&count=1`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
        } catch (refreshError) {
          console.log('❌ Token refresh failed, using fallback');
          throw new Error('Authentication failed');
        }
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success && data.questions && data.questions.length > 0) {
        console.log('✅ Question generated successfully');
        setCurrentQuestion(data.questions[0]);
      } else {
        throw new Error('No questions received from API');
      }
    } catch (error) {
      console.log('❌ API failed, using fallback questions');
      console.log('❌ Error:', error.message);
      
      // Use fallback question
      const fallbackQuestion = getFallbackQuestion();
      console.log('📝 Using local fallback questions');
      console.log('📝 Selected fallback prompt:', fallbackQuestion);
      
      setCurrentQuestion(fallbackQuestion);
    }
    
    // Reset states
    setRecordedBlob(null);
    setTestResults(null);
    setRecordingTime(0);
    setPreprationTime(0);
    setIsPreparationPhase(false);
    
    toast.success('Question loaded!');
    setIsLoading(false);
  };

  // Start preparation phase
  const startPreparation = () => {
    if (!currentQuestion) return;
    
    setIsPreparationPhase(true);
    setPreprationTime(currentQuestion.preparation_time || 60);
    
    preparationTimerRef.current = setInterval(() => {
      setPreprationTime(prev => {
        if (prev <= 1) {
          clearInterval(preparationTimerRef.current);
          setIsPreparationPhase(false);
          toast.success('Preparation time is up! You can now start recording.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      audioChunksRef.current = [];
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start recording timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const maxTime = currentQuestion?.response_time || 120;
          if (prev >= maxTime) {
            stopRecording();
            return maxTime;
          }
          return prev + 1;
        });
      }, 1000);
      
      toast.success('Recording started!');
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Failed to start recording. Please check microphone permissions.');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
    
    setIsRecording(false);
    toast.success('Recording stopped!');
  };

  // Play recorded audio
  const playRecording = () => {
    if (!recordedBlob) return;
    
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      const audioUrl = URL.createObjectURL(recordedBlob);
      audioRef.current = new Audio(audioUrl);
      audioRef.current.play();
      setIsPlaying(true);
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
    }
  };

  // Submit recording for evaluation
  const submitRecording = async () => {
    if (!recordedBlob || !currentQuestion) {
      toast.error('Please record your response first');
      return;
    }
    
    setIsLoading(true);
    
    try {
      let token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const formData = new FormData();
      
      // Convert webm to a more compatible format name
      const audioFile = new File([recordedBlob], 'recording.webm', { 
        type: 'audio/webm' 
      });
      
      formData.append('audio_file', audioFile);
      formData.append('prompt_question', currentQuestion.question_text || currentQuestion.question);
      formData.append('topic', topic);
      formData.append('difficulty', difficulty);
      
      let response = await fetch(`${API_BASE_URL}/api/questions/speaking/upload/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      // If unauthorized, try to refresh token
      if (response.status === 401) {
        console.log('🔄 Token expired during upload, attempting refresh...');
        try {
          token = await refreshToken();
          response = await fetch(`${API_BASE_URL}/api/questions/speaking/upload/`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
            body: formData,
          });
        } catch (refreshError) {
          console.log('❌ Token refresh failed during upload');
          toast.error('Authentication failed. Please login again.');
          return;
        }
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setTestResults(data);
        toast.success('Recording evaluated successfully!');
      } else {
        throw new Error(data.error || 'Failed to evaluate recording');
      }
    } catch (error) {
      console.error('Error submitting recording:', error);
      toast.error('Failed to evaluate recording');
    } finally {
      setIsLoading(false);
    }
  };

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get difficulty color
  const getDifficultyColor = (level) => {
    switch (level) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          AI-Powered Speaking Test
        </h1>
        <p className="text-gray-600">
          Practice speaking with AI-generated questions powered by Hugging Face
        </p>
      </div>

      {/* Configuration Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Test Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Question Type */}
            <div>
              <label className="block text-sm font-medium mb-2">Question Type</label>
              <select
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value)}
                className="w-full p-2 border rounded-md"
                disabled={isLoading}
              >
                <option value="single">Single Question</option>
                <option value="ielts">IELTS Style</option>
                <option value="topic-based">Topic-Based</option>
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium mb-2">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full p-2 border rounded-md"
                disabled={isLoading}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            {/* Topic or IELTS Part */}
            <div>
              <label className="block text-sm font-medium mb-2">
                {questionType === 'ielts' ? 'IELTS Part' : 'Topic'}
              </label>
              {questionType === 'ielts' ? (
                <select
                  value={ieltsPartNumber}
                  onChange={(e) => setIeltsPartNumber(parseInt(e.target.value))}
                  className="w-full p-2 border rounded-md"
                  disabled={isLoading}
                >
                  <option value={1}>Part 1 - Personal</option>
                  <option value={2}>Part 2 - Long Turn</option>
                  <option value={3}>Part 3 - Discussion</option>
                </select>
              ) : (
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full p-2 border rounded-md"
                  disabled={isLoading}
                >
                  <option value="general">General</option>
                  <option value="technology">Technology</option>
                  <option value="education">Education</option>
                  <option value="travel">Travel</option>
                  <option value="work">Work</option>
                  <option value="family">Family</option>
                  <option value="hobbies">Hobbies</option>
                  <option value="environment">Environment</option>
                </select>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Button 
              onClick={generateQuestion} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating Question...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Generate New Question
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Question Display */}
      {currentQuestion && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Speaking Question</CardTitle>
              <div className="flex gap-2">
                <Badge className={getDifficultyColor(difficulty)}>
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </Badge>
                {questionType === 'ielts' && (
                  <Badge variant="outline">IELTS Part {ieltsPartNumber}</Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-lg font-medium text-blue-900">
                {currentQuestion.question_text || currentQuestion.question}
              </p>
            </div>

            {/* Question Details */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span>Preparation: {currentQuestion.preparation_time || 60}s</span>
              </div>
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-gray-500" />
                <span>Response: {currentQuestion.response_time || 120}s</span>
              </div>
            </div>

            {/* Follow-up Questions */}
            {currentQuestion.follow_up_questions && currentQuestion.follow_up_questions.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Follow-up Questions:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  {currentQuestion.follow_up_questions.map((question, index) => (
                    <li key={index}>{question}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tips */}
            {currentQuestion.tips && currentQuestion.tips.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Tips:
                </h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  {currentQuestion.tips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recording Controls */}
      {currentQuestion && (
        <Card>
          <CardHeader>
            <CardTitle>Recording Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Preparation Phase */}
            {!isPreparationPhase && preparationTime === 0 && !recordedBlob && (
              <Button 
                onClick={startPreparation}
                className="w-full"
                variant="outline"
              >
                <Clock className="h-4 w-4 mr-2" />
                Start Preparation ({currentQuestion.preparation_time || 60}s)
              </Button>
            )}

            {/* Preparation Timer */}
            {isPreparationPhase && (
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <Clock className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                <p className="text-lg font-semibold text-yellow-800">
                  Preparation Time: {formatTime(preparationTime)}
                </p>
                <p className="text-sm text-yellow-600">
                  Think about your answer. Recording will be available when time is up.
                </p>
              </div>
            )}

            {/* Recording Controls */}
            {!isPreparationPhase && preparationTime === 0 && (
              <div className="space-y-4">
                <div className="flex justify-center gap-4">
                  {!isRecording && !recordedBlob && (
                    <Button onClick={startRecording} size="lg">
                      <Mic className="h-5 w-5 mr-2" />
                      Start Recording
                    </Button>
                  )}

                  {isRecording && (
                    <Button onClick={stopRecording} variant="destructive" size="lg">
                      <Square className="h-5 w-5 mr-2" />
                      Stop Recording
                    </Button>
                  )}

                  {recordedBlob && !isRecording && (
                    <div className="flex gap-2">
                      <Button onClick={playRecording} variant="outline">
                        {isPlaying ? (
                          <>
                            <Pause className="h-4 w-4 mr-2" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 mr-2" />
                            Play Recording
                          </>
                        )}
                      </Button>
                      <Button onClick={startRecording} variant="outline">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Re-record
                      </Button>
                      <Button 
                        onClick={submitRecording} 
                        disabled={isLoading}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Evaluating...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Submit for Evaluation
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Recording Timer */}
                {isRecording && (
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-lg font-semibold text-red-800">
                        Recording: {formatTime(recordingTime)}
                      </span>
                    </div>
                    <p className="text-sm text-red-600">
                      Maximum time: {formatTime(currentQuestion.response_time || 120)}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Test Results */}
      {testResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Evaluation Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Transcription */}
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Transcription:</h4>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-gray-700">{testResults.transcription}</p>
              </div>
            </div>

            {/* Scores */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Scores:</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(testResults.scores).map(([key, value]) => (
                  <div key={key} className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {typeof value === 'number' ? value.toFixed(1) : value}
                    </div>
                    <div className="text-sm text-blue-800 capitalize">
                      {key.replace('_', ' ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Feedback */}
            <div className="space-y-4">
              <Separator />
              
              {/* Strengths */}
              {testResults.feedback.strengths && testResults.feedback.strengths.length > 0 && (
                <div>
                  <h4 className="font-medium text-green-800 mb-2">Strengths:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-green-700">
                    {testResults.feedback.strengths.map((strength, index) => (
                      <li key={index}>{strength}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Areas for Improvement */}
              {testResults.feedback.areas_for_improvement && testResults.feedback.areas_for_improvement.length > 0 && (
                <div>
                  <h4 className="font-medium text-orange-800 mb-2">Areas for Improvement:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-orange-700">
                    {testResults.feedback.areas_for_improvement.map((area, index) => (
                      <li key={index}>{area}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Detailed Feedback */}
              {testResults.feedback.detailed_feedback && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Detailed Feedback:</h4>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-700">{testResults.feedback.detailed_feedback}</p>
                  </div>
                </div>
              )}

              {/* Next Steps */}
              {testResults.feedback.next_steps && testResults.feedback.next_steps.length > 0 && (
                <div>
                  <h4 className="font-medium text-blue-800 mb-2">Next Steps:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
                    {testResults.feedback.next_steps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default HuggingFaceSpeakingTest;