'use client';

import React, { useState, useRef } from 'react';

interface Speaker {
  id: string;
  name: string;
  color: string;
}

interface TranscriptSegment {
  speaker: string;
  text: string;
  timestamp: number;
  confidence: number;
}

interface ActionItem {
  id: string;
  text: string;
  assignee?: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'completed';
}

interface MeetingSummary {
  title: string;
  duration: string;
  participants: string[];
  keyTopics: string[];
  decisions: string[];
  nextSteps: string[];
}

interface VoiceInboxProps {
  title?: string;
  description?: string;
  onTranscriptGenerated?: (transcript: TranscriptSegment[]) => void;
  onActionItemsGenerated?: (actionItems: ActionItem[]) => void;
  onSummaryGenerated?: (summary: MeetingSummary) => void;
  componentId?: string;
}

export default function VoiceInbox({
  title = "Voice Inbox",
  description = "Upload meeting audio to get speaker-labeled transcript, action items, and calendar export",
  onTranscriptGenerated,
  onActionItemsGenerated,
  onSummaryGenerated,
  componentId
}: VoiceInboxProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [, setAudioFile] = useState<File | null>(null);
  const [transcript, setTranscript] = useState<TranscriptSegment[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [summary, setSummary] = useState<MeetingSummary | null>(null);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [currentTab, setCurrentTab] = useState<'transcript' | 'actions' | 'summary'>('transcript');
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock speaker colors
  const speakerColors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('audio/')) {
      setError('Please upload an audio file');
      return;
    }

    // Validate file size (max 100MB)
    if (file.size > 100 * 1024 * 1024) {
      setError('File size must be less than 100MB');
      return;
    }

    setAudioFile(file);
    setError(null);
    await processAudio(file);
  };

  const processAudio = async (_file: File) => {
    setIsProcessing(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate mock transcript with speaker diarization
      const mockTranscript = generateMockTranscript();
      setTranscript(mockTranscript);

      // Generate mock action items
      const mockActionItems = generateMockActionItems();
      setActionItems(mockActionItems);

      // Generate mock summary
      const mockSummary = generateMockSummary();
      setSummary(mockSummary);

      // Extract unique speakers
      const uniqueSpeakers = Array.from(new Set(mockTranscript.map(seg => seg.speaker)))
        .map((speaker, index) => ({
          id: speaker,
          name: `Speaker ${speaker}`,
          color: speakerColors[index % speakerColors.length]
        }));
      setSpeakers(uniqueSpeakers);

      // Call callbacks
      onTranscriptGenerated?.(mockTranscript);
      onActionItemsGenerated?.(mockActionItems);
      onSummaryGenerated?.(mockSummary);

    } catch (err) {
      setError('Failed to process audio file. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const generateMockTranscript = (): TranscriptSegment[] => {
    const mockSegments = [
      { speaker: 'Speaker 1', text: 'Welcome everyone to our quarterly planning meeting. Let\'s start by reviewing our Q3 performance.', timestamp: 0, confidence: 0.95 },
      { speaker: 'Speaker 2', text: 'Thanks for having me. I\'ve prepared the sales dashboard and we\'re seeing a 15% increase in revenue.', timestamp: 15, confidence: 0.92 },
      { speaker: 'Speaker 1', text: 'That\'s excellent news. What about our customer acquisition costs?', timestamp: 45, confidence: 0.88 },
      { speaker: 'Speaker 3', text: 'We\'ve managed to reduce CAC by 20% through our new marketing automation. The ROI is looking very promising.', timestamp: 60, confidence: 0.94 },
      { speaker: 'Speaker 2', text: 'I agree. We should double down on this strategy for Q4. I\'ll prepare a detailed proposal by next Friday.', timestamp: 90, confidence: 0.91 },
      { speaker: 'Speaker 1', text: 'Perfect. Let\'s also discuss the new product launch timeline. Sarah, can you give us an update?', timestamp: 120, confidence: 0.89 },
      { speaker: 'Speaker 4', text: 'We\'re on track for a December launch. The beta testing phase is going well with 95% user satisfaction.', timestamp: 140, confidence: 0.93 },
      { speaker: 'Speaker 1', text: 'Outstanding. Any blockers or concerns we need to address?', timestamp: 170, confidence: 0.87 },
      { speaker: 'Speaker 3', text: 'We need to finalize the pricing strategy. I\'ll schedule a follow-up meeting with the pricing team this week.', timestamp: 190, confidence: 0.90 },
      { speaker: 'Speaker 1', text: 'Great. Let\'s wrap up with action items. I\'ll send out the meeting notes by end of day.', timestamp: 220, confidence: 0.96 }
    ];

    return mockSegments;
  };

  const generateMockActionItems = (): ActionItem[] => {
    return [
      {
        id: '1',
        text: 'Prepare detailed proposal for Q4 marketing strategy',
        assignee: 'Speaker 2',
        dueDate: '2024-01-15',
        priority: 'high',
        status: 'pending'
      },
      {
        id: '2',
        text: 'Schedule follow-up meeting with pricing team',
        assignee: 'Speaker 3',
        dueDate: '2024-01-12',
        priority: 'medium',
        status: 'pending'
      },
      {
        id: '3',
        text: 'Send meeting notes to all participants',
        assignee: 'Speaker 1',
        dueDate: '2024-01-10',
        priority: 'low',
        status: 'completed'
      },
      {
        id: '4',
        text: 'Finalize beta testing report for product launch',
        assignee: 'Speaker 4',
        dueDate: '2024-01-20',
        priority: 'high',
        status: 'in-progress'
      }
    ];
  };

  const generateMockSummary = (): MeetingSummary => {
    return {
      title: 'Q3 Performance Review & Q4 Planning',
      duration: '3 minutes 40 seconds',
      participants: ['Speaker 1', 'Speaker 2', 'Speaker 3', 'Speaker 4'],
      keyTopics: [
        'Q3 Revenue Performance (+15%)',
        'Customer Acquisition Cost Reduction (-20%)',
        'Q4 Marketing Strategy',
        'Product Launch Timeline (December)',
        'Pricing Strategy Finalization'
      ],
      decisions: [
        'Double down on current marketing automation strategy',
        'Proceed with December product launch',
        'Schedule pricing strategy meeting'
      ],
      nextSteps: [
        'Prepare Q4 marketing proposal',
        'Finalize pricing strategy',
        'Complete beta testing report',
        'Distribute meeting notes'
      ]
    };
  };

  const formatTimestamp = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const exportToICS = () => {
    if (!summary) return;

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//VoiceInbox//Meeting Summary//EN
BEGIN:VEVENT
UID:${Date.now()}@voiceinbox.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DURATION:PT3M40S
SUMMARY:${summary.title}
DESCRIPTION:Meeting Summary:\\n\\nKey Topics:\\n${summary.keyTopics.map(topic => `- ${topic}`).join('\\n')}\\n\\nDecisions:\\n${summary.decisions.map(decision => `- ${decision}`).join('\\n')}\\n\\nNext Steps:\\n${summary.nextSteps.map(step => `- ${step}`).join('\\n')}
LOCATION:Voice Inbox Meeting
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${summary.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: 'pending' | 'in-progress' | 'completed') => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-2xl border shadow-lg">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600">{description}</p>
      </div>

      {/* Upload Section */}
      {!transcript.length && (
        <div className="mb-8">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Meeting Audio</h3>
                <p className="text-gray-600 mb-4">
                  Drag and drop your audio file here, or click to browse
                </p>
                <p className="text-sm text-gray-500">
                  Supports MP3, WAV, M4A, and other audio formats (max 100MB)
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isProcessing ? 'Processing...' : 'Choose Audio File'}
              </button>

              {isProcessing && (
                <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              {error && (
                <div className="text-red-600 text-sm mt-2">{error}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results Section */}
      {transcript.length > 0 && (
        <div className="space-y-6">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'transcript', label: 'Transcript', count: transcript.length },
                { id: 'actions', label: 'Action Items', count: actionItems.length },
                { id: 'summary', label: 'Summary', count: summary ? 1 : 0 }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id as 'transcript' | 'actions' | 'summary')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    currentTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                    {tab.count}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="min-h-96">
            {currentTab === 'transcript' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">Speaker-Labeled Transcript</h3>
                  <div className="text-sm text-gray-600">
                    {transcript.length} segments • {formatTimestamp(transcript[transcript.length - 1]?.timestamp || 0)}
                  </div>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {transcript.map((segment, index) => {
                    const speaker = speakers.find(s => s.id === segment.speaker);
                    return (
                      <div key={index} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-shrink-0">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                            style={{ backgroundColor: speaker?.color || '#6B7280' }}
                          >
                            {segment.speaker.split(' ')[1]}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900">
                              {speaker?.name || segment.speaker}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatTimestamp(segment.timestamp)}
                            </span>
                            <span className="text-xs text-gray-400">
                              {Math.round(segment.confidence * 100)}% confidence
                            </span>
                          </div>
                          <p className="text-gray-700">{segment.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {currentTab === 'actions' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">Action Items</h3>
                  <button
                    onClick={exportToICS}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    Export to Calendar
                  </button>
                </div>

                <div className="grid gap-4">
                  {actionItems.map((item) => (
                    <div key={item.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{item.text}</h4>
                        <div className="flex gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                            {item.priority}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        {item.assignee && (
                          <span>👤 {item.assignee}</span>
                        )}
                        {item.dueDate && (
                          <span>📅 Due: {new Date(item.dueDate).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentTab === 'summary' && summary && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">Meeting Summary</h3>
                  <button
                    onClick={exportToICS}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                  >
                    Export to Calendar
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Meeting Details</h4>
                      <div className="space-y-1 text-sm text-blue-800">
                        <div><strong>Title:</strong> {summary.title}</div>
                        <div><strong>Duration:</strong> {summary.duration}</div>
                        <div><strong>Participants:</strong> {summary.participants.join(', ')}</div>
                      </div>
                    </div>

                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Key Topics</h4>
                      <ul className="space-y-1 text-sm text-green-800">
                        {summary.keyTopics.map((topic, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span>•</span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <h4 className="font-medium text-yellow-900 mb-2">Decisions Made</h4>
                      <ul className="space-y-1 text-sm text-yellow-800">
                        {summary.decisions.map((decision, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span>✓</span>
                            <span>{decision}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg">
                      <h4 className="font-medium text-purple-900 mb-2">Next Steps</h4>
                      <ul className="space-y-1 text-sm text-purple-800">
                        {summary.nextSteps.map((step, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span>→</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
