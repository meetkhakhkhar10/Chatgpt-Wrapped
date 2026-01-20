// Data Definition Constants
const TOPIC_KEYWORDS = {
    'Web Development': ['react', 'nextjs', 'css', 'html', 'javascript', 'tailwind', 'frontend', 'dom'],
    'DevOps & Cloud': ['docker', 'aws', 'kubernetes', 'azure', 'ci/cd', 'deployment', 'server', 'linux'],
    'Exam Preparation': ['test', 'exam', 'study', 'quiz', 'course', 'curriculum', 'learn', 'academic'],
    'Coding Projects': ['code', 'python', 'java', 'rust', 'c++', 'function', 'class', 'bug', 'git'],
    'Database & SQL': ['sql', 'mongodb', 'postgres', 'query', 'schema', 'database', 'join'],
    'Creative Writing': ['story', 'poem', 'write', 'script', 'novel', 'creative', 'fiction'],
    'Data Science': ['pandas', 'numpy', 'analysis', 'machine learning', 'ai', 'dataframe', 'notebook'],
    'Career & Job': ['resume', 'interview', 'job', 'application', 'salary', 'hiring', 'linkedin'],
    'Personal Growth': ['habit', 'planning', 'advice', 'goal', 'health', 'fitness', 'meditation']
};

const EMOTION_MAP = {
    'Excitement': { keywords: ['wow', 'awesome', 'great', 'cool', 'amazing', 'excite', 'love it'], icon: '😊' },
    'Curiosity': { keywords: ['why', 'how', 'what if', 'wonder', 'explain', 'curious', 'details'], icon: '🤔' },
    'Frustration': { keywords: ['not working', 'error', 'wrong', 'fix', 'annoying', 'broken', 'garbage'], icon: '😤' },
    'Gratitude': { keywords: ['thanks', 'thank you', 'appreciate', 'perfect', 'thx', 'helpful'], icon: '🙏' },
    'Confusion': { keywords: ['don\'t understand', 'clarify', 'mean?', 'confused', 'lost'], icon: '😕' },
    'Urgency': { keywords: ['quick', 'asap', 'urgent', 'fast', 'immediately', 'now'], icon: '😰' },
    'Satisfaction': { keywords: ['solved', 'fixed', 'works', 'ideal', 'yes', 'exactly'], icon: '😌' },
    'Disappointment': { keywords: ['bad', 'unhelpful', 'useless', 'wrong again', 'disappointed', 'fail'], icon: '😞' }
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// DOM Elements
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const statusMsg = document.getElementById('status-msg');
const setupView = document.getElementById('setup-view');
const dashboardView = document.getElementById('dashboard-view');

// Event Listeners
dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileSelect);

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'white';
});

dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '';
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
});

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) processFile(file);
}

function processFile(file) {
    if (file.name !== 'conversations.json') {
        showStatus("Please upload conversations.json exactly.", "red");
        return;
    }

    showStatus("Analyzing your history...", "white");
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const json = JSON.parse(e.target.result);
            const stats = analyzeConversations(json);
            renderDashboard(stats);
        } catch (err) {
            console.error(err);
            showStatus("Error parsing file. Is it a valid ChatGPT export?", "red");
        }
    };
    reader.readAsText(file);
}

function showStatus(text, color) {
    statusMsg.innerText = text;
    statusMsg.style.color = color;
}

// Logic Engine
function analyzeConversations(conversations) {
    let totalPrompts = 0;
    let totalWords = 0;
    let totalImages = 0;
    
    const dailyCounts = {};
    const hourlyCounts = {};
    const dayOfWeekCounts = {};
    const topicCounts = {};
    const emotionHits = {};
    
    let longestChat = { title: 'Untitled', count: 0 };
    let lateNightChats = 0;

    conversations.forEach(chat => {
        let chatPrompts = 0;
        const messages = Object.values(chat.mapping)
            .filter(m => m.message)
            .map(m => m.message);
        
        messages.forEach(msg => {
            if (msg.author.role === 'user') {
                totalPrompts++;
                chatPrompts++;
                
                const parts = msg.content.parts || [];
                const content = parts.filter(p => typeof p === 'string').join(' ').toLowerCase();
                totalWords += content.split(/\s+/).length;

                const date = new Date(msg.create_time * 1000);
                const dateStr = date.toISOString().split('T')[0];
                const hour = date.getHours();
                const day = date.getDay();

                dailyCounts[dateStr] = (dailyCounts[dateStr] || 0) + 1;
                hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
                dayOfWeekCounts[day] = (dayOfWeekCounts[day] || 0) + 1;

                if (hour >= 23 || hour <= 4) lateNightChats++;

                // Topic Detection
                for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
                    if (keywords.some(kw => content.includes(kw))) {
                        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
                    }
                }

                // Emotion Detection
                for (const [emotion, config] of Object.entries(EMOTION_MAP)) {
                    if (config.keywords.some(kw => content.includes(kw))) {
                        emotionHits[emotion] = (emotionHits[emotion] || 0) + 1;
                    }
                }
                
                if (content.includes('generate an image') || content.includes('dalle') || content.includes('draw')) {
                    totalImages++;
                }
            }
        });

        if (chatPrompts > longestChat.count) {
            longestChat = { title: chat.title || 'Untitled', count: chatPrompts };
        }
    });

    const sortedDaily = Object.entries(dailyCounts).sort((a, b) => b[1] - a[1]);
    const mostActiveDay = sortedDaily.length > 0 ? { date: sortedDaily[0][0], count: sortedDaily[0][1] } : { date: 'N/A', count: 0 };
    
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

    // Personality Engine
    let personality = { type: 'Curious Explorer', emoji: '🔍', description: 'You love wandering through different ideas.' };
    const avgPromptLen = totalWords / (totalPrompts || 1);
    
    if (avgPromptLen > 100) {
        personality = { type: 'Wordsmith', emoji: '✍️', description: 'You write novels to the AI.' };
    } else if (longestChat.count > 30) {
        personality = { type: 'Marathon Chatter', emoji: '🏃', description: 'You go deep on singular threads.' };
    } else if (topTopics.length > 4) {
        personality = { type: 'Knowledge Seeker', emoji: '📚', description: 'You use AI as your primary source of truth.' };
    }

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
        busiestDayOfWeek: DAYS[parseInt(busiestDayIdx)],
        peakHourRange: `${peakHour}:00 - ${peakHour + 1}:00`,
        avgPromptsPerChat: parseFloat((totalPrompts / (conversations.length || 1)).toFixed(1)),
        dayWalkerScore,
        isNightPerson: dayWalkerScore > 30,
        topicDiversity: Object.keys(topicCounts).length,
        topTopics,
        longestChat,
        imagesGenerated: totalImages,
        emotions: emotions.slice(0, 5)
    };
}

// UI Renderer
function renderDashboard(data) {
    // Switch views
    setupView.classList.add('hidden');
    dashboardView.classList.remove('hidden');

    // Header
    document.getElementById('personality-type').innerText = data.personality.type.toUpperCase();
    document.getElementById('personality-desc').innerText = `${data.personality.emoji} ${data.personality.description}`;

    // Stats Grid
    const coreStats = document.getElementById('core-stats');
    coreStats.innerHTML = `
        <div class="stat-card">
            <div class="stat-emoji">💬</div>
            <p class="stat-label">YOU SENT</p>
            <h3 class="stat-value">${data.totalPrompts.toLocaleString()}</h3>
            <p class="stat-desc">Total prompts in 2025</p>
        </div>
        <div class="stat-card">
            <div class="stat-emoji">🧐</div>
            <p class="stat-label">CURIOSITY SCORE</p>
            <h3 class="stat-value">${data.curiosityScore}/100</h3>
            <p class="stat-desc">Inquiry density</p>
        </div>
        <div class="stat-card">
            <div class="stat-emoji">📑</div>
            <p class="stat-label">CHATS</p>
            <h3 class="stat-value">${data.totalChats.toLocaleString()}</h3>
            <p class="stat-desc">Sessions started</p>
        </div>
        <div class="stat-card">
            <div class="stat-emoji">⌨️</div>
            <p class="stat-label">WORDS TYPED</p>
            <h3 class="stat-value">${data.totalWords > 1000000 ? (data.totalWords/1000000).toFixed(1) + 'M' : data.totalWords.toLocaleString()}</h3>
            <p class="stat-desc">A library of thoughts</p>
        </div>
    `;

    // Activity Peak
    document.getElementById('active-day-val').innerText = data.mostActiveDay.date;
    document.getElementById('active-day-count').innerText = `${data.mostActiveDay.count} prompts sent`;
    document.getElementById('busiest-dow').innerText = data.busiestDayOfWeek;
    document.getElementById('peak-hour').innerText = data.peakHourRange;

    // Day Walker
    document.getElementById('walker-score').innerText = `${data.dayWalkerScore}%`;
    document.getElementById('score-circle').style.strokeDasharray = `${data.dayWalkerScore}, 100`;
    document.getElementById('walker-label').innerText = data.isNightPerson ? "🌙 Night Person" : "☀️ Day Person";

    // Topics
    document.getElementById('topic-diversity').innerText = data.topicDiversity;
    const topicsList = document.getElementById('topics-list');
    topicsList.innerHTML = '';
    const maxTopic = data.topTopics[0]?.count || 1;
    data.topTopics.forEach((t, i) => {
        const pct = (t.count / maxTopic) * 100;
        topicsList.innerHTML += `
            <div class="topic-row">
                <div class="topic-info">
                    <span>#${i+1} ${t.topic}</span>
                    <span class="muted">${t.count} prompts</span>
                </div>
                <div class="progress-bg">
                    <div class="progress-fill" style="width: ${pct}%"></div>
                </div>
            </div>
        `;
    });

    // Emotions
    const emoGrid = document.getElementById('emotions-grid');
    emoGrid.innerHTML = '';
    data.emotions.slice(0, 4).forEach(emo => {
        emoGrid.innerHTML += `
            <div class="emotion-card">
                <div class="emo-icon">${emo.icon}</div>
                <span class="emo-val">${emo.percentage}%</span>
                <span class="emo-label">${emo.emotion}</span>
            </div>
        `;
    });

    // Thread Info
    document.getElementById('longest-title').innerText = `"${data.longestChat.title}"`;
    document.getElementById('longest-count').innerText = `${data.longestChat.count} MESSAGES`;
    document.getElementById('img-count').innerText = data.imagesGenerated;
    document.getElementById('voice-count').innerText = "0"; // Mocked for JSON data constraints

    // Flags
    const redFlags = ["Reassurance seeking", "Perfectionist loops", "Context overloading"];
    const greenFlags = ["Learning mindset", "Intellectual curiosity", "Efficient prompts"];
    
    const rfList = document.getElementById('red-flags-list');
    rfList.innerHTML = '';
    redFlags.forEach(f => rfList.innerHTML += `<li><span class="dot">!</span> ${f}</li>`);
    
    const gfList = document.getElementById('green-flags-list');
    gfList.innerHTML = '';
    greenFlags.forEach(f => gfList.innerHTML += `<li><span class="dot">✓</span> ${f}</li>`);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}