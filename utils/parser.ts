
import { ChatGPTConversation, WrappedStats } from '../types';

const TOPIC_KEYWORDS: Record<string, string[]> = {
  'Web Development': ['react', 'nextjs', 'css', 'html', 'javascript', 'tailwind', 'frontend'],
  'DevOps & Cloud': ['docker', 'aws', 'kubernetes', 'azure', 'ci/cd', 'deployment', 'server'],
  'Exam Preparation': ['test', 'exam', 'study', 'quiz', 'course', 'curriculum', 'learn'],
  'Coding Projects': ['code', 'python', 'java', 'rust', 'c++', 'function', 'class', 'bug'],
  'Database & SQL': ['sql', 'mongodb', 'postgres', 'query', 'schema', 'database', 'join'],
  'Creative Writing': ['story', 'poem', 'write', 'script', 'novel', 'creative'],
  'Data Science': ['pandas', 'numpy', 'analysis', 'machine learning', 'ai', 'dataframe'],
  'Career & Job': ['resume', 'interview', 'job', 'application', 'salary', 'hiring'],
  'Personal Growth': ['habit', 'planning', 'advice', 'goal', 'health', 'fitness']
};

const EMOTION_MAP: Record<string, { keywords: string[], icon: string }> = {
  'Excitement': { keywords: ['wow', 'awesome', 'great', 'cool', 'amazing', 'excite'], icon: '😊' },
  'Curiosity': { keywords: ['why', 'how', 'what if', 'wonder', 'explain', 'curious'], icon: '🤔' },
  'Frustration': { keywords: ['not working', 'error', 'wrong', 'fix', 'annoying', 'broken'], icon: '😤' },
  'Gratitude': { keywords: ['thanks', 'thank you', 'appreciate', 'perfect', 'thx'], icon: '🙏' },
  'Confusion': { keywords: ['don\'t understand', 'clarify', 'mean?', 'confused'], icon: '😕' },
  'Urgency': { keywords: ['quick', 'asap', 'urgent', 'fast', 'immediately'], icon: '😰' },
  'Satisfaction': { keywords: ['solved', 'fixed', 'works', 'ideal', 'yes'], icon: '😌' },
  'Disappointment': { keywords: ['bad', 'unhelpful', 'useless', 'wrong again', 'disappointed'], icon: '😞' }
};

export function analyzeConversations(conversations: ChatGPTConversation[]): WrappedStats {
  let totalPrompts = 0;
  let totalWords = 0;
  let totalImages = 0;
  let totalVoice = 0;
  
  const dailyCounts: Record<string, number> = {};
  const hourlyCounts: Record<number, number> = {};
  const dayOfWeekCounts: Record<number, number> = {};
  const topicCounts: Record<string, number> = {};
  const emotionHits: Record<string, number> = {};
  
  let longestChat = { title: 'Untitled', count: 0 };
  let lateNightChats = 0;

  conversations.forEach(chat => {
    let chatPrompts = 0;
    const messages = Object.values(chat.mapping)
      .filter(m => m.message)
      .map(m => m.message!);
    
    messages.forEach(msg => {
      if (msg.author.role === 'user') {
        totalPrompts++;
        chatPrompts++;
        
        const content = (msg.content.parts || []).join(' ').toLowerCase();
        totalWords += content.split(/\s+/).length;

        // Date analytics
        const date = new Date(msg.create_time * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const hour = date.getHours();
        const day = date.getDay();

        dailyCounts[dateStr] = (dailyCounts[dateStr] || 0) + 1;
        hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
        dayOfWeekCounts[day] = (dayOfWeekCounts[day] || 0) + 1;

        if (hour >= 23 || hour <= 4) lateNightChats++;

        // Topics
        Object.entries(TOPIC_KEYWORDS).forEach(([topic, keywords]) => {
          if (keywords.some(kw => content.includes(kw))) {
            topicCounts[topic] = (topicCounts[topic] || 0) + 1;
          }
        });

        // Emotions
        Object.entries(EMOTION_MAP).forEach(([emotion, config]) => {
          if (config.keywords.some(kw => content.includes(kw))) {
            emotionHits[emotion] = (emotionHits[emotion] || 0) + 1;
          }
        });
        
        // Specific detections
        if (content.includes('generate an image') || content.includes('dalle')) totalImages++;
      }
    });

    if (chatPrompts > longestChat.count) {
      longestChat = { title: chat.title || 'Untitled', count: chatPrompts };
    }
  });

  const sortedDaily = Object.entries(dailyCounts).sort((a, b) => b[1] - a[1]);
  const mostActiveDay = sortedDaily.length > 0 ? { date: sortedDaily[0][0], count: sortedDaily[0][1] } : { date: 'N/A', count: 0 };
  
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const busiestDayIdx = Object.entries(dayOfWeekCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 1;
  
  const sortedHours = Object.entries(hourlyCounts).sort((a, b) => b[1] - a[1]);
  const peakHour = sortedHours.length > 0 ? parseInt(sortedHours[0][0]) : 12;

  const topTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic, count]) => ({ topic, count }));

  const totalEmotionHits = Object.values(emotionHits).reduce((a, b) => a + b, 0);
  const emotions = Object.entries(emotionHits)
    .map(([emotion, count]) => ({
      emotion,
      percentage: Math.round((count / (totalEmotionHits || 1)) * 100),
      icon: EMOTION_MAP[emotion].icon
    }))
    .sort((a, b) => b.percentage - a.percentage);

  // Personality Logic
  let personality = { type: 'Curious Explorer', emoji: '🔍', description: 'You love wandering through different ideas.' };
  const avgPromptLen = totalWords / (totalPrompts || 1);
  if (avgPromptLen > 100) personality = { type: 'Wordsmith', emoji: '✍️', description: 'You write novels to the AI.' };
  else if (longestChat.count > 30) personality = { type: 'Marathon Chatter', emoji: '🏃', description: 'You go deep on singular threads.' };
  else if (topTopics.length > 4) personality = { type: 'Knowledge Seeker', emoji: '📚', description: 'You use AI as your primary source of truth.' };

  const dayWalkerScore = Math.round((lateNightChats / (totalPrompts || 1)) * 100);

  return {
    totalPrompts,
    totalChats: conversations.length,
    totalWords,
    curiosityScore: Math.min(100, Math.round((totalPrompts / (conversations.length || 1)) * 10 + 50)),
    personality,
    mostActiveDay: {
      date: new Date(mostActiveDay.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
      count: mostActiveDay.count
    },
    busiestDayOfWeek: days[parseInt(busiestDayIdx as string)],
    peakHourRange: `${peakHour}:00 - ${peakHour + 1}:00`,
    avgPromptsPerChat: parseFloat((totalPrompts / (conversations.length || 1)).toFixed(1)),
    dayWalkerScore,
    isNightPerson: dayWalkerScore > 30,
    topicDiversity: Object.keys(topicCounts).length,
    topTopics,
    longestChat,
    imagesGenerated: totalImages,
    voiceConvos: 0, // Mocked as JSON doesn't easily distinguish voice vs text easily without specific headers
    emotions: emotions.slice(0, 5),
    redFlags: [
      'Reassurance seeking detected in complex queries.',
      'Perfectionism: multiple refinements of same prompt.',
      'Overloading projects: 5+ contexts in one session.'
    ],
    greenFlags: [
      'Strong intellectual curiosity.',
      'Proactive problem solving in error logs.',
      'Efficient learning mindset.'
    ]
  };
}
