
export interface ChatGPTMessage {
  id: string;
  author: {
    role: 'user' | 'assistant' | 'system' | 'tool';
    name?: string;
  };
  content: {
    content_type: string;
    parts: string[];
  };
  create_time: number;
}

export interface ChatGPTConversation {
  title: string;
  create_time: number;
  mapping: {
    [key: string]: {
      message?: ChatGPTMessage;
    };
  };
}

export interface WrappedStats {
  totalPrompts: number;
  totalChats: number;
  totalWords: number;
  curiosityScore: number;
  personality: {
    type: string;
    emoji: string;
    description: string;
  };
  mostActiveDay: {
    date: string;
    count: number;
  };
  busiestDayOfWeek: string;
  peakHourRange: string;
  avgPromptsPerChat: number;
  dayWalkerScore: number; // % of late night chats
  isNightPerson: boolean;
  topicDiversity: number;
  topTopics: { topic: string; count: number }[];
  longestChat: { title: string; count: number };
  imagesGenerated: number;
  voiceConvos: number;
  emotions: { emotion: string; percentage: number; icon: string }[];
  redFlags: string[];
  greenFlags: string[];
}
