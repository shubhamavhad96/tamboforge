'use client';

import React, { useState, useEffect } from 'react';

// TypeScript declarations for Speech Recognition API
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
  length: number;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'date' | 'select' | 'textarea';
  required: boolean;
  validation?: (value: string | number) => string | null;
  options?: string[];
  placeholder?: string;
  description?: string;
}

interface FormChatProps {
  title?: string;
  description?: string;
  fields: FormField[];
  onSubmit?: (data: Record<string, string | number>) => void;
  onFieldComplete?: (fieldId: string, value: string | number) => void;
  componentId?: string;
}

export default function FormChat({
  title = "Contact Form",
  description = "Let's fill out your contact information step by step",
  fields = [],
  onSubmit,
  onFieldComplete,
  componentId
}: FormChatProps) {
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);
  const [formData, setFormData] = useState<Record<string, string | number>>({});
  const [fieldConfidence, setFieldConfidence] = useState<Record<string, number>>({});
  const [isComplete, setIsComplete] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{
    id: string;
    type: 'bot' | 'user';
    message: string;
    timestamp: Date;
  }>>([]);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  const currentField = fields[currentFieldIndex];
  const completedFields = Object.keys(formData).length;
  const totalFields = fields.length;
  const progress = totalFields > 0 ? (completedFields / totalFields) * 100 : 0;

  const handleFieldSubmit = (value: string | number) => {
    if (!currentField) return;

    const validationError = validateField(currentField, value);
    const confidence = calculateConfidence(currentField, value);

    // Add user message
    setChatMessages(prev => [...prev, {
      id: `user-${Date.now()}-${Math.random()}`,
      type: 'user',
      message: value.toString(),
      timestamp: new Date()
    }]);

    if (validationError) {
      // Add bot error message
      setChatMessages(prev => [...prev, {
        id: `bot-error-${Date.now()}-${Math.random()}`,
        type: 'bot',
        message: `I'm sorry, ${validationError.toLowerCase()}. Please try again:`,
        timestamp: new Date()
      }]);
      return;
    }

    // Update form data
    const newFormData = { ...formData, [currentField.id]: value };
    setFormData(newFormData);
    setFieldConfidence(prev => ({ ...prev, [currentField.id]: confidence }));

    // Call field complete callback
    onFieldComplete?.(currentField.id, value);

    // Move to next field or complete form
    if (currentFieldIndex < fields.length - 1) {
      const nextField = fields[currentFieldIndex + 1];
      setCurrentFieldIndex(prev => prev + 1);
      
      // Add bot message for next field
      setChatMessages(prev => [...prev, {
        id: `bot-next-${Date.now()}-${Math.random()}`,
        type: 'bot',
        message: `Great! Now let's move to the next field: ${nextField.label}. ${nextField.description || ''}`,
        timestamp: new Date()
      }]);
    } else {
      // Form complete
      setIsComplete(true);
      setChatMessages(prev => [...prev, {
        id: `bot-complete-${Date.now()}-${Math.random()}`,
        type: 'bot',
        message: `Perfect! We've completed all fields. Here's a summary of what we collected:`,
        timestamp: new Date()
      }]);
      
      // Call submit callback
      onSubmit?.(newFormData);
    }
  };


  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        const recognitionInstance = new SpeechRecognition();
        recognitionInstance.continuous = false;
        recognitionInstance.interimResults = false;
        recognitionInstance.lang = 'en-US';
        
        recognitionInstance.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          // Call handleVoiceInput directly without dependency
          if (currentField) {
            const processedValue = processVoiceInput(transcript, currentField);
            handleFieldSubmit(processedValue);
            
            // Add voice message to chat
            setChatMessages(prev => [...prev, {
              id: `voice-${Date.now()}-${Math.random()}`,
              type: 'user',
              message: `🎤 Voice: "${transcript}"`,
              timestamp: new Date()
            }]);
          }
        };
        
        recognitionInstance.onerror = (event) => {
          // Handle common benign errors quietly
          if (event.error === 'no-speech' || event.error === 'aborted' || event.error === 'network') {
            setIsListening(false);
            return;
          }
          // Permission issues: inform user once and disable voice UI
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed' || event.error === 'permission-denied') {
            setIsListening(false);
            setSpeechSupported(false);
            setChatMessages(prev => [...prev, {
              id: `bot-permission-${Date.now()}-${Math.random()}`,
              type: 'bot',
              message: 'Microphone permission denied. You can keep typing, or allow mic access to use voice.',
              timestamp: new Date()
            }]);
            return;
          }
          // Fallback: log as a warning, not an error
          setIsListening(false);
        };
        
        recognitionInstance.onend = () => {
          setIsListening(false);
        };
        
        setRecognition(recognitionInstance);
      }
    }
  }, []); // Empty dependency array to run only once

  // Initialize chat with welcome message
  useEffect(() => {
    if (fields.length > 0 && chatMessages.length === 0) {
      const welcomeMessage = `Hi! I'm here to help you fill out the ${title}. Let's start with the first field: ${currentField?.label}. ${currentField?.description || ''}`;
      setChatMessages([{
        id: `bot-welcome-${Date.now()}-${Math.random()}`,
        type: 'bot',
        message: welcomeMessage,
        timestamp: new Date()
      }]);
    }
  }, [fields, title, currentField, chatMessages.length]);

  const validateField = (field: FormField, value: string | number): string | null => {
    if (field.required && (!value || value.toString().trim() === '')) {
      return `${field.label} is required`;
    }
    
    if (field.validation) {
      return field.validation(value);
    }

    // Basic type validations
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.toString())) {
        return 'Please enter a valid email address';
      }
    }

    if (field.type === 'number' && value) {
      if (isNaN(Number(value))) {
        return 'Please enter a valid number';
      }
    }

    if (field.id === 'phone') {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      const cleanPhone = value.toString().replace(/[\s\-\(\)]/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        return 'Please enter a valid phone number';
      }
    }

    return null;
  };

  const calculateConfidence = (field: FormField, value: string | number): number => {
    if (!value || value.toString().trim() === '') return 0;
    
    let confidence = 50; // Base confidence
    
    // Increase confidence based on field type and content
    if (field.type === 'email' && value.toString().includes('@')) confidence += 30;
    if (field.type === 'number' && !isNaN(Number(value))) confidence += 20;
    if (field.type === 'date' && value.toString().match(/\d{4}-\d{2}-\d{2}/)) confidence += 25;
    if (field.type === 'text' && value.toString().length > 3) confidence += 15;
    if (field.type === 'textarea' && value.toString().length > 10) confidence += 20;
    
    // Check validation
    const validationError = validateField(field, value);
    if (validationError) confidence -= 30;
    
    return Math.min(100, Math.max(0, confidence));
  };

  const resetForm = () => {
    setCurrentFieldIndex(0);
    setFormData({});
    setFieldConfidence({});
    setIsComplete(false);
    setChatMessages([]);
  };

  const processVoiceInput = (transcript: string, field: FormField): string | number => {
    const processed = transcript.trim();
    
    // Process based on field type
    switch (field.type) {
      case 'email':
        // Extract email from voice input
        const emailMatch = processed.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
        return emailMatch ? emailMatch[0] : processed;
      
      case 'number':
        // Extract numbers from voice input
        const numberMatch = processed.match(/\d+/);
        return numberMatch ? parseInt(numberMatch[0]) : 0;
      
      case 'date':
        // Try to parse date from voice input
        const dateMatch = processed.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
        if (dateMatch) {
          const [, month, day, year] = dateMatch;
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        return processed;
      
      default:
        return processed;
    }
  };

  const startVoiceInput = () => {
    if (recognition && !isListening) {
      setIsListening(true);
      recognition.start();
    }
  };

  const stopVoiceInput = () => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600 bg-green-100';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 80) return 'High';
    if (confidence >= 60) return 'Medium';
    return 'Low';
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-2xl border shadow-lg">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600">{description}</p>
        
        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{completedFields}/{totalFields} fields completed</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chat Interface */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Conversation</h3>
          
          {/* Chat Messages */}
          <div className="h-96 overflow-y-auto border rounded-lg p-4 bg-gray-50 space-y-3">
            {chatMessages.map((msg, index) => (
              <div
                key={msg.id}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-800 border'
                  }`}
                >
                  <p className="text-sm">{msg.message}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {msg.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Current Field Input */}
          {!isComplete && currentField && currentField.label && (
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-900">
                  Current Field: {currentField.label}
                  {currentField.required && <span className="text-red-500 ml-1">*</span>}
                </p>
                {currentField.description && (
                  <p className="text-xs text-blue-700 mt-1">{currentField.description}</p>
                )}
              </div>

              {currentField.type === 'select' ? (
                <select
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onChange={(e) => handleFieldSubmit(e.target.value)}
                >
                  <option value="">Select an option...</option>
                  {currentField.options?.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              ) : currentField.type === 'textarea' ? (
                <textarea
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={currentField.placeholder || `Enter ${currentField?.label?.toLowerCase() || 'value'}...`}
                  rows={3}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleFieldSubmit((e.target as HTMLTextAreaElement).value);
                      (e.target as HTMLTextAreaElement).value = '';
                    }
                  }}
                />
              ) : (
                <input
                  type={currentField.type}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={currentField.placeholder || `Enter ${currentField?.label?.toLowerCase() || 'value'}...`}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleFieldSubmit((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                />
              )}

              {/* Voice Input Section */}
              {speechSupported && (
                <div className="border-t pt-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-gray-700">Voice Input:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={startVoiceInput}
                        disabled={isListening}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          isListening 
                            ? 'bg-red-100 text-red-700 cursor-not-allowed' 
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {isListening ? '🎤 Listening...' : '🎤 Start Voice'}
                      </button>
                      {isListening && (
                        <button
                          onClick={stopVoiceInput}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                        >
                          Stop
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    Click &quot;Start Voice&quot; and speak your answer. The AI will process and fill the field automatically.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Completion Actions */}
          {isComplete && (
            <div className="space-y-3">
              <div className="p-4 bg-green-50 rounded-lg text-center">
                <div className="text-green-600 text-lg font-semibold mb-2">
                  🎉 Form Completed Successfully!
                </div>
                <p className="text-sm text-green-700">
                  All fields have been filled out. You can review the summary on the right.
                </p>
              </div>
              <button
                onClick={resetForm}
                className="w-full py-2 px-4 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Start New Form
              </button>
            </div>
          )}
        </div>

        {/* Live Summary Card */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Live Summary</h3>
          
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            {/* Form Data Summary */}
            <div>
              <h4 className="font-medium text-gray-800 mb-3">Collected Data</h4>
              <div className="space-y-2">
                {fields.map((field, index) => {
                  const value = formData[field.id];
                  const confidence = fieldConfidence[field.id] || 0;
                  
                  return (
                    <div key={field.id || `field-${index}`} className="flex items-center justify-between p-2 bg-white rounded border">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-700">
                            {field.label}
                          </span>
                          {field.required && <span className="text-red-500 text-xs">*</span>}
                          {value && (
                            <span className={`text-xs px-2 py-1 rounded-full ${getConfidenceColor(confidence)}`}>
                              {getConfidenceLabel(confidence)}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {value ? (
                            <span className="font-mono">{value.toString()}</span>
                          ) : (
                            <span className="text-gray-400 italic">Not filled</span>
                          )}
                        </div>
                      </div>
                      {value && (
                        <div className="ml-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 ${
                                confidence >= 80 ? 'bg-green-500' : 
                                confidence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${confidence}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Overall Progress */}
            <div className="pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                <span className="text-sm text-gray-600">{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Field Confidence Summary */}
            {Object.keys(fieldConfidence).length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <h4 className="font-medium text-gray-800 mb-2">Field Confidence</h4>
                <div className="space-y-1">
                  {Object.entries(fieldConfidence).map(([fieldId, confidence]) => {
                    const field = fields.find(f => f.id === fieldId);
                    return (
                      <div key={fieldId} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">{field?.label}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-1 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 ${
                                confidence >= 80 ? 'bg-green-500' : 
                                confidence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${confidence}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 w-8">{Math.round(confidence)}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
