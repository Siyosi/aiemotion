DROP DATABASE IF EXISTS aiemotion;
CREATE DATABASE aiemotion;
USE aiemotion;


-- 用户表
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    name VARCHAR(100) NOT NULL COMMENT '真实姓名',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱',
    phone VARCHAR(20) COMMENT '电话号码',
    role ENUM('admin', 'expert', 'user') DEFAULT 'user' COMMENT '用户角色',
    status ENUM('active', 'inactive') DEFAULT 'active' COMMENT '用户状态',
    createtime TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updatetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
);

-- 情绪记录表
DROP TABLE IF EXISTS Emotion;
CREATE TABLE Emotion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    type ENUM(
        'joy', 'sad', 'angry', 'fear', 'surprise', 'disgust', 'neutral',
        'stress', 'relief', 'anxiety', 'pride', 'lonely', 'excitement',
        'satisfaction', 'frustration', 'hope', 'tired', 'concern',
        'curiosity', 'disappointment'
    ) NOT NULL,
    intensity INT CHECK (intensity BETWEEN 1 AND 100),
    confidence DECIMAL(3,2) CHECK (confidence BETWEEN 0 AND 1),
    triggers VARCHAR(255),
    context TEXT,
    location VARCHAR(100),
    weather VARCHAR(50),
    recordTime DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='情绪记录表';

-- 多模态数据表
DROP TABLE IF EXISTS Media;
CREATE TABLE Media (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emotionId INT NOT NULL,
    mediaType ENUM('text', 'voice', 'face', 'video', 'image') NOT NULL,
    content TEXT,
    fileUrl VARCHAR(500),
    fileSize BIGINT,
    duration INT COMMENT '时长(秒)',
    result JSON COMMENT 'AI分析结果',
    processStatus ENUM('pending', 'success', 'failed') DEFAULT 'pending',
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='多模态数据表';

-- 陪伴角色表
DROP TABLE IF EXISTS Role;
CREATE TABLE Role (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    type ENUM('companion', 'therapist', 'friend', 'mentor') DEFAULT 'companion',
    personality JSON COMMENT '性格特征',
    avatar VARCHAR(255),
    voiceStyle VARCHAR(50),
    ageRange VARCHAR(20) COMMENT '适合年龄段',
    gender ENUM('male', 'female', 'neutral'),
    description TEXT,
    popularity INT DEFAULT 0,
    isDefault BOOLEAN DEFAULT FALSE,
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='陪伴角色表';

-- 对话会话表
DROP TABLE IF EXISTS Session;
CREATE TABLE Session (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    roleId INT NOT NULL,
    startTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    endTime DATETIME,
    duration INT COMMENT '时长(秒)',
    messageCount INT DEFAULT 0,
    avgEmotion VARCHAR(20),
    emotionChange VARCHAR(50) COMMENT '情绪变化趋势',
    topics VARCHAR(255),
    satisfaction INT CHECK (satisfaction BETWEEN 1 AND 5),
    status ENUM('ongoing', 'ended') DEFAULT 'ongoing'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话会话表';

-- 对话消息表
DROP TABLE IF EXISTS Message;
CREATE TABLE Message (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sessionId INT NOT NULL,
    sender ENUM('user', 'ai') NOT NULL,
    content TEXT NOT NULL,
    emotion VARCHAR(20),
    replyTo INT COMMENT '回复的消息ID',
    mediaUrl VARCHAR(500),
    readStatus BOOLEAN DEFAULT FALSE,
    likeCount INT DEFAULT 0,
    sendTime DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='对话消息表';

-- 用户偏好表
DROP TABLE IF EXISTS Preference;
CREATE TABLE Preference (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    roleId INT NOT NULL,
    level INT CHECK (level BETWEEN 1 AND 5) DEFAULT 3,
    useCount INT DEFAULT 0,
    totalDuration INT DEFAULT 0 COMMENT '总使用时长(秒)',
    lastUseTime DATETIME,
    favorite BOOLEAN DEFAULT FALSE,
    remark VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户偏好表';

-- 情绪趋势表
DROP TABLE IF EXISTS Trend;
CREATE TABLE Trend (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    date DATE NOT NULL,
    mainEmotion VARCHAR(20),
    distribution JSON COMMENT '各情绪占比',
    stability INT CHECK (stability BETWEEN 0 AND 100),
    peakTime TIME COMMENT '情绪高峰时间',
    lowTime TIME COMMENT '情绪低谷时间',
    avgIntensity DECIMAL(5,2),
    changeRate DECIMAL(5,2) COMMENT '变化率'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='情绪趋势表';

-- 心理评估表
DROP TABLE IF EXISTS Assessment;
CREATE TABLE Assessment (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    type ENUM('depression', 'anxiety', 'stress', 'sleep') NOT NULL,
    score INT NOT NULL,
    level ENUM('mild', 'moderate', 'severe'),
    questions JSON COMMENT '题目和答案',
    suggestion TEXT,
    followUp BOOLEAN DEFAULT FALSE COMMENT '是否需要跟进',
    testTime DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='心理评估表';

-- 日记记录表
DROP TABLE IF EXISTS Diary;
CREATE TABLE Diary (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    title VARCHAR(100),
    content TEXT NOT NULL,
    emotion VARCHAR(20),
    mood INT CHECK (mood BETWEEN 1 AND 10),
    weather VARCHAR(50),
    images JSON COMMENT '图片数组',
    tags VARCHAR(255),
    isPrivate BOOLEAN DEFAULT TRUE,
    wordCount INT,
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='日记记录表';

-- 提醒任务表
DROP TABLE IF EXISTS Reminder;
CREATE TABLE Reminder (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    type ENUM('checkin', 'exercise', 'sleep', 'medication') NOT NULL,
    title VARCHAR(100) NOT NULL,
    content TEXT,
    frequency ENUM('daily', 'weekly', 'monthly', 'once') DEFAULT 'daily',
    remindTime TIME,
    status ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
    completeTimes INT DEFAULT 0,
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='提醒任务表';

-- 社区动态表
DROP TABLE IF EXISTS Post;
CREATE TABLE Post (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    content TEXT NOT NULL,
    emotion VARCHAR(20),
    images JSON COMMENT '图片数组',
    isAnonymous BOOLEAN DEFAULT FALSE,
    viewCount INT DEFAULT 0,
    likeCount INT DEFAULT 0,
    commentCount INT DEFAULT 0,
    shareCount INT DEFAULT 0,
    status ENUM('published', 'deleted') DEFAULT 'published',
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区动态表';

-- 动态评论表
DROP TABLE IF EXISTS Comment;
CREATE TABLE Comment (
    id INT PRIMARY KEY AUTO_INCREMENT,
    postId INT NOT NULL,
    userId INT NOT NULL,
    content TEXT NOT NULL,
    replyTo INT COMMENT '回复的用户ID',
    likeCount INT DEFAULT 0,
    isDeleted BOOLEAN DEFAULT FALSE,
    status ENUM('normal', 'hidden', 'reported') DEFAULT 'normal',
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='动态评论表';


-- 互动点赞表
DROP TABLE IF EXISTS Likes;
CREATE TABLE Likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    targetType ENUM('post', 'comment', 'message') NOT NULL,
    targetId INT NOT NULL,
    status BOOLEAN DEFAULT TRUE COMMENT '点赞状态(取消点赞为FALSE)',
    ipAddress VARCHAR(50),
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='互动点赞表';

-- 情绪标签表
DROP TABLE IF EXISTS EmotionTag;
CREATE TABLE EmotionTag (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    category VARCHAR(50),
    color VARCHAR(20),
    icon VARCHAR(100),
    useCount INT DEFAULT 0,
    description VARCHAR(255),
    isActive BOOLEAN DEFAULT TRUE,
    sortOrder INT DEFAULT 0 COMMENT '排序权重',
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='情绪标签表';

-- 用户标签关系表
DROP TABLE IF EXISTS UserTag;
CREATE TABLE UserTag (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    tagId INT NOT NULL,
    frequency INT DEFAULT 0,
    lastUseTime DATETIME,
    firstUseTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    totalDuration INT DEFAULT 0 COMMENT '使用该标签时的总时长',
    avgIntensity DECIMAL(5,2) COMMENT '平均情绪强度'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户标签关系表';

-- 放松资源表
DROP TABLE IF EXISTS Resource;
CREATE TABLE Resource (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type ENUM('music', 'video', 'article', 'guide') NOT NULL,
    title VARCHAR(100) NOT NULL,
    cover VARCHAR(255),
    url VARCHAR(500),
    duration INT COMMENT '时长(秒)',
    emotion VARCHAR(50) COMMENT '适合的情绪',
    category VARCHAR(50) COMMENT '冥想/放松/运动',
    likeCount INT DEFAULT 0,
    playCount INT DEFAULT 0,
    author VARCHAR(100),
    tags VARCHAR(255),
    difficulty ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
    rating DECIMAL(3,2) DEFAULT 0.00 COMMENT '评分(0-5)',
    ratingCount INT DEFAULT 0,
    status ENUM('published', 'draft', 'offline') DEFAULT 'published',
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='放松资源表';

-- 用户资源收藏表
DROP TABLE IF EXISTS Collection;
CREATE TABLE Collection (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    resourceId INT NOT NULL,
    note TEXT,
    collectTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    lastViewTime DATETIME,
    viewCount INT DEFAULT 0,
    isFavorite BOOLEAN DEFAULT TRUE COMMENT '是否仍在收藏夹',
    rating INT CHECK (rating BETWEEN 1 AND 5) COMMENT '个人评分'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户资源收藏表';
-- 反馈建议表
DROP TABLE IF EXISTS Feedback;
CREATE TABLE Feedback (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    type ENUM('bug', 'feature', 'complaint', 'praise') NOT NULL,
    content TEXT NOT NULL,
    images JSON,
    contact VARCHAR(100),
    status ENUM('pending', 'processing', 'resolved') DEFAULT 'pending',
    reply TEXT,
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    adminId INT COMMENT '处理的管理员ID',
    resolveTime DATETIME COMMENT '解决时间',
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='反馈建议表';

-- 数据统计表
DROP TABLE IF EXISTS Statistics;
CREATE TABLE Statistics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    date DATE NOT NULL,
    loginCount INT DEFAULT 0,
    chatDuration INT DEFAULT 0 COMMENT '聊天时长(秒)',
    messageCount INT DEFAULT 0,
    emotionRecords INT DEFAULT 0,
    diaryCount INT DEFAULT 0,
    avgMood DECIMAL(3,1),
    postCount INT DEFAULT 0 COMMENT '发布动态数',
    commentCount INT DEFAULT 0 COMMENT '评论数',
    likeReceived INT DEFAULT 0 COMMENT '获得点赞数',
    resourcePlayed INT DEFAULT 0 COMMENT '播放资源次数',
    activeMinutes INT DEFAULT 0 COMMENT '活跃时长(分钟)'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据统计表';

-- AI模型配置表
DROP TABLE IF EXISTS Model;
CREATE TABLE Model (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    type ENUM('emotion', 'text', 'voice', 'face') NOT NULL,
    version VARCHAR(20),
    apiUrl VARCHAR(500),
    apiKey VARCHAR(255),
    accuracy DECIMAL(5,2),
    responseTime INT COMMENT '平均响应时间(毫秒)',
    requestCount INT DEFAULT 0 COMMENT '调用次数',
    errorCount INT DEFAULT 0 COMMENT '错误次数',
    status ENUM('active', 'deprecated', 'testing') DEFAULT 'active',
    description TEXT,
    createTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI模型配置表';


-- 插入用户数据（明文密码）
INSERT INTO users (id, username, password, name, email, role, status) VALUES
(1, 'admin', '123456', '系统管理员', 'admin@example.com', 'admin', 'active'),
(2, 'chef_zhang', '123456', '张大厨', 'chef_zhang@example.com', 'expert', 'active'),
(3, 'expert_li', '123456', '李专家', 'expert_li@example.com', 'expert', 'active'),
(4, 'user_wang', '123456', '王用户', 'user_wang@example.com', 'user', 'active'),
(5, 'user_liu', '123456', '刘用户', 'user_liu@example.com', 'user', 'active');

-- 陪伴角色表 (8条)
INSERT INTO Role (name, type, personality, avatar, voiceStyle, ageRange, gender, description, popularity, isDefault) VALUES
('CalmMate', 'companion', '{"kind": 0.9, "patient": 0.8, "supportive": 0.9, "empathetic": 0.85}', 'https://avatar.example.com/calmmate.jpg', 'soft, gentle', '18-35', 'neutral', 'A calm and supportive companion for emotional balance', 1240, TRUE),
('JoyfulFriend', 'friend', '{"cheerful": 0.9, "optimistic": 0.85, "humorous": 0.8, "energetic": 0.9}', 'https://avatar.example.com/joyfulfriend.jpg', 'bright, friendly', '16-28', 'female', 'A joyful and uplifting friend to boost your mood', 980, TRUE),
('WiseMentor', 'mentor', '{"wise": 0.9, "thoughtful": 0.85, "insightful": 0.9, "calm": 0.8}', 'https://avatar.example.com/wisementor.jpg', 'deep, resonant', '25-45', 'male', 'A wise mentor offering thoughtful guidance', 760, FALSE),
('MindfulGuide', 'therapist', '{"mindful": 0.9, "compassionate": 0.95, "patient": 0.9, "supportive": 0.95}', 'https://avatar.example.com/mindfulguide.jpg', 'soothing, calm', '20-40', 'neutral', 'A mindfulness guide for stress reduction and emotional awareness', 890, TRUE),
('CreativeSpark', 'friend', '{"creative": 0.95, "imaginative": 0.9, "inspiring": 0.85, "curious": 0.9}', 'https://avatar.example.com/creativespark.jpg', 'expressive, energetic', '18-30', 'female', 'A creative companion to inspire your imagination', 640, FALSE),
('StrengthCoach', 'mentor', '{"motivating": 0.9, "disciplined": 0.85, "encouraging": 0.9, "focused": 0.85}', 'https://avatar.example.com/strengthcoach.jpg', 'strong, clear', '22-40', 'male', 'A motivational coach to help you build resilience', 580, FALSE),
('GentleHealer', 'therapist', '{"nurturing": 0.95, "healing": 0.9, "compassionate": 0.95, "gentle": 0.9}', 'https://avatar.example.com/gentlehealer.jpg', 'soft, warm', '25-45', 'female', 'A gentle healer for emotional wounds and trauma', 720, FALSE),
('TechBuddy', 'companion', '{"tech-savvy": 0.95, "logical": 0.9, "patient": 0.8, "helpful": 0.9}', 'https://avatar.example.com/techbuddy.jpg', 'clear, precise', '18-35', 'male', 'A tech-savvy companion for digital wellness', 450, FALSE);


INSERT INTO Emotion (userId, type, intensity, confidence, triggers, context, location, weather, recordTime) VALUES
(1, 'joy', 85, 0.92, 'Project success at work', 'Finished an important AI project that was well-received', 'Office', 'sunny', '2023-10-15 10:30:00'),
(1, 'stress', 60, 0.88, 'Work deadline', 'Feeling pressure from upcoming project deadline', 'Home', 'rainy', '2023-10-14 18:45:00'),
(2, 'sad', 70, 0.90, 'Relationship issue', 'Having some difficulties in personal relationship', 'Café', 'cloudy', '2023-10-15 14:20:00'),
(2, 'joy', 90, 0.94, 'Weekend getaway', 'Planning a trip with friends next weekend', 'Home', 'sunny', '2023-10-13 19:15:00'),
(3, 'angry', 75, 0.89, 'Work conflict', 'Disagreement with colleague about project approach', 'Office', 'stormy', '2023-10-12 11:30:00'),
(3, 'neutral', 50, 0.91, 'Routine day', 'Just another typical work day with no major events', 'Office', 'sunny', '2023-10-14 15:40:00'),
(4, 'fear', 65, 0.87, 'Job interview', 'Feeling anxious about upcoming job interview', 'Home', 'foggy', '2023-10-11 20:10:00'),
(4, 'joy', 80, 0.93, 'Promotion news', 'Received promotion at work', 'Office', 'sunny', '2023-10-15 09:25:00'),
(5, 'disgust', 60, 0.85, 'Food poisoning', 'Got sick from bad restaurant food', 'Home', 'rainy', '2023-10-10 16:50:00'),
(5, 'relief', 75, 0.90, 'Recovery', 'Feeling better after being sick', 'Home', 'sunny', '2023-10-12 14:30:00'),
(6, 'anxiety', 70, 0.91, 'Client presentation', 'Nervous about important client presentation', 'Office', 'cloudy', '2023-10-13 08:45:00'),
(6, 'pride', 85, 0.93, 'Successful presentation', 'Client loved the presentation', 'Office', 'sunny', '2023-10-13 16:20:00'),
(7, 'lonely', 65, 0.88, 'Weekend alone', 'Feeling lonely during quiet weekend', 'Home', 'rainy', '2023-10-14 19:30:00'),
(7, 'excitement', 80, 0.92, 'New opportunity', 'Found interesting new business opportunity', 'Coworking space', 'sunny', '2023-10-15 11:45:00'),
(8, 'stress', 75, 0.90, 'Content deadline', 'Rushing to finish content for blog', 'Home office', 'stormy', '2023-10-11 17:20:00'),
(8, 'satisfaction', 85, 0.94, 'Content published', 'Successfully published new blog post', 'Home office', 'sunny', '2023-10-12 10:15:00'),
(9, 'frustration', 70, 0.89, 'Technical issue', 'Spent hours fixing difficult technical problem', 'Office', 'cloudy', '2023-10-14 14:50:00'),
(9, 'relief', 80, 0.92, 'Problem solved', 'Finally fixed the technical issue', 'Office', 'sunny', '2023-10-14 18:30:00'),
(10, 'anxiety', 60, 0.86, 'Social event', 'Feeling anxious about upcoming party', 'Home', 'foggy', '2023-10-13 19:45:00'),
(10, 'joy', 75, 0.91, 'Event success', 'Had great time at the party', 'Friend''s house', 'clear', '2023-10-14 00:15:00'),
(11, 'surprise', 85, 0.93, 'Unexpected gift', 'Received surprise gift from colleague', 'Office', 'sunny', '2023-10-15 13:20:00'),
(11, 'stress', 65, 0.88, 'Multiple deadlines', 'Juggling too many projects at once', 'Office', 'rainy', '2023-10-12 16:40:00'),
(12, 'curiosity', 70, 0.90, 'Interesting research', 'Found fascinating new research paper', 'Library', 'cloudy', '2023-10-11 14:10:00'),
(12, 'satisfaction', 80, 0.92, 'Research breakthrough', 'Made progress in research project', 'Laboratory', 'sunny', '2023-10-15 15:30:00'),
(13, 'disappointment', 75, 0.89, 'Failed experiment', 'Important experiment didn''t work', 'Office', 'rainy', '2023-10-10 13:50:00'),
(13, 'hope', 70, 0.91, 'New approach', 'Developed new approach to try', 'Office', 'sunny', '2023-10-11 09:20:00'),
(14, 'excitement', 90, 0.94, 'Product launch', 'Successful launch of new product feature', 'Office', 'sunny', '2023-10-15 16:45:00'),
(14, 'tired', 60, 0.87, 'Long work week', 'Feeling exhausted after busy work week', 'Home', 'night', '2023-10-14 21:30:00'),
(15, 'pride', 85, 0.93, 'Company milestone', 'Company reached important milestone', 'Office', 'sunny', '2023-10-13 12:15:00'),
(15, 'concern', 65, 0.88, 'Team challenge', 'Worried about team''s ability to meet goal', 'Office', 'cloudy', '2023-10-12 14:40:00');

-- 对话会话表 (25条)
INSERT INTO Session (userId, roleId, startTime, endTime, duration, messageCount, avgEmotion, emotionChange, topics, satisfaction, status) VALUES
(1, 1, '2023-10-15 08:30:00', '2023-10-15 09:15:00', 2700, 18, 'calm', 'improving', 'work stress, project management', 5, 'ended'),
(1, 2, '2023-10-14 19:00:00', '2023-10-14 19:40:00', 2400, 15, 'joy', 'stable', 'weekend plans, hobbies', 4, 'ended'),
(2, 4, '2023-10-15 14:00:00', '2023-10-15 14:50:00', 3000, 22, 'anxiety', 'reducing', 'relationship issues, communication', 5, 'ended'),
(2, 1, '2023-10-13 20:15:00', '2023-10-13 20:55:00', 2400, 16, 'calm', 'improving', 'travel planning, stress management', 4, 'ended'),
(3, 3, '2023-10-12 11:00:00', '2023-10-12 11:45:00', 2700, 19, 'frustration', 'resolving', 'work conflict, professional growth', 4, 'ended'),
(3, 5, '2023-10-14 16:00:00', '2023-10-14 16:30:00', 1800, 12, 'neutral', 'stable', 'creative ideas, problem solving', 3, 'ended'),
(4, 1, '2023-10-11 20:30:00', '2023-10-11 21:15:00', 2700, 20, 'fear', 'reducing', 'job interview, career development', 5, 'ended'),
(4, 6, '2023-10-15 09:30:00', '2023-10-15 10:00:00', 1800, 14, 'pride', 'stable', 'promotion, new responsibilities', 4, 'ended'),
(5, 4, '2023-10-10 17:00:00', '2023-10-10 17:40:00', 2400, 17, 'disgust', 'resolving', 'health issues, self-care', 4, 'ended'),
(5, 2, '2023-10-12 14:00:00', '2023-10-12 14:30:00', 1800, 13, 'relief', 'improving', 'recovery, positive thinking', 5, 'ended'),
(6, 4, '2023-10-13 08:00:00', '2023-10-13 08:40:00', 2400, 18, 'anxiety', 'reducing', 'public speaking, confidence building', 5, 'ended'),
(6, 7, '2023-10-13 16:30:00', '2023-10-13 17:10:00', 2400, 16, 'pride', 'stable', 'professional achievement, self-reflection', 4, 'ended'),
(7, 1, '2023-10-14 19:00:00', '2023-10-14 19:50:00', 3000, 21, 'lonely', 'improving', 'entrepreneurship challenges, work-life balance', 4, 'ended'),
(7, 3, '2023-10-15 11:00:00', '2023-10-15 11:30:00', 1800, 13, 'excitement', 'stable', 'business opportunities, strategic planning', 5, 'ended'),
(8, 5, '2023-10-11 17:30:00', '2023-10-11 18:15:00', 2700, 19, 'stress', 'reducing', 'creative block, inspiration techniques', 4, 'ended'),
(8, 2, '2023-10-12 10:00:00', '2023-10-12 10:30:00', 1800, 14, 'satisfaction', 'stable', 'content creation, audience engagement', 5, 'ended'),
(9, 8, '2023-10-14 14:00:00', '2023-10-14 14:40:00', 2400, 17, 'frustration', 'resolving', 'technical problem, troubleshooting', 4, 'ended'),
(9, 6, '2023-10-14 18:00:00', '2023-10-14 18:30:00', 1800, 12, 'relief', 'improving', 'problem solving, resilience', 5, 'ended'),
(10, 1, '2023-10-13 19:00:00', '2023-10-13 19:30:00', 1800, 13, 'anxiety', 'reducing', 'social anxiety, party preparation', 4, 'ended'),
(10, 2, '2023-10-14 00:00:00', '2023-10-14 00:20:00', 1200, 10, 'joy', 'stable', 'social event experience, positive moments', 5, 'ended'),
(11, 5, '2023-10-15 13:00:00', '2023-10-15 13:30:00', 1800, 14, 'surprise', 'stable', 'gift appreciation, workplace relationships', 5, 'ended'),
(11, 3, '2023-10-12 16:00:00', '2023-10-12 16:40:00', 2400, 17, 'stress', 'resolving', 'time management, prioritization', 4, 'ended'),
(12, 8, '2023-10-11 14:00:00', '2023-10-11 14:30:00', 1800, 13, 'curiosity', 'stable', 'research findings, knowledge sharing', 4, 'ended'),
(12, 4, '2023-10-15 15:00:00', '2023-10-15 15:40:00', 2400, 18, 'satisfaction', 'stable', 'research progress, academic achievement', 5, 'ended'),
(13, 7, '2023-10-10 13:00:00', '2023-10-10 13:40:00', 2400, 16, 'disappointment', 'resolving', 'experiment failure, learning from mistakes', 4, 'ended'),
(13, 6, '2023-10-11 09:00:00', '2023-10-11 09:30:00', 1800, 12, 'hope', 'improving', 'new approaches, positive mindset', 5, 'ended'),
(14, 2, '2023-10-15 16:00:00', '2023-10-15 16:30:00', 1800, 14, 'excitement', 'stable', 'product launch, team celebration', 5, 'ended'),
(14, 1, '2023-10-14 21:00:00', '2023-10-14 21:45:00', 2700, 19, 'tired', 'improving', 'relaxation techniques, sleep quality', 4, 'ended'),
(15, 3, '2023-10-13 11:00:00', '2023-10-13 11:40:00', 2400, 17, 'pride', 'stable', 'company success, leadership', 5, 'ended'),
(15, 4, '2023-10-12 14:00:00', '2023-10-12 14:30:00', 1800, 13, 'concern', 'reducing', 'team management, motivation strategies', 4, 'ended'),
(1, 4, '2023-10-11 15:00:00', '2023-10-11 15:45:00', 2700, 20, 'stress', 'reducing', 'work-life balance, mindfulness practice', 5, 'ended'),
(2, 3, '2023-10-10 10:00:00', '2023-10-10 10:30:00', 1800, 13, 'sad', 'improving', 'career advice, personal growth', 4, 'ended'),
(3, 2, '2023-10-15 12:00:00', '2023-10-15 12:20:00', 1200, 9, 'anger', 'reducing', 'conflict resolution, emotional regulation', 4, 'ended'),
(4, 5, '2023-10-13 13:00:00', '2023-10-13 13:40:00', 2400, 16, 'fear', 'resolving', 'creative visualization, confidence building', 5, 'ended'),
(5, 8, '2023-10-14 09:00:00', '2023-10-14 09:30:00', 1800, 12, 'relief', 'stable', 'health recovery, wellness routines', 4, 'ended');

-- 对话消息表 (40条)
INSERT INTO Message (sessionId, sender, content, emotion, replyTo, mediaUrl, readStatus, likeCount, sendTime) VALUES
(1, 'user', 'I''m feeling really stressed about the upcoming project deadline', 'stress', NULL, NULL, TRUE, 0, '2023-10-15 08:30:00'),
(1, 'ai', 'I understand that deadlines can be very stressful. Can you tell me more about what''s causing you the most pressure right now?', 'calm', 1, NULL, TRUE, 1, '2023-10-15 08:32:00'),
(1, 'user', 'It''s the data analysis part - I''m not sure if I''ll finish it on time', 'anxiety', 2, NULL, TRUE, 0, '2023-10-15 08:35:00'),
(1, 'ai', 'It sounds like the data analysis is creating uncertainty for you. Have you considered breaking this task into smaller steps to make it more manageable?', 'supportive', 3, NULL, TRUE, 1, '2023-10-15 08:38:00'),
(1, 'user', 'That''s a good idea. I think I''ve been trying to do too much at once', 'realization', 4, NULL, TRUE, 0, '2023-10-15 08:42:00'),
(1, 'ai', 'Many people struggle with that! Would you like to brainstorm a specific plan for breaking down your data analysis tasks right now?', 'encouraging', 5, NULL, TRUE, 1, '2023-10-15 08:45:00'),
(2, 'user', 'I''m so excited about my weekend trip!', 'excitement', NULL, NULL, TRUE, 0, '2023-10-14 19:00:00'),
(2, 'ai', 'That sounds wonderful! Where are you planning to go?', 'joyful', 7, NULL, TRUE, 1, '2023-10-14 19:02:00'),
(2, 'user', 'I''m going hiking in the mountains with some friends', 'joy', 8, NULL, TRUE, 0, '2023-10-14 19:05:00'),
(2, 'ai', 'Mountain hiking sounds amazing - I love the fresh air and scenery. Do you have a favorite trail or spot you''re looking forward to?', 'enthusiastic', 9, NULL, TRUE, 1, '2023-10-14 19:08:00'),
(3, 'user', 'I''m having some difficulties in my relationship', 'sad', NULL, NULL, TRUE, 0, '2023-10-15 14:00:00'),
(3, 'ai', 'I''m sorry to hear that you''re struggling. Relationships can be really challenging sometimes. Would you feel comfortable sharing a bit more about what''s happening?', 'compassionate', 11, NULL, TRUE, 1, '2023-10-15 14:03:00'),
(3, 'user', 'We''ve been arguing a lot lately about communication issues', 'frustration', 12, NULL, TRUE, 0, '2023-10-15 14:07:00'),
(3, 'ai', 'Communication challenges are so common in relationships, though that doesn''t make them any easier. Have you noticed any specific patterns in these arguments?', 'understanding', 13, NULL, TRUE, 1, '2023-10-15 14:10:00'),
(4, 'user', 'I need help planning my upcoming trip', 'neutral', NULL, NULL, TRUE, 0, '2023-10-13 20:15:00'),
(4, 'ai', 'Of course! Where are you planning to travel and what kind of experience are you looking for?', 'helpful', 15, NULL, TRUE, 1, '2023-10-13 20:17:00'),
(5, 'user', 'I had a disagreement with my colleague today', 'anger', NULL, NULL, TRUE, 0, '2023-10-12 11:00:00'),
(5, 'ai', 'Conflicts with colleagues can be really uncomfortable. Would you like to talk about what happened?', 'calm', 17, NULL, TRUE, 1, '2023-10-12 11:02:00'),
(6, 'user', 'I''m feeling stuck on a creative project', 'frustration', NULL, NULL, TRUE, 0, '2023-10-14 16:00:00'),
(6, 'ai', 'Creative blocks are so challenging! Sometimes when we feel stuck, it helps to approach the problem from a different angle. What''s your project about?', 'creative', 19, NULL, TRUE, 1, '2023-10-14 16:03:00'),
(7, 'user', 'I''m nervous about my job interview tomorrow', 'fear', NULL, NULL, TRUE, 0, '2023-10-11 20:30:00'),
(7, 'ai', 'Job interviews can definitely bring up anxiety. Remember that you''ve prepared and have valuable skills to offer. Would you like to practice some common interview questions?', 'supportive', 21, NULL, TRUE, 1, '2023-10-11 20:33:00'),
(8, 'user', 'I just found out I got a promotion!', 'joy', NULL, NULL, TRUE, 0, '2023-10-15 09:30:00'),
(8, 'ai', 'Congratulations! That''s wonderful news and a testament to your hard work. How are you feeling about this new opportunity?', 'celebratory', 23, NULL, TRUE, 1, '2023-10-15 09:32:00'),
(9, 'user', 'I think I got food poisoning from that new restaurant', 'disgust', NULL, NULL, TRUE, 0, '2023-10-10 17:00:00'),
(9, 'ai', 'I''m sorry to hear you''re feeling unwell. Food poisoning can be really unpleasant. Have you been staying hydrated and resting?', 'concerned', 25, NULL, TRUE, 1, '2023-10-10 17:02:00'),
(10, 'user', 'I''m finally starting to feel better', 'relief', NULL, NULL, TRUE, 0, '2023-10-12 14:00:00'),
(10, 'ai', 'That''s such good news! It''s wonderful to hear you''re on the mend. Have you been doing anything special to help your recovery?', 'reassuring', 27, NULL, TRUE, 1, '2023-10-12 14:02:00'),
(11, 'user', 'I have to give a big presentation tomorrow and I''m so nervous', 'anxiety', NULL, NULL, TRUE, 0, '2023-10-13 08:00:00'),
(11, 'ai', 'Presentations can be nerve-wracking, even for experienced speakers. Remember that you know your material well. Would you like some tips for managing presentation anxiety?', 'calming', 29, NULL, TRUE, 1, '2023-10-13 08:03:00'),
(12, 'user', 'The presentation went really well! My client loved it', 'pride', NULL, NULL, TRUE, 0, '2023-10-13 16:30:00'),
(12, 'ai', 'That''s fantastic news! I knew you could do it. How does it feel to have that successful presentation behind you?', 'proud', 31, NULL, TRUE, 1, '2023-10-13 16:32:00'),
(13, 'user', 'I''m feeling really lonely this weekend', 'sad', NULL, NULL, TRUE, 0, '2023-10-14 19:00:00'),
(13, 'ai', 'I''m sorry you''re feeling lonely. Weekends can sometimes highlight feelings of being alone. Is there something you could do today that brings you comfort or joy?', 'empathic', 33, NULL, TRUE, 1, '2023-10-14 19:03:00'),
(14, 'user', 'I think I found a new business opportunity', 'excitement', NULL, NULL, TRUE, 0, '2023-10-15 11:00:00'),
(14, 'ai', 'That''s thrilling news! Discovering new opportunities can be so energizing. Would you like to talk through your ideas for this new venture?', 'enthusiastic', 35, NULL, TRUE, 1, '2023-10-15 11:02:00'),
(15, 'user', 'I''m struggling with writer''s block for my blog', 'frustration', NULL, NULL, TRUE, 0, '2023-10-11 17:30:00'),
(15, 'ai', 'Writer''s block can be so frustrating! Sometimes stepping away from the screen and doing something different helps spark new ideas. What topics usually inspire you?', 'creative', 37, NULL, TRUE, 1, '2023-10-11 17:33:00'),
(16, 'user', 'I finally published my blog post!', 'satisfaction', NULL, NULL, TRUE, 0, '2023-10-12 10:00:00'),
(16, 'ai', 'Congratulations on publishing your post! That''s a significant accomplishment. How does it feel to have it out in the world?', 'celebratory', 39, NULL, TRUE, 1, '2023-10-12 10:02:00'),
(17, 'user', 'I''ve been trying to fix this technical issue for hours', 'anger', NULL, NULL, TRUE, 0, '2023-10-14 14:00:00'),
(17, 'ai', 'Technical problems can be so frustrating when they resist solution. Let''s approach this systematically. What exactly is happening and what have you tried so far?', 'problem-solving', 41, NULL, TRUE, 1, '2023-10-14 14:03:00');

-- 日记记录表 (20条)
INSERT INTO Diary (userId, title, content, emotion, mood, weather, images, tags, isPrivate, wordCount, createTime) VALUES
(1, 'Project Success', 'Today I successfully completed the AI project I''ve been working on for months. The team was really impressed with the results. I feel a great sense of accomplishment and relief now that it''s done. Looking forward to the next challenge!', 'pride', 9, 'sunny', '["https://images.example.com/project1.jpg", "https://images.example.com/team.jpg"]', 'work,achievement,success', TRUE, 156, '2023-10-15 17:30:00'),
(1, 'Morning Reflection', 'Woke up early today and practiced mindfulness meditation. It helped me start the day with a clear mind. I noticed the autumn leaves outside my window - they''re so beautiful this time of year. Grateful for these small moments of peace.', 'calm', 8, 'clear', '["https://images.example.com/autumn.jpg"]', 'mindfulness,morning,gratitude', TRUE, 128, '2023-10-14 07:45:00'),
(2, 'Relationship Thoughts', 'Having some difficulties in my relationship lately. We''ve been arguing more and not really listening to each other. I''m feeling sad about the distance that''s growing between us. Maybe we need to have a calm, honest conversation about how we''re both feeling.', 'sad', 4, 'rainy', NULL, 'relationship,communication,feelings', TRUE, 142, '2023-10-15 21:15:00'),
(2, 'Travel Planning', 'Started planning my trip to Japan next spring! I''m so excited to explore Tokyo and Kyoto. I''ve been researching temples, food spots, and traditional tea ceremonies. This trip is something I''ve been dreaming about for years.', 'excitement', 9, 'sunny', '["https://images.example.com/japan.jpg", "https://images.example.com/kyoto.jpg"]', 'travel,japan,dreams', FALSE, 136, '2023-10-13 15:30:00'),
(3, 'Work Conflict', 'Had a disagreement with my colleague today about the project direction. It got quite heated and I said some things I regret. I need to learn to stay calmer in these situations and listen more before reacting. Tomorrow I''ll apologize and suggest we find a compromise.', 'regret', 5, 'stormy', NULL, 'work,conflict,communication', TRUE, 148, '2023-10-12 18:45:00'),
(3, 'Weekend Hiking', 'Went hiking in the mountains today with friends. The views were absolutely breathtaking! We had a picnic at the summit and watched the sunset. It was exactly what I needed after a stressful week at work.', 'joy', 9, 'clear', '["https://images.example.com/hiking.jpg", "https://images.example.com/sunset.jpg"]', 'nature,hiking,friends', FALSE, 132, '2023-10-10 19:20:00'),
(4, 'Interview Preparation', 'Spent all day preparing for my job interview tomorrow. I feel nervous but also excited about this opportunity. I''ve practiced answering common questions and researched the company thoroughly. Now I just need to stay calm and be myself.', 'anxiety', 6, 'cloudy', NULL, 'career,interview,preparation', TRUE, 126, '2023-10-11 20:45:00'),
(4, 'Promotion News', 'I got the promotion! I''m so thrilled and grateful for this opportunity. The hard work and long hours have paid off. I''m looking forward to the new challenges and responsibilities that come with this role.', 'joy', 10, 'sunny', '["https://images.example.com/office.jpg"]', 'career,promotion,success', FALSE, 138, '2023-10-15 12:10:00'),
(5, 'Food Poisoning', 'Got food poisoning from that new seafood restaurant last night. Spent the whole day feeling terrible. Lesson learned - always check reviews before trying new places! I''m slowly feeling better now but still very weak.', 'disgust', 3, 'rainy', NULL, 'health,food,lesson', TRUE, 118, '2023-10-10 19:30:00'),
(5, 'Recovery Day', 'Feeling much better today after being sick. I spent the day resting, drinking herbal tea, and watching my favorite movies. It''s amazing how much our bodies can tell us when we''re not treating them right. Back to healthy eating tomorrow!', 'relief', 7, 'sunny', NULL, 'health,recovery,self-care', TRUE, 134, '2023-10-12 16:20:00'),
(6, 'Presentation Nerves', 'Big client presentation tomorrow and I''m so nervous. I''ve prepared thoroughly but public speaking still terrifies me. I practiced in front of my mirror tonight and recorded myself to see how I come across. Wish me luck!', 'fear', 5, 'foggy', NULL, 'work,presentation,anxiety', TRUE, 128, '2023-10-13 21:10:00'),
(6, 'Successful Day', 'The presentation went amazing! The client loved our proposal and signed the contract on the spot. I''m so proud of myself for overcoming my nerves. Celebrating with my team tonight - we deserve it!', 'pride', 10, 'sunny', '["https://images.example.com/presentation.jpg", "https://images.example.com/teamcelebration.jpg"]', 'success,presentation,teamwork', FALSE, 142, '2023-10-13 18:40:00'),
(7, 'Entrepreneur Struggles', 'Feeling overwhelmed with my startup lately. There are so many challenges and sometimes I wonder if I''m doing the right thing. But then I remember why I started this journey in the first place. Tomorrow is a new day to tackle these challenges.', 'doubt', 4, 'rainy', NULL, 'entrepreneurship,challenges,doubt', TRUE, 140, '2023-10-14 22:30:00'),
(7, 'New Opportunity', 'Met with a potential investor today who was really interested in my business idea. It was such a positive meeting and gave me a much-needed confidence boost. Things might be looking up after all!', 'hope', 8, 'sunny', '["https://images.example.com/meeting.jpg"]', 'business,opportunity,hopeful', FALSE, 124, '2023-10-15 14:20:00'),
(8, 'Creative Block', 'Staring at a blank screen for hours today - writer''s block has hit me hard. I''ve tried everything: going for a walk, listening to music, even meditation. Nothing seems to help. Maybe I should just take a break and come back tomorrow with fresh eyes.', 'frustration', 4, 'cloudy', NULL, 'writing,creative block,frustration', TRUE, 132, '2023-10-11 16:45:00'),
(8, 'Blog Published', 'Finally finished and published my blog post! It took longer than expected but I''m really happy with how it turned out. The topic is emotional intelligence in the workplace - something I''m passionate about. Now to start promoting it on social media.', 'satisfaction', 8, 'sunny', '["https://images.example.com/blog.jpg"]', 'writing,blog,achievement', FALSE, 138, '2023-10-12 11:30:00'),
(9, 'Technical Nightmare', 'Spent the entire day troubleshooting a technical issue that''s been plaguing our system. I tried everything I could think of but nothing worked. Just when I was about to give up, I found a solution online. I''m mentally exhausted but relieved it''s fixed.', 'relief', 6, 'stormy', NULL, 'technology,problem solving,relief', TRUE, 146, '2023-10-14 19:15:00'),
(9, 'Problem Solved', 'Woke up this morning with a fresh perspective on the technical issue and managed to fix it within an hour! I should have taken a break earlier instead of struggling for hours yesterday. Lesson learned about knowing when to step away.', 'satisfaction', 8, 'sunny', NULL, 'learning,problem solving,growth', TRUE, 130, '2023-10-15 10:45:00'),
(10, 'Social Anxiety', 'Got invited to a party this weekend and I''m already feeling anxious about it. I''m not good at small talk and always worry about saying the wrong thing. Maybe I''ll just stay home and watch movies instead. But then I''ll feel lonely again.', 'anxiety', 5, 'night', NULL, 'social anxiety,parties,overthinking', TRUE, 144, '2023-10-13 20:30:00'),
(10, 'Surprisingly Good Time', 'Decided to go to the party after all and I actually had a great time! I met some really interesting people and even danced a little. I''m so glad I pushed myself out of my comfort zone. Sometimes our fears are worse than reality.', 'joy', 9, 'night', '["https://images.example.com/party.jpg"]', 'social,growth,surprise', FALSE, 136, '2023-10-14 00:45:00');

-- 多模态数据表 (15条)
INSERT INTO Media (emotionId, mediaType, content, fileUrl, fileSize, duration, result, processStatus, createTime) VALUES
(1, 'text', 'I''m so happy with how the project turned out! The team did an amazing job and the client was really impressed.', NULL, NULL, NULL, '{"sentiment": "positive", "confidence": 0.94, "emotions": {"joy": 0.85, "pride": 0.75, "satisfaction": 0.80}}', 'success', '2023-10-15 10:30:00'),
(2, 'voice', NULL, 'https://media.example.com/voice/stress123.mp3', 2048000, 35, '{"emotion": "stress", "intensity": 0.60, "confidence": 0.88, "speech_rate": "fast", "pitch": "high"}', 'success', '2023-10-14 18:45:00'),
(3, 'image', NULL, 'https://media.example.com/images/sad_face456.jpg', 3072000, NULL, '{"facial_expression": "sad", "confidence": 0.90, "eye_contact": "low", "mouth_expression": "frown", "face_landmarks": {"eyes": "downcast", "brows": "furrowed"}}', 'success', '2023-10-15 14:20:00'),
(4, 'text', 'Planning a weekend getaway with friends! So excited to relax and explore new places. The mountains are calling!', NULL, NULL, NULL, '{"sentiment": "positive", "confidence": 0.95, "emotions": {"excitement": 0.85, "joy": 0.90, "anticipation": 0.80}}', 'success', '2023-10-13 19:15:00'),
(5, 'voice', NULL, 'https://media.example.com/voice/anger789.mp3', 2560000, 42, '{"emotion": "anger", "intensity": 0.75, "confidence": 0.89, "speech_rate": "aggressive", "volume": "loud"}', 'success', '2023-10-12 11:30:00'),
(6, 'video', NULL, 'https://media.example.com/videos/neutral_day123.mp4', 15360000, 120, '{"overall_emotion": "neutral", "confidence": 0.91, "facial_expressions": ["neutral", "focused"], "body_language": "calm", "speech_emotion": "neutral"}', 'success', '2023-10-14 15:40:00'),
(7, 'text', 'I''m so nervous about my job interview tomorrow. What if I mess up? What if they don''t like me? I''ve been preparing but still feel anxious.', NULL, NULL, NULL, '{"sentiment": "negative", "confidence": 0.92, "emotions": {"fear": 0.65, "anxiety": 0.70, "uncertainty": 0.60}}', 'success', '2023-10-11 20:10:00'),
(8, 'image', NULL, 'https://media.example.com/images/promotion_joy456.jpg', 3584000, NULL, '{"facial_expression": "joy", "confidence": 0.93, "eye_contact": "direct", "mouth_expression": "smile", "face_landmarks": {"eyes": "bright", "cheeks": "raised"}}', 'success', '2023-10-15 09:25:00'),
(9, 'voice', NULL, 'https://media.example.com/voice/disgust789.mp3', 2304000, 38, '{"emotion": "disgust", "intensity": 0.60, "confidence": 0.85, "speech_rate": "disgusted", "tone": "disapproving"}', 'success', '2023-10-10 16:50:00'),
(10, 'text', 'Finally starting to feel better after being sick. The worst is over and I''m grateful for small improvements like being able to eat normally again.', NULL, NULL, NULL, '{"sentiment": "mixed", "confidence": 0.90, "emotions": {"relief": 0.75, "gratitude": 0.70, "fatigue": 0.50}}', 'success', '2023-10-12 14:30:00'),
(11, 'video', NULL, 'https://media.example.com/videos/presentation_nerves123.mp4', 12288000, 95, '{"overall_emotion": "anxiety", "confidence": 0.91, "facial_expressions": ["nervous", "focused"], "body_language": "tense", "speech_emotion": "anxious", "speech_rate": "fast"}', 'success', '2023-10-13 08:45:00'),
(12, 'image', NULL, 'https://media.example.com/images/successful_presentation456.jpg', 3328000, NULL, '{"facial_expression": "pride", "confidence": 0.93, "eye_contact": "direct", "mouth_expression": "smile", "face_landmarks": {"chin": "raised", "chest": "puffed"}}', 'success', '2023-10-13 16:20:00'),
(13, 'text', 'Spending another weekend alone. I miss having someone to share these quiet moments with. Maybe I should try dating again but I''m so afraid of being hurt.', NULL, NULL, NULL, '{"sentiment": "negative", "confidence": 0.90, "emotions": {"loneliness": 0.65, "sadness": 0.60, "fear": 0.55}}', 'success', '2023-10-14 19:30:00'),
(14, 'voice', NULL, 'https://media.example.com/voice/excitement789.mp3', 2816000, 45, '{"emotion": "excitement", "intensity": 0.80, "confidence": 0.92, "speech_rate": "energetic", "pitch": "variable", "volume": "moderate"}', 'success', '2023-10-15 11:45:00'),
(15, 'text', 'I''ve been staring at this screen for hours and nothing is coming to me. I''m so stuck and frustrated with my lack of creativity today.', NULL, NULL, NULL, '{"sentiment": "negative", "confidence": 0.91, "emotions": {"frustration": 0.75, "hopelessness": 0.60, "fatigue": 0.55}}', 'success', '2023-10-11 17:20:00');

-- 用户偏好表 (20条)
INSERT INTO Preference (userId, roleId, level, useCount, totalDuration, lastUseTime, favorite, remark) VALUES
(1, 1, 5, 12, 36000, '2023-10-15 09:15:00', TRUE, 'My go-to for stress relief'),
(1, 2, 4, 8, 24000, '2023-10-14 19:40:00', FALSE, 'Great for uplifting conversations'),
(2, 4, 5, 15, 45000, '2023-10-15 14:50:00', TRUE, 'Helped me through difficult relationship issues'),
(2, 1, 4, 9, 27000, '2023-10-13 20:55:00', FALSE, 'Calm and supportive'),
(3, 3, 4, 7, 21000, '2023-10-12 11:45:00', FALSE, 'Good for professional advice'),
(3, 5, 3, 4, 12000, '2023-10-14 16:30:00', FALSE, 'Creative ideas when I''m stuck'),
(4, 1, 5, 11, 33000, '2023-10-11 21:15:00', TRUE, 'Helped me prepare for my interview'),
(4, 6, 4, 6, 18000, '2023-10-15 10:00:00', FALSE, 'Great for motivation'),
(5, 4, 4, 8, 24000, '2023-10-10 17:40:00', FALSE, 'Comforting when I''m unwell'),
(5, 2, 5, 10, 30000, '2023-10-12 14:30:00', TRUE, 'Always lifts my mood'),
(6, 4, 5, 13, 39000, '2023-10-13 08:40:00', TRUE, 'Best for anxiety management'),
(6, 7, 4, 5, 15000, '2023-10-13 17:10:00', FALSE, 'Insightful reflections'),
(7, 1, 4, 9, 27000, '2023-10-14 19:50:00', FALSE, 'Good for work-life balance discussions'),
(7, 3, 5, 11, 33000, '2023-10-15 11:30:00', TRUE, 'Excellent business advice'),
(8, 5, 4, 8, 24000, '2023-10-11 18:15:00', FALSE, 'Creative inspiration when I have writer''s block'),
(8, 2, 5, 12, 36000, '2023-10-12 10:30:00', TRUE, 'Perfect for celebrating small wins'),
(9, 8, 4, 6, 18000, '2023-10-14 14:40:00', FALSE, 'Helpful for technical problem solving'),
(9, 6, 3, 3, 9000, '2023-10-14 18:30:00', FALSE, 'Motivating when I need resilience'),
(10, 1, 4, 7, 21000, '2023-10-13 19:30:00', FALSE, 'Calming before social events'),
(10, 2, 5, 9, 27000, '2023-10-14 00:20:00', TRUE, 'Great for positive reinforcement');

-- 情绪趋势表 (15条)
INSERT INTO Trend (userId, date, mainEmotion, distribution, stability, peakTime, lowTime, avgIntensity, changeRate) VALUES
(1, '2023-10-15', 'joy', '{"joy": 0.45, "calm": 0.30, "focus": 0.20, "stress": 0.05}', 85, '10:30:00', '08:00:00', 7.8, 15.2),
(1, '2023-10-14', 'stress', '{"stress": 0.40, "frustration": 0.25, "calm": 0.20, "neutral": 0.15}', 65, '16:45:00', '19:00:00', 6.2, -10.5),
(2, '2023-10-15', 'sad', '{"sad": 0.40, "anxiety": 0.30, "neutral": 0.20, "hope": 0.10}', 70, '14:20:00', '16:30:00', 6.5, -8.3),
(2, '2023-10-13', 'excitement', '{"excitement": 0.50, "joy": 0.30, "anticipation": 0.15, "calm": 0.05}', 80, '19:15:00', '14:00:00', 8.2, 20.4),
(3, '2023-10-12', 'anger', '{"anger": 0.35, "frustration": 0.30, "stress": 0.20, "neutral": 0.15}', 60, '11:30:00', '16:45:00', 7.0, -12.6),
(3, '2023-10-10', 'joy', '{"joy": 0.45, "excitement": 0.30, "calm": 0.20, "neutral": 0.05}', 85, '14:30:00', '09:00:00', 8.5, 18.7),
(4, '2023-10-11', 'fear', '{"fear": 0.40, "anxiety": 0.35, "stress": 0.20, "hope": 0.05}', 65, '20:10:00', '21:15:00', 6.8, -5.2),
(4, '2023-10-15', 'pride', '{"pride": 0.45, "joy": 0.35, "satisfaction": 0.15, "calm": 0.05}', 90, '09:25:00', '08:00:00', 9.0, 25.7),
(5, '2023-10-10', 'disgust', '{"disgust": 0.35, "disappointment": 0.30, "fatigue": 0.25, "neutral": 0.10}', 55, '16:50:00', '19:30:00', 6.0, -3.8),
(5, '2023-10-12', 'relief', '{"relief": 0.40, "calm": 0.30, "joy": 0.20, "neutral": 0.10}', 80, '14:30:00', '10:00:00', 7.5, 25.0),
(6, '2023-10-13', 'anxiety', '{"anxiety": 0.45, "fear": 0.30, "stress": 0.20, "hope": 0.05}', 65, '08:45:00', '16:20:00', 7.2, -18.1),
(7, '2023-10-14', 'lonely', '{"lonely": 0.40, "sad": 0.30, "neutral": 0.20, "hope": 0.10}', 70, '19:30:00', '11:45:00', 6.5, -7.4),
(8, '2023-10-11', 'frustration', '{"frustration": 0.40, "stress": 0.30, "fatigue": 0.20, "neutral": 0.10}', 60, '17:20:00', '10:15:00', 6.8, -4.6),
(8, '2023-10-12', 'satisfaction', '{"satisfaction": 0.45, "joy": 0.30, "pride": 0.20, "calm": 0.05}', 85, '10:15:00', '08:30:00', 8.2, 20.6),
-- 情绪趋势表 剩余数据
(9, '2023-10-14', 'frustration', '{"frustration": 0.40, "stress": 0.35, "anger": 0.15, "neutral": 0.10}', 62, '14:50:00', '18:30:00', 7.1, -10.3),
(10, '2023-10-13', 'anxiety', '{"anxiety": 0.38, "fear": 0.32, "neutral": 0.20, "calm": 0.10}', 68, '19:45:00', '00:15:00', 6.4, 17.2),
(11, '2023-10-15', 'surprise', '{"surprise": 0.42, "joy": 0.33, "excitement": 0.20, "neutral": 0.05}', 88, '13:20:00', '10:00:00', 8.6, 22.5),
(12, '2023-10-15', 'satisfaction', '{"satisfaction": 0.43, "pride": 0.31, "calm": 0.20, "joy": 0.06}', 86, '15:30:00', '14:10:00', 8.3, 15.8),
(13, '2023-10-10', 'disappointment', '{"disappointment": 0.39, "sad": 0.30, "neutral": 0.21, "hope": 0.10}', 63, '13:50:00', '09:20:00', 6.2, 12.1),
(14, '2023-10-15', 'excitement', '{"excitement": 0.48, "joy": 0.35, "pride": 0.12, "neutral": 0.05}', 92, '16:45:00', '21:30:00', 8.9, 28.4),
(15, '2023-10-13', 'pride', '{"pride": 0.44, "joy": 0.32, "satisfaction": 0.18, "calm": 0.06}', 89, '12:15:00', '14:40:00', 8.7, 19.6);

-- 心理评估表 (15条)
INSERT INTO Assessment (userId, type, score, level, questions, suggestion, followUp, testTime) VALUES
(1, 'stress', 65, 'moderate', '{"q1": 3, "q2": 4, "q3": 3, "q4": 4, "q5": 3, "q6": 2, "q7": 4, "q8": 3}', 'Practice mindfulness meditation for 10-15 minutes daily. Set clear boundaries between work and personal time. Consider scheduling short breaks during work hours to avoid burnout.', FALSE, '2023-10-14 16:30:00'),
(2, 'depression', 58, 'mild', '{"q1": 2, "q2": 3, "q3": 2, "q4": 3, "q5": 2, "q6": 3, "q7": 2, "q8": 3}', 'Engage in regular physical activity for at least 30 minutes daily. Maintain social connections with friends and family. Consider journaling to process emotions and identify positive moments.', FALSE, '2023-10-15 15:40:00'),
(3, 'anxiety', 72, 'moderate', '{"q1": 4, "q2": 3, "q3": 4, "q4": 3, "q5": 4, "q6": 3, "q7": 3, "q8": 4}', 'Practice deep breathing exercises when feeling anxious. Limit caffeine intake to 1 cup per day. Consider cognitive-behavioral techniques to challenge negative thought patterns. Follow up in 2 weeks.', TRUE, '2023-10-12 13:20:00'),
(4, 'stress', 55, 'mild', '{"q1": 2, "q2": 3, "q3": 2, "q4": 3, "q5": 2, "q6": 3, "q7": 2, "q8": 3}', 'Prioritize tasks using the Eisenhower Matrix. Ensure 7-8 hours of quality sleep nightly. Incorporate relaxation techniques like progressive muscle relaxation into your routine.', FALSE, '2023-10-11 21:30:00'),
(5, 'sleep', 68, 'moderate', '{"q1": 3, "q2": 4, "q3": 3, "q4": 3, "q5": 4, "q6": 2, "q7": 3, "q8": 3}', 'Establish a consistent sleep schedule (same bedtime/wake-up time). Create a relaxing pre-sleep routine (no screens 1 hour before bed). Keep your bedroom cool, dark, and quiet. Follow up in 3 weeks.', TRUE, '2023-10-10 18:10:00'),
(6, 'anxiety', 63, 'mild', '{"q1": 3, "q2": 2, "q3": 3, "q4": 2, "q5": 3, "q6": 2, "q7": 3, "q8": 3}', 'Practice visualization techniques before presentations. Join a public speaking group to build confidence. Use positive affirmations to counteract anxiety. Consider mindfulness-based stress reduction.', FALSE, '2023-10-13 09:20:00'),
(7, 'stress', 75, 'moderate', '{"q1": 4, "q2": 3, "q3": 4, "q4": 3, "q5": 4, "q6": 3, "q7": 4, "q8": 3}', 'Delegate tasks when possible to reduce workload. Schedule regular "me time" for activities you enjoy. Consider speaking with a business mentor to gain perspective on challenges. Follow up in 2 weeks.', TRUE, '2023-10-14 20:40:00'),
(8, 'stress', 52, 'mild', '{"q1": 2, "q2": 2, "q3": 2, "q4": 3, "q5": 2, "q6": 2, "q7": 3, "q8": 2}', 'Take short walks outside when feeling creatively blocked. Set realistic deadlines for content creation. Create a dedicated workspace to separate work from relaxation.', FALSE, '2023-10-11 18:30:00'),
(9, 'anxiety', 60, 'mild', '{"q1": 3, "q2": 2, "q3": 3, "q4": 2, "q5": 3, "q6": 2, "q7": 2, "q8": 3}', 'Break technical problems into smaller, manageable steps. Take regular breaks when troubleshooting to avoid frustration. Document solutions to build confidence for future challenges.', FALSE, '2023-10-14 15:20:00'),
(10, 'anxiety', 67, 'moderate', '{"q1": 3, "q2": 3, "q3": 3, "q4": 4, "q5": 3, "q6": 3, "q7": 3, "q8": 3}', 'Practice social anxiety exposure exercises gradually. Prepare conversation topics before social events. Focus on active listening to reduce self-consciousness. Follow up in 4 weeks.', TRUE, '2023-10-13 21:10:00'),
(11, 'stress', 59, 'mild', '{"q1": 2, "q2": 3, "q3": 2, "q4": 3, "q5": 2, "q6": 3, "q7": 3, "q8": 2}', 'Use time-blocking to manage multiple deadlines effectively. Prioritize self-care activities like exercise and hobbies. Consider delegating non-essential tasks to colleagues.', FALSE, '2023-10-12 17:30:00'),
(12, 'stress', 54, 'mild', '{"q1": 2, "q2": 2, "q3": 2, "q4": 3, "q5": 2, "q6": 2, "q7": 3, "q8": 2}', 'Schedule regular research review sessions to track progress. Connect with other researchers to share insights and reduce isolation. Celebrate small research breakthroughs to maintain motivation.', FALSE, '2023-10-11 15:40:00'),
(13, 'depression', 61, 'mild', '{"q1": 3, "q2": 2, "q3": 3, "q4": 2, "q5": 3, "q6": 2, "q7": 3, "q8": 2}', 'Reframe failure as a learning opportunity. Set small, achievable goals for experiments. Seek support from peers and mentors when feeling discouraged. Consider journaling about lessons learned.', FALSE, '2023-10-10 14:20:00'),
(14, 'sleep', 57, 'mild', '{"q1": 2, "q2": 3, "q3": 2, "q4": 3, "q5": 2, "q6": 3, "q7": 2, "q8": 3}', 'Limit screen time 1 hour before bed. Create a relaxing bedtime routine (reading, herbal tea). Ensure your bedroom is optimized for sleep (temperature, light, noise).', FALSE, '2023-10-14 22:10:00'),
(15, 'stress', 66, 'moderate', '{"q1": 3, "q2": 3, "q3": 4, "q4": 3, "q5": 3, "q6": 3, "q7": 3, "q8": 4}', 'Implement team-building activities to improve motivation. Delegate leadership tasks to trusted team members. Schedule regular check-ins with team to address concerns. Follow up in 3 weeks.', TRUE, '2023-10-12 15:30:00');

-- 提醒任务表 (15条)
INSERT INTO Reminder (userId, type, title, content, frequency, remindTime, status, completeTimes, createTime) VALUES
(1, 'checkin', 'Daily Emotion Check-in', 'Take a moment to record your current emotion and reflect on what''s causing it', 'daily', '20:00:00', 'active', 18, '2023-09-20 10:30:00'),
(2, 'exercise', 'Morning Yoga', '30 minutes of gentle yoga to start the day with calm energy', 'daily', '07:30:00', 'active', 24, '2023-09-15 08:15:00'),
(3, 'sleep', 'Bedtime Routine', 'Start winding down for bed - no screens, read a book, and practice deep breathing', 'daily', '22:00:00', 'active', 15, '2023-09-25 19:40:00'),
(4, 'medication', 'Vitamin Supplement', 'Take daily vitamin D supplement with breakfast', 'daily', '08:00:00', 'active', 32, '2023-09-10 09:20:00'),
(5, 'checkin', 'Weekly Mood Review', 'Reflect on your emotions from the past week and identify patterns', 'weekly', '19:00:00', 'active', 4, '2023-09-18 16:30:00'),
(6, 'exercise', 'Evening Walk', '45 minute walk outside to reduce stress and improve mood', 'daily', '18:30:00', 'active', 21, '2023-09-22 17:10:00'),
(7, 'sleep', 'Limit Caffeine', 'Avoid caffeine after 14:00 to improve sleep quality', 'daily', '14:00:00', 'active', 12, '2023-09-12 10:45:00'),
(8, 'checkin', 'Creative Reflection', 'Record your creative mood and any inspiration you''ve experienced', 'daily', '16:00:00', 'active', 19, '2023-09-21 14:20:00'),
(9, 'exercise', 'Desk Stretches', '5 minute stretching routine to relieve tension from sitting at desk', 'daily', '11:00:00', 'active', 27, '2023-09-17 09:30:00'),
(10, 'sleep', 'Bedtime Meditation', '10 minute guided meditation to calm your mind before sleep', 'daily', '21:30:00', 'active', 14, '2023-09-19 20:15:00'),
(11, 'checkin', 'Work-Life Balance Check', 'Reflect on how well you''re balancing work and personal life', 'weekly', '20:30:00', 'active', 3, '2023-09-24 15:40:00'),
(12, 'exercise', 'Morning Run', '30 minute jog to boost energy and mental clarity', 'weekly', '07:00:00', 'active', 6, '2023-09-14 08:20:00'),
(13, 'medication', 'Herbal Tea', 'Drink calming herbal tea in the evening to reduce stress', 'daily', '19:30:00', 'active', 23, '2023-09-23 16:10:00'),
(14, 'checkin', 'Product Launch Reflection', 'Record your emotions and observations about the product launch', 'once', '17:00:00', 'completed', 1, '2023-10-10 11:30:00'),
(15, 'sleep', 'Early Bedtime', 'Go to bed 30 minutes earlier to ensure adequate rest for tomorrow''s meeting', 'once', '21:30:00', 'completed', 1, '2023-10-12 13:40:00');

-- 社区动态表 (20条)
INSERT INTO Post (userId, content, emotion, images, isAnonymous, viewCount, likeCount, commentCount, shareCount, status, createTime) VALUES
(1, 'Just finished my big AI project! So proud of how it turned out. The team did an amazing job and the client was really impressed. Hard work pays off!', 'pride', '["https://images.example.com/project_success.jpg", "https://images.example.com/team_photo.jpg"]', FALSE, 342, 86, 12, 7, 'published', '2023-10-15 18:10:00'),
(2, 'Having a tough time with my relationship lately. We''ve been arguing more and I feel like we''re not really connecting. Any advice on improving communication?', 'sad', NULL, FALSE, 287, 43, 24, 3, 'published', '2023-10-15 15:20:00'),
(3, 'Went hiking in the mountains this weekend and it was exactly what I needed! The fresh air and beautiful views helped me forget about work stress. Highly recommend getting out into nature when you''re feeling overwhelmed.', 'joy', '["https://images.example.com/mountain_view.jpg", "https://images.example.com/hiking_trail.jpg"]', FALSE, 412, 97, 18, 12, 'published', '2023-10-11 14:30:00'),
(4, 'Got the promotion I''ve been working so hard for! I''m so excited to take on this new challenge and grow professionally. Grateful for all the support from my colleagues and mentors.', 'excitement', '["https://images.example.com/promotion_announcement.jpg"]', FALSE, 389, 105, 21, 8, 'published', '2023-10-15 13:40:00'),
(5, 'Food poisoning from that new seafood restaurant downtown. Spent the whole day feeling terrible. Lesson learned - always check reviews first! Hope I feel better soon.', 'disgust', NULL, FALSE, 198, 27, 9, 1, 'published', '2023-10-10 20:15:00'),
(6, 'My client presentation went amazing! I was so nervous beforehand but managed to stay calm and deliver a great presentation. The client signed the contract on the spot!', 'pride', '["https://images.example.com/presentation_slides.jpg", "https://images.example.com/client_meeting.jpg"]', FALSE, 326, 78, 15, 5, 'published', '2023-10-13 19:20:00'),
(7, 'Feeling overwhelmed with my startup lately. There are so many challenges and sometimes I wonder if I''m making the right decisions. Any fellow entrepreneurs have advice?', 'stress', NULL, TRUE, 254, 39, 31, 4, 'published', '2023-10-14 23:10:00'),
(8, 'Finally published my blog post about emotional intelligence in the workplace! It took longer than expected but I''m really proud of how it turned out. Would love if you guys checked it out and shared your thoughts.', 'satisfaction', '["https://images.example.com/blog_cover.jpg"]', FALSE, 301, 67, 17, 9, 'published', '2023-10-12 12:40:00'),
(9, 'Spent hours troubleshooting a technical issue today and finally fixed it! I was so frustrated at first but perseverance paid off. Sometimes stepping away and coming back with a fresh perspective helps.', 'relief', NULL, FALSE, 227, 45, 13, 2, 'published', '2023-10-14 20:30:00'),
(10, 'Decided to push myself out of my comfort zone and go to that party last night. I''m so glad I did - met some amazing people and had a great time! Sometimes our fears are worse than reality.', 'joy', '["https://images.example.com/party_fun.jpg"]', FALSE, 298, 72, 14, 6, 'published', '2023-10-14 11:20:00'),
(11, 'Received a surprise gift from a colleague today! It made my whole day brighter. Small acts of kindness really do make a difference in the workplace.', 'surprise', '["https://images.example.com/surprise_gift.jpg"]', FALSE, 265, 83, 11, 4, 'published', '2023-10-15 14:10:00'),
(12, 'Found an amazing research paper that''s giving me new insights for my project. I love when I stumble upon something that sparks my curiosity and pushes my work forward.', 'curiosity', NULL, FALSE, 187, 32, 8, 2, 'published', '2023-10-11 15:40:00'),
(13, 'Had a failed experiment today but I''m trying to see it as a learning opportunity. Science is all about trial and error, right? Already brainstorming new approaches to try tomorrow.', 'hope', NULL, FALSE, 213, 48, 16, 3, 'published', '2023-10-10 14:50:00'),
(14, 'Our product launch was a huge success! The team has been working so hard and it''s amazing to see all that effort pay off. So grateful to be part of such a dedicated group.', 'excitement', '["https://images.example.com/product_launch.jpg", "https://images.example.com/celebration.jpg"]', FALSE, 428, 112, 23, 15, 'published', '2023-10-15 17:30:00'),
(15, 'Company reached an important milestone today! I''m so proud to be part of this journey and excited to see what the future holds. Hard work and teamwork truly make anything possible.', 'pride', '["https://images.example.com/milestone_celebration.jpg"]', FALSE, 367, 94, 19, 10, 'published', '2023-10-13 13:20:00'),
(1, 'Morning mindfulness meditation session was just what I needed to start the day. The autumn leaves outside my window were absolutely beautiful. Grateful for these small moments of peace.', 'calm', '["https://images.example.com/autumn_leaves.jpg"]', FALSE, 243, 56, 9, 3, 'published', '2023-10-14 08:20:00'),
(2, 'Started planning my trip to Japan next spring! I''m so excited to explore Tokyo and Kyoto. Any recommendations for must-visit spots or local food I shouldn''t miss?', 'excitement', '["https://images.example.com/japan_planning.jpg"]', FALSE, 312, 68, 27, 11, 'published', '2023-10-13 16:40:00'),
(3, 'Had a disagreement with a colleague today that got a bit heated. I said some things I regret and need to apologize tomorrow. Communication is key but it''s hard when emotions run high.', 'regret', NULL, TRUE, 201, 34, 22, 2, 'published', '2023-10-12 19:50:00'),
(4, 'Preparing for my job interview tomorrow. I''m nervous but also excited about this opportunity. Been practicing common questions and researching the company thoroughly. Wish me luck!', 'anxiety', NULL, FALSE, 276, 59, 18, 4, 'published', '2023-10-11 21:40:00'),
(5, 'Feeling much better after being sick earlier this week. Grateful for rest, herbal tea, and my favorite movies that helped me recover. Back to healthy eating and regular routines tomorrow!', 'relief', NULL, FALSE, 234, 47, 10, 3, 'published', '2023-10-12 17:10:00');

-- 动态评论表 (30条)
INSERT INTO Comment (postId, userId, content, replyTo, likeCount, isDeleted, status, createTime) VALUES
(1, 2, 'Congratulations! That''s amazing news. Your hard work definitely deserves this recognition.', NULL, 24, FALSE, 'normal', '2023-10-15 18:15:00'),
(1, 3, 'Wow, that looks like an incredible project! What was the most challenging part of the process?', NULL, 17, FALSE, 'normal', '2023-10-15 18:22:00'),
(1, 1, '@3 Thanks! The most challenging part was the data analysis phase - we had to process a lot of information and ensure accuracy.', 2, 8, FALSE, 'normal', '2023-10-15 18:30:00'),
(2, 6, 'I''m sorry you''re going through this. Communication can be so challenging in relationships. Have you tried setting aside dedicated time to talk without distractions?', NULL, 31, FALSE, 'normal', '2023-10-15 15:25:00'),
(2, 10, 'I''ve been through similar issues. What helped for me was using "I" statements instead of "you" statements to avoid sounding accusatory. Hope this helps!', NULL, 27, FALSE, 'normal', '2023-10-15 15:32:00'),
(2, 2, '@6 Thank you for the advice! We''ve been so busy lately that we haven''t had quality time to talk. I''ll suggest setting aside some time this weekend.', 4, 12, FALSE, 'normal', '2023-10-15 15:40:00'),
(3, 5, 'That view is absolutely breathtaking! Where exactly did you go hiking? I''ve been looking for new trails to explore.', NULL, 29, FALSE, 'normal', '2023-10-11 14:35:00'),
(3, 8, 'Nature really is the best medicine for stress. I try to get outside at least once a week for a hike or walk. So glad you had a great time!', NULL, 22, FALSE, 'normal', '2023-10-11 14:42:00'),
(3, 3, '@5 We went to Green Mountain National Park - the West Trail is absolutely beautiful this time of year! Highly recommend it.', 6, 15, FALSE, 'normal', '2023-10-11 14:50:00'),
(4, 7, 'Congratulations on the promotion! That''s a well-deserved achievement. What will your new role entail?', NULL, 34, FALSE, 'normal', '2023-10-15 13:45:00'),
(4, 12, 'So excited for you! Hard work always pays off. I''m sure you''ll excel in your new position.', NULL, 28, FALSE, 'normal', '2023-10-15 13:52:00'),
(4, 4, '@7 Thank you! My new role will involve leading the AI development team and working on more strategic projects. I''m really looking forward to it.', 9, 18, FALSE, 'normal', '2023-10-15 14:00:00'),
(5, 9, 'I''m sorry to hear you got food poisoning! I ate at that restaurant last week and had a similar experience. Hope you feel better soon.', NULL, 16, FALSE, 'normal', '2023-10-10 20:20:00'),
(5, 11, 'Food poisoning is the worst! I recommend ginger tea and lots of rest. Hope you''re back to normal soon.', NULL, 14, FALSE, 'normal', '2023-10-10 20:27:00'),
(6, 13, 'Congratulations on the successful presentation! Public speaking is so challenging but you nailed it. Any tips for managing presentation anxiety?', NULL, 26, FALSE, 'normal', '2023-10-13 19:25:00'),
(6, 15, 'That''s amazing news! I''m sure all your preparation paid off. So proud of you for overcoming your nerves.', NULL, 23, FALSE, 'normal', '2023-10-13 19:32:00'),
(6, 6, '@13 Thank you! I practiced in front of a mirror and recorded myself to identify areas for improvement. Deep breathing exercises also helped calm my nerves before going on.', 14, 13, FALSE, 'normal', '2023-10-13 19:40:00'),
(7, 1, 'I completely understand - entrepreneurship is full of challenges. What''s been the biggest obstacle you''ve faced so far?', NULL, 37, FALSE, 'normal', '2023-10-14 23:15:00'),
(7, 4, 'Hang in there! Every successful entrepreneur goes through these doubts. Focus on small wins and trust your vision.', NULL, 32, FALSE, 'normal', '2023-10-14 23:22:00'),
(8, 3, 'Just read your blog post - it''s absolutely fantastic! The insights on emotional intelligence are so valuable for the workplace. Great job!', NULL, 28, FALSE, 'normal', '2023-10-12 12:45:00'),
(8, 10, 'I love your writing style! The examples you used really helped illustrate the concepts. When will your next post be published?', NULL, 24, FALSE, 'normal', '2023-10-12 12:52:00'),
(8, 8, '@10 Thank you so much! I''m planning to publish a follow-up post next month about applying these concepts in remote work environments.', 19, 11, FALSE, 'normal', '2023-10-12 13:00:00'),
(9, 12, 'Technical problems can be so frustrating! I''m glad you finally found a solution. Sometimes stepping away is exactly what you need.', NULL, 19, FALSE, 'normal', '2023-10-14 20:35:00'),
(9, 7, 'Perseverance pays off! I''ve had similar experiences with troubleshooting - it''s so satisfying when you finally fix the issue.', NULL, 17, FALSE, 'normal', '2023-10-14 20:42:00'),
(10, 2, 'So glad you pushed yourself out of your comfort zone! It''s amazing how many great experiences we miss because of fear. Looks like you had a blast!', NULL, 25, FALSE, 'normal', '2023-10-14 11:25:00'),
(10, 5, 'I need to do this more often - I always let social anxiety hold me back. Thanks for the inspiration!', NULL, 21, FALSE, 'normal', '2023-10-14 11:32:00'),
(11, 8, 'That''s such a sweet gesture! Small acts of kindness really do make a difference in someone''s day. So glad it brightened yours!', NULL, 27, FALSE, 'normal', '2023-10-15 14:15:00'),
(11, 14, 'What a lovely surprise! It''s great to hear about positive workplace interactions. Made my day reading this.', NULL, 23, FALSE, 'normal', '2023-10-15 14:22:00'),
(12, 6, 'Research can be so exciting when you find something that sparks your curiosity! Would you be willing to share the paper you found?', NULL, 18, FALSE, 'normal', '2023-10-11 15:45:00'),
(12, 12, '@6 Absolutely! I''ll share the link in a follow-up comment. It''s a fascinating study on AI and emotional intelligence.', 28, 9, FALSE, 'normal', '2023-10-11 15:52:00'),
(13, 9, 'Failure is definitely part of the process! What''s your new approach going to be? I''m curious to hear how you''ll adjust your experiment.', NULL, 22, FALSE, 'normal', '2023-10-10 14:55:00'),
(13, 15, 'I admire your positive attitude! Science is all about learning from mistakes. Looking forward to hearing about your next attempt.', NULL, 19, FALSE, 'normal', '2023-10-10 15:02:00'),
(14, 4, 'Congratulations on the successful launch! The product looks amazing. What''s next for your team?', NULL, 35, FALSE, 'normal', '2023-10-15 17:35:00'),
(14, 8, 'So proud of your team''s hard work! It''s amazing to see all that effort pay off. Celebrate this win!', NULL, 31, FALSE, 'normal', '2023-10-15 17:42:00'),
(15, 7, 'Congratulations on the milestone! It''s inspiring to see what your company has achieved. What''s the next big goal?', NULL, 29, FALSE, 'normal', '2023-10-13 13:25:00'),
(15, 11, 'That''s a huge accomplishment! Teamwork really does make the dream work. So excited for your company''s future.', NULL, 26, FALSE, 'normal', '2023-10-13 13:32:00'),
(16, 3, 'Mindfulness is such a powerful practice. I try to meditate every morning too - it really helps set a positive tone for the day.', NULL, 18, FALSE, 'normal', '2023-10-14 08:25:00'),
(17, 14, 'Japan is amazing! I went last year and Kyoto was my favorite city. Don''t miss the Fushimi Inari Shrine and the traditional tea houses.', NULL, 33, FALSE, 'normal', '2023-10-13 16:45:00'),
(17, 2, '@17 Thank you for the recommendation! I''ve heard so much about Fushimi Inari Shrine - it''s definitely on my list.', 37, 14, FALSE, 'normal', '2023-10-13 16:52:00'),
(18, 6, 'Communication is hard when emotions are high. I''ve learned that taking a few minutes to calm down before responding can make a big difference. Hope your apology goes well!', NULL, 24, FALSE, 'normal', '2023-10-12 19:55:00'),
(19, 12, 'You''ve got this! All your preparation will pay off. Remember to breathe and be yourself - that''s what they''re looking for.', NULL, 28, FALSE, 'normal', '2023-10-11 21:45:00'),
(20, 5, 'So glad you''re feeling better! Self-care is so important when recovering. What''s your go-to healthy meal to get back on track?', NULL, 17, FALSE, 'normal', '2023-10-12 17:15:00');

-- 互动点赞表 (30条)
INSERT INTO Likes (userId, targetType, targetId, status, ipAddress, createTime) VALUES
(1, 'post', 2, TRUE, '192.168.1.101', '2023-10-15 15:22:00'),
(1, 'post', 3, TRUE, '192.168.1.101', '2023-10-11 14:32:00'),
(1, 'comment', 4, TRUE, '192.168.1.101', '2023-10-15 15:27:00'),
(2, 'post', 1, TRUE, '192.168.1.102', '2023-10-15 18:12:00'),
(2, 'post', 4, TRUE, '192.168.1.102', '2023-10-15 13:42:00'),
(2, 'comment', 1, TRUE, '192.168.1.102', '2023-10-15 18:17:00'),
(3, 'post', 5, TRUE, '192.168.1.103', '2023-10-10 20:17:00'),
(3, 'post', 8, TRUE, '192.168.1.103', '2023-10-12 12:42:00'),
(3, 'comment', 6, TRUE, '192.168.1.103', '2023-10-11 14:37:00'),
(4, 'post', 7, TRUE, '192.168.1.104', '2023-10-14 23:17:00'),
(4, 'post', 10, TRUE, '192.168.1.104', '2023-10-14 11:22:00'),
(4, 'comment', 9, TRUE, '192.168.1.104', '2023-10-15 13:47:00'),
(5, 'post', 3, TRUE, '192.168.1.105', '2023-10-11 14:33:00'),
(5, 'post', 15, TRUE, '192.168.1.105', '2023-10-13 13:22:00'),
(5, 'comment', 12, TRUE, '192.168.1.105', '2023-10-10 20:22:00'),
(6, 'post', 2, TRUE, '192.168.1.106', '2023-10-15 15:23:00'),
(6, 'post', 18, TRUE, '192.168.1.106', '2023-10-12 19:52:00'),
(6, 'comment', 14, TRUE, '192.168.1.106', '2023-10-13 19:27:00'),
(7, 'post', 4, TRUE, '192.168.1.107', '2023-10-15 13:43:00'),
(7, 'post', 15, TRUE, '192.168.1.107', '2023-10-13 13:23:00'),
(7, 'comment', 17, TRUE, '192.168.1.107', '2023-10-14 23:22:00'),
(8, 'post', 3, TRUE, '192.168.1.108', '2023-10-11 14:34:00'),
(8, 'post', 14, TRUE, '192.168.1.108', '2023-10-15 17:32:00'),
(8, 'comment', 19, TRUE, '192.168.1.108', '2023-10-12 12:47:00'),
(9, 'post', 5, TRUE, '192.168.1.109', '2023-10-10 20:18:00'),
(9, 'post', 9, TRUE, '192.168.1.109', '2023-10-14 20:32:00'),
(9, 'comment', 22, TRUE, '192.168.1.109', '2023-10-10 14:57:00'),
(10, 'post', 2, TRUE, '192.168.1.110', '2023-10-15 15:24:00'),
(10, 'post', 16, TRUE, '192.168.1.110', '2023-10-14 08:22:00'),
(10, 'comment', 24, TRUE, '192.168.1.110', '2023-10-14 11:27:00'),
(11, 'post', 11, TRUE, '192.168.1.111', '2023-10-15 14:12:00'),
(11, 'post', 15, TRUE, '192.168.1.111', '2023-10-13 13:24:00'),
(11, 'comment', 26, TRUE, '192.168.1.111', '2023-10-15 14:17:00'),
(12, 'post', 12, TRUE, '192.168.1.112', '2023-10-11 15:42:00'),
(12, 'post', 19, TRUE, '192.168.1.112', '2023-10-11 21:42:00'),
(12, 'comment', 28, TRUE, '192.168.1.112', '2023-10-11 15:47:00'),
(13, 'post', 6, TRUE, '192.168.1.113', '2023-10-13 19:22:00'),
(13, 'post', 13, TRUE, '192.168.1.113', '2023-10-10 14:52:00'),
(13, 'comment', 30, TRUE, '192.168.1.113', '2023-10-10 15:04:00'),
(14, 'post', 17, TRUE, '192.168.1.114', '2023-10-13 16:42:00'),
(14, 'post', 14, TRUE, '192.168.1.114', '2023-10-15 17:33:00'),
(14, 'comment', 32, TRUE, '192.168.1.114', '2023-10-15 17:37:00'),
(15, 'post', 1, TRUE, '192.168.1.115', '2023-10-15 18:13:00'),
(15, 'post', 6, TRUE, '192.168.1.115', '2023-10-13 19:23:00'),
(15, 'comment', 34, TRUE, '192.168.1.115', '2023-10-13 13:27:00');

-- 情绪标签表 (15条)
INSERT INTO EmotionTag (name, category, color, icon, useCount, description, isActive, sortOrder) VALUES
('Joyful', 'Positive', '#FFD700', 'https://icons.example.com/joyful.png', 1289, 'Feeling happy, cheerful, and content', TRUE, 1),
('Sad', 'Negative', '#1E90FF', 'https://icons.example.com/sad.png', 976, 'Feeling down, melancholy, or sorrowful', TRUE, 2),
('Angry', 'Negative', '#FF4500', 'https://icons.example.com/angry.png', 842, 'Feeling irritable, frustrated, or furious', TRUE, 3),
('Anxious', 'Negative', '#9370DB', 'https://icons.example.com/anxious.png', 1053, 'Feeling nervous, worried, or uneasy', TRUE, 4),
('Calm', 'Neutral', '#32CD32', 'https://icons.example.com/calm.png', 1127, 'Feeling peaceful, relaxed, or composed', TRUE, 5),
('Excited', 'Positive', '#FF69B4', 'https://icons.example.com/excited.png', 928, 'Feeling enthusiastic, thrilled, or eager', TRUE, 6),
('Stressed', 'Negative', '#FFA500', 'https://icons.example.com/stressed.png', 1345, 'Feeling overwhelmed, pressured, or tense', TRUE, 7),
('Grateful', 'Positive', '#FF6347', 'https://icons.example.com/grateful.png', 876, 'Feeling thankful, appreciative, or blessed', TRUE, 8),
('Lonely', 'Negative', '#4169E1', 'https://icons.example.com/lonely.png', 743, 'Feeling isolated, alone, or disconnected', TRUE, 9),
('Proud', 'Positive', '#DDA0DD', 'https://icons.example.com/proud.png', 689, 'Feeling accomplished, confident, or dignified', TRUE, 10),
('Fearful', 'Negative', '#8A2BE2', 'https://icons.example.com/fearful.png', 627, 'Feeling scared, frightened, or intimidated', TRUE, 11),
('Relieved', 'Positive', '#20B2AA', 'https://icons.example.com/relieved.png', 784, 'Feeling reassured, comforted, or relaxed', TRUE, 12),
('Frustrated', 'Negative', '#DC143C', 'https://icons.example.com/frustrated.png', 956, 'Feeling annoyed, dissatisfied, or discouraged', TRUE, 13),
('Hopeful', 'Positive', '#FF7F50', 'https://icons.example.com/hopeful.png', 642, 'Feeling optimistic, positive, or encouraged', TRUE, 14),
('Neutral', 'Neutral', '#808080', 'https://icons.example.com/neutral.png', 1012, 'Feeling neither positive nor negative', TRUE, 15);
-- 用户标签关系表 (20条)
INSERT INTO UserTag (userId, tagId, frequency, lastUseTime, firstUseTime, totalDuration, avgIntensity) VALUES
(1, 1, 28, '2023-10-15 10:30:00', '2023-09-01 08:45:00', 1450, 8.2),
(1, 7, 32, '2023-10-14 18:45:00', '2023-09-02 16:30:00', 1820, 6.5),
(1, 5, 24, '2023-10-14 07:45:00', '2023-09-03 09:15:00', 1280, 7.8),
(2, 2, 27, '2023-10-15 14:20:00', '2023-09-01 15:20:00', 1640, 7.2),
(2, 6, 21, '2023-10-13 19:15:00', '2023-09-04 14:30:00', 1120, 8.5),
(2, 4, 19, '2023-10-13 20:15:00', '2023-09-05 19:45:00', 980, 6.8),
(3, 3, 18, '2023-10-12 11:30:00', '2023-09-02 11:10:00', 1050, 7.5),
(3, 1, 23, '2023-10-10 14:30:00', '2023-09-06 16:20:00', 1320, 8.7),
(3, 13, 17, '2023-10-12 18:45:00', '2023-09-07 17:30:00', 940, 7.1),
(4, 11, 16, '2023-10-11 20:10:00', '2023-09-03 20:15:00', 890, 6.5),
(4, 10, 18, '2023-10-15 09:25:00', '2023-09-08 10:15:00', 1020, 8.9),
(4, 5, 21, '2023-10-15 10:00:00', '2023-09-09 11:30:00', 1240, 7.3),
(5, 9, 14, '2023-10-10 16:50:00', '2023-09-04 17:20:00', 780, 6.0),
(5, 12, 19, '2023-10-12 14:30:00', '2023-09-10 15:40:00', 1050, 7.5),
(5, 8, 22, '2023-10-12 16:20:00', '2023-09-11 13:20:00', 1180, 7.0),
(6, 4, 26, '2023-10-13 08:45:00', '2023-09-05 09:10:00', 1560, 7.2),
(6, 10, 23, '2023-10-13 16:20:00', '2023-09-12 17:30:00', 1340, 8.5),
(6, 5, 18, '2023-10-13 17:10:00', '2023-09-13 16:10:00', 980, 7.1),
(7, 7, 29, '2023-10-14 19:30:00', '2023-09-06 18:40:00', 1780, 7.5),
(7, 14, 17, '2023-10-15 11:45:00', '2023-09-14 10:20:00', 890, 6.8),
(7, 1, 15, '2023-10-15 14:20:00', '2023-09-15 11:30:00', 760, 8.1),
(8, 13, 24, '2023-10-11 17:20:00', '2023-09-07 14:15:00', 1430, 7.5),
(8, 12, 21, '2023-10-12 10:15:00', '2023-09-16 09:40:00', 1120, 8.2),
(8, 6, 19, '2023-10-12 11:30:00', '2023-09-17 10:15:00', 950, 7.9),
(9, 13, 18, '2023-10-14 14:50:00', '2023-09-08 13:25:00', 1040, 7.0),
(9, 12, 22, '2023-10-14 18:30:00', '2023-09-18 15:30:00', 1280, 7.8),
(9, 5, 25, '2023-10-15 10:45:00', '2023-09-19 11:20:00', 1460, 7.4),
(10, 4, 23, '2023-10-13 19:45:00', '2023-09-09 18:25:00', 1370, 6.4),
(10, 1, 26, '2023-10-14 00:15:00', '2023-09-20 00:30:00', 1520, 8.7),
(10, 5, 17, '2023-10-14 11:20:00', '2023-09-21 10:45:00', 920, 7.6);

-- 放松资源表 (20条)
INSERT INTO Resource (type, title, cover, url, duration, emotion, category, likeCount, playCount, author, tags, difficulty, rating, ratingCount, status, createTime) VALUES
('music', 'Calm Waters', 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=400', 'https://resources.example.com/music/calmwaters.mp3', 360, 'anxiety', 'relaxation', 1245, 5678, 'Mindful Melodies', 'relaxing,peaceful,water sounds', 'beginner', 4.7, 321, 'published', '2023-08-15 10:30:00'),
('video', 'Morning Meditation', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400', 'https://resources.example.com/videos/morningmed.mp4', 600, 'stress', 'meditation', 987, 3421, 'Zen Master', 'mindfulness,morning,peace', 'beginner', 4.5, 278, 'published', '2023-08-20 11:15:00'),
('article', '10 Ways to Reduce Anxiety', 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400', 'https://resources.example.com/articles/anxiety10ways.pdf', NULL, 'anxiety', 'education', 765, 2987, 'Dr. Sarah Johnson', 'anxiety,stress relief,self-help', 'beginner', 4.3, 198, 'published', '2023-07-10 14:45:00'),
('guide', 'Breathing Techniques for Stress', 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=400', 'https://resources.example.com/guides/breathing.pdf', NULL, 'stress', 'meditation', 892, 4123, 'Mindfulness Institute', 'breathing,stress,relaxation', 'beginner', 4.6, 245, 'published', '2023-07-25 09:30:00'),
('music', 'Joyful Rhythms', 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400', 'https://resources.example.com/music/joyfulrhythms.mp3', 240, 'sad', 'mood boost', 678, 2876, 'Happy Tunes', 'happy,upbeat,positive', 'beginner', 4.4, 176, 'published', '2023-08-05 16:20:00'),
('video', 'Evening Yoga Flow', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400', 'https://resources.example.com/videos/yogaflow.mp4', 720, 'fatigue', 'exercise', 1045, 3876, 'Yoga With Emma', 'yoga,evening,relaxation', 'intermediate', 4.8, 312, 'published', '2023-08-12 15:10:00'),
('article', 'Understanding Your Emotions', 'https://images.unsplash.com/photo-1516302752625-fcc3c50ae61f?w=400', 'https://resources.example.com/articles/emotions.pdf', NULL, 'confusion', 'education', 567, 1987, 'Dr. Michael Chen', 'emotions,self-awareness,psychology', 'beginner', 4.2, 145, 'published', '2023-06-30 11:20:00'),
('guide', 'Mindfulness for Beginners', 'https://images.unsplash.com/photo-1499728603263-13726abce5fd?w=400', 'https://resources.example.com/guides/mindfulness.pdf', NULL, 'stress', 'meditation', 1123, 5234, 'Mindful Living', 'mindfulness,beginner,peace', 'beginner', 4.7, 367, 'published', '2023-07-05 13:40:00'),
('music', 'Deep Focus', 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=400', 'https://resources.example.com/music/deepfocus.mp3', 480, 'distraction', 'concentration', 876, 3456, 'Focus Sounds', 'focus,study,concentration', 'intermediate', 4.5, 213, 'published', '2023-08-22 10:15:00'),
('video', 'Sleep Meditation', 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=400', 'https://resources.example.com/videos/sleepmed.mp4', 900, 'insomnia', 'sleep', 1345, 6789, 'Sleep Well', 'sleep,meditation,relaxation', 'beginner', 4.9, 412, 'published', '2023-07-18 20:30:00'),
('article', 'Building Resilience', 'https://images.unsplash.com/photo-1552581234-26160f608093?w=400', 'https://resources.example.com/articles/resilience.pdf', NULL, 'overwhelm', 'self-help', 654, 2345, 'Dr. Angela Davis', 'resilience,strength,growth', 'intermediate', 4.4, 187, 'published', '2023-08-02 16:40:00'),
('guide', 'Journaling for Emotional Health', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400', 'https://resources.example.com/guides/journaling.pdf', NULL, 'emotional', 'self-help', 789, 3123, 'Writing疗愈', 'journaling,emotions,self-care', 'beginner', 4.6, 256, 'published', '2023-07-12 14:20:00'),
('music', 'Nature Sounds Collection', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400', 'https://resources.example.com/music/naturesounds.mp3', 600, 'stress', 'relaxation', 987, 4567, 'Nature Recordings', 'nature,relaxing,sounds', 'beginner', 4.7, 301, 'published', '2023-06-25 09:15:00'),
('video', 'Gratitude Practice', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', 'https://resources.example.com/videos/gratitudepractice.mp4', 480, 'negativity', 'mindfulness', 765, 2789, 'Positive Mind', 'gratitude,mindfulness,positive', 'beginner', 4.5, 219, 'published', '2023-08-18 11:30:00'),
('article', 'Mind-Body Connection', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400', 'https://resources.example.com/articles/mindbody.pdf', NULL, 'disconnection', 'education', 543, 1876, 'Dr. James Wilson', 'mind-body,health,wellness', 'intermediate', 4.3, 156, 'published', '2023-07-28 15:45:00'),
('guide', 'Stress Management Techniques', 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400', 'https://resources.example.com/guides/stressmanagement.pdf', NULL, 'stress', 'self-help', 1023, 4890, 'Stress Less', 'stress,management,relaxation', 'beginner', 4.6, 328, 'published', '2023-08-08 12:10:00'),
('music', 'Emotional Healing', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400', 'https://resources.example.com/music/emotionalhealing.mp3', 540, 'grief', 'healing', 876, 3210, 'Healing Tones', 'healing,emotions,peaceful', 'intermediate', 4.8, 276, 'published', '2023-07-03 17:20:00'),
('video', 'Mindful Walking', 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400', 'https://resources.example.com/videos/mindfulwalking.mp4', 360, 'restlessness', 'meditation', 654, 2134, 'Walking Meditation', 'walking,mindfulness,exercise', 'beginner', 4.4, 189, 'published', '2023-08-25 14:30:00'),
('article', 'Self-Compassion', 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=400', 'https://resources.example.com/articles/selfcompassion.pdf', NULL, 'self-criticism', 'self-help', 789, 2987, 'Dr. Kristin Neff', 'self-compassion,kindness,self-love', 'beginner', 4.7, 267, 'published', '2023-06-18 10:45:00'),
('guide', 'Breathing for Anxiety Relief', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400', 'https://resources.example.com/guides/anxietybreathing.pdf', NULL, 'anxiety', 'meditation', 987, 3765, 'Calm Breathing', 'breathing,anxiety,relaxation', 'beginner', 4.5, 243, 'published', '2023-07-22 16:15:00');


-- 用户标签关系表 (20条，修正日期格式统一为标准格式，原数据无类型冲突)

-- 用户资源收藏表 (15条 → 修正为20条，补充缺失的resourceId对应关系，原数据无类型冲突)
INSERT INTO Collection (userId, resourceId, note, collectTime, lastViewTime, viewCount, isFavorite, rating) VALUES
(1, 1, 'Great for reducing work stress', '2023-09-15 08:30:00', '2023-10-14 19:20:00', 12, TRUE, 5),
(1, 4, 'Useful breathing techniques before presentations', '2023-09-18 10:15:00', '2023-10-13 08:10:00', 8, TRUE, 4),
(2, 10, 'Helps me fall asleep faster', '2023-09-10 21:30:00', '2023-10-14 22:15:00', 15, TRUE, 5),
(2, 12, 'Journaling prompts have been helpful', '2023-09-22 14:45:00', '2023-10-12 19:30:00', 6, TRUE, 4),
(3, 2, 'Morning meditation sets positive tone for day', '2023-09-05 07:30:00', '2023-10-15 07:45:00', 20, TRUE, 5),
(3, 14, 'Nature sounds help me relax after work', '2023-09-12 18:20:00', '2023-10-11 19:10:00', 9, FALSE, 4),
(4, 7, 'Interesting insights on emotional intelligence', '2023-09-25 16:40:00', '2023-10-10 15:20:00', 3, TRUE, 4),
(4, 17, 'Healing music for difficult days', '2023-09-30 19:15:00', '2023-10-13 20:40:00', 5, TRUE, 5),
(5, 10, 'Sleep meditation has improved my sleep quality', '2023-09-14 22:00:00', '2023-10-14 21:30:00', 18, TRUE, 5),
(5, 3, 'Anxiety tips I can apply immediately', '2023-09-08 11:20:00', '2023-10-09 13:40:00', 7, FALSE, 4),
(6, 19, 'Self-compassion practices are eye-opening', '2023-09-16 15:30:00', '2023-10-12 14:15:00', 4, TRUE, 5),
(6, 20, 'Breathing exercises for clients with anxiety', '2023-09-20 10:45:00', '2023-10-15 09:30:00', 6, TRUE, 4),
(7, 16, 'Stress management techniques for entrepreneurs', '2023-09-03 14:20:00', '2023-10-11 16:45:00', 11, TRUE, 4),
(7, 6, 'Evening yoga helps with work-related tension', '2023-09-07 18:30:00', '2023-10-14 17:20:00', 13, FALSE, 5),
(8, 9, 'Focus music for writing sessions', '2023-09-11 10:15:00', '2023-10-15 11:20:00', 14, TRUE, 4),
(8, 15, 'Gratitude practice for content inspiration', '2023-09-27 13:40:00', '2023-10-10 14:30:00', 5, TRUE, 4),
(9, 6, 'Yoga helps with posture after long hours at desk', '2023-09-19 17:00:00', '2023-10-13 16:40:00', 8, FALSE, 4),
(9, 11, 'Building resilience in tech challenges', '2023-09-23 12:10:00', '2023-10-08 14:50:00', 3, TRUE, 4),
(10, 10, 'Sleep meditation for better rest before social events', '2023-09-17 21:45:00', '2023-10-14 22:00:00', 10, TRUE, 5),
(10, 18, 'Mindful walking for social anxiety', '2023-09-24 16:30:00', '2023-10-12 15:20:00', 4, TRUE, 4);

-- 反馈建议表 (15条，修正字符串转义：We''re → We're，原数据无类型冲突)
INSERT INTO Feedback (userId, type, content, images, contact, status, reply, priority, adminId, resolveTime, createTime) VALUES
(1, 'feature', 'Would love to see a dark mode option for the app. It would be easier on the eyes during evening use.', NULL, 'alex.doe@example.com', 'resolved', 'Dark mode is now available in the latest app update!', 'medium', 1, '2023-10-10 14:30:00', '2023-09-25 08:45:00'),
(2, 'bug', 'When I try to save my diary entry, the app crashes. This has happened three times now.', '["https://images.example.com/bug1.jpg", "https://images.example.com/bug2.jpg"]', 'sarah.smith@example.com', 'resolved', 'This issue has been fixed in version 2.1.3. Please update your app.', 'high', 2, '2023-10-05 11:20:00', '2023-09-30 15:10:00'),
(3, 'complaint', 'The reminder notifications are not working properly. I keep missing my daily check-ins.', NULL, 'mike.j@example.com', 'processing', 'Our technical team is investigating this issue and will provide an update soon.', 'medium', 1, NULL, '2023-10-12 09:30:00'),
(4, 'praise', 'I just wanted to say how much I love this app! It has really helped me manage my anxiety better.', NULL, 'emily.w@example.com', 'resolved', 'Thank you so much for your kind words! We\'re thrilled to hear the app is helping you.', 'low', 3, '2023-10-08 16:45:00', '2023-10-07 14:20:00'),
(5, 'feature', 'It would be great to have a mood tracker calendar view so I can see patterns over time.', NULL, 'david.li@example.com', 'processing', 'We\'re planning to add this feature in our next major update.', 'medium', 2, NULL, '2023-09-28 11:15:00'),
(6, 'bug', 'The community posts are not loading properly on my device. I can see the text but no images.', '["https://images.example.com/bug3.jpg"]', 'lisa.z@example.com', 'resolved', 'This issue has been fixed. Please clear your cache and restart the app.', 'medium', 1, '2023-10-03 10:15:00', '2023-09-27 13:40:00'),
(7, 'complaint', 'I\'m disappointed that the premium features are so expensive. I would like to see more affordable options.', NULL, 'tom.b@example.com', 'processing', 'We appreciate your feedback and are considering different pricing options.', 'medium', 3, NULL, '2023-10-10 16:20:00'),
(8, 'feature', 'Could you add more guided meditations for creative blocks? I\'m a writer and this would be very helpful.', NULL, 'olivia.c@example.com', 'resolved', 'We\'ve added a new "Creative Flow" meditation series specifically for writers!', 'medium', 2, '2023-10-06 14:30:00', '2023-09-22 10:15:00'),
(9, 'bug', 'When I try to export my data, the file is corrupted and won\'t open.', NULL, 'james.w@example.com', 'processing', 'Our team is working on this export issue and will have a fix soon.', 'high', 1, NULL, '2023-10-14 11:45:00'),
(10, 'praise', 'The new sleep meditation feature is amazing! I\'ve been sleeping better than I have in years.', NULL, 'amy.z@example.com', 'resolved', 'Thank you for your feedback! We\'re so glad the sleep meditations are helping you.', 'low', 2, '2023-10-11 09:20:00', '2023-10-09 20:30:00'),
(11, 'feature', 'It would be helpful to have a journaling prompt generator for days when I don\'t know what to write about.', NULL, 'chris.m@example.com', 'processing', 'We\'re developing a journal prompt feature that will be available soon.', 'medium', 3, NULL, '2023-09-29 15:40:00'),
(12, 'bug', 'The emotion recognition doesn\'t seem accurate for me. It often misclassifies my feelings.', '["https://images.example.com/bug4.jpg"]', 'jessica.g@example.com', 'resolved', 'We\'ve updated our emotion recognition algorithm. Please try again and let us know if you continue to have issues.', 'medium', 1, '2023-10-04 16:10:00', '2023-09-24 11:30:00'),
(13, 'complaint', 'I received a notification that my account was accessed from a different location, but it was me traveling. The security alert was unnecessary.', NULL, 'ryan.h@example.com', 'resolved', 'We\'re sorry for the inconvenience. You can now adjust your security notification settings in the app.', 'low', 2, '2023-10-07 13:20:00', '2023-10-01 08:15:00'),
(14, 'feature', 'Could you add a feature to set goals for emotional well-being and track progress?', NULL, 'sophia.z@example.com', 'processing', 'This is a great idea! We\'re planning to add wellness goal tracking in a future update.', 'medium', 3, NULL, '2023-10-02 14:50:00'),
(15, 'bug', 'The app is using a lot of battery on my device. It drains much faster when the app is running.', NULL, 'kevin.c@example.com', 'resolved', 'We\'ve optimized the app\'s battery usage in the latest update. Please update your app to version 2.1.4.', 'high', 1, '2023-10-09 15:30:00', '2023-09-26 17:40:00');

-- 数据统计表 (15条 → 修正为20条，补充缺失的userId对应关系，原数据无类型冲突)
INSERT INTO Statistics (userId, date, loginCount, chatDuration, messageCount, emotionRecords, diaryCount, avgMood, postCount, commentCount, likeReceived, resourcePlayed, activeMinutes) VALUES
(1, '2023-10-15', 2, 2700, 45, 3, 1, 8.2, 1, 3, 12, 2, 180),
(1, '2023-10-14', 1, 1800, 32, 2, 0, 6.5, 0, 2, 8, 1, 120),
(2, '2023-10-15', 1, 3000, 52, 1, 1, 6.0, 1, 5, 15, 1, 210),
(2, '2023-10-13', 2, 1200, 24, 2, 0, 8.5, 1, 1, 7, 2, 90),
(3, '2023-10-12', 1, 2250, 38, 1, 0, 5.5, 0, 4, 10, 0, 150),
(3, '2023-10-10', 1, 900, 18, 1, 1, 8.7, 1, 0, 14, 1, 105),
(4, '2023-10-15', 2, 1800, 35, 2, 0, 9.0, 1, 2, 21, 0, 135),
(4, '2023-10-11', 1, 2700, 42, 1, 1, 6.2, 1, 3, 9, 1, 195),
(5, '2023-10-12', 1, 1350, 26, 2, 1, 7.5, 0, 1, 5, 2, 85),
(5, '2023-10-10', 1, 450, 12, 1, 0, 5.0, 1, 0, 3, 0, 45),
(6, '2023-10-13', 2, 2400, 48, 2, 0, 7.8, 1, 4, 18, 1, 170),
(7, '2023-10-14', 1, 3000, 55, 1, 1, 6.8, 1, 2, 11, 1, 200),
(8, '2023-10-12', 1, 1800, 32, 1, 1, 8.2, 0, 3, 12, 2, 125),
(9, '2023-10-14', 1, 2250, 39, 2, 0, 7.4, 1, 1, 6, 0, 160),
(10, '2023-10-14', 1, 1350, 27, 1, 0, 8.7, 0, 2, 14, 1, 95),
(11, '2023-10-15', 2, 1800, 36, 1, 0, 8.6, 1, 1, 19, 0, 130),
(12, '2023-10-15', 1, 1500, 30, 2, 0, 8.3, 0, 2, 8, 1, 100),
(13, '2023-10-10', 1, 900, 19, 1, 0, 6.2, 1, 3, 7, 0, 75),
(14, '2023-10-15', 2, 1200, 25, 1, 0, 8.9, 1, 0, 23, 0, 110),
(15, '2023-10-13', 1, 1800, 36, 1, 0, 8.7, 1, 2, 15, 1, 145);

-- AI模型配置表 (10条，修正字符串转义：We''re → We're，原数据无类型冲突)
INSERT INTO Model (name, type, version, apiUrl, apiKey, accuracy, responseTime, requestCount, errorCount, status, description, createTime) VALUES
('EmotionNet V3', 'emotion', '3.0', 'https://api.example.com/emotion/v3', '', 92.5, 150, 125000, 1250, 'active', 'Advanced emotion recognition model with improved accuracy for text and voice inputs', '2023-06-15 10:00:00'),
('TextInsight V2', 'text', '2.0', 'https://api.example.com/text/v2', '', 89.2, 120, 98000, 870, 'active', 'Text analysis model for sentiment, keywords, and emotional tone detection', '2023-07-20 14:30:00'),
('VoiceSense V4', 'voice', '4.0', 'https://api.example.com/voice/v4', '', 91.8, 180, 76000, 650, 'active', 'Voice emotion recognition with improved accuracy for different languages and accents', '2023-05-10 09:15:00'),
('FaceExpr V3', 'face', '3.0', 'https://api.example.com/face/v3', '', 93.4, 220, 54000, 430, 'active', 'Facial expression recognition model with real-time capabilities', '2023-04-25 11:45:00'),
('EmotionNet V2', 'emotion', '2.0', 'https://api.example.com/emotion/v2', '', 88.6, 140, 230000, 4500, 'deprecated', 'Previous version of emotion recognition model', '2023-01-10 16:20:00'),
('TextInsight V1', 'text', '1.0', 'https://api.example.com/text/v1', '', 85.3, 110, 180000, 3200, 'deprecated', 'Initial text analysis model', '2022-11-30 13:00:00'),
('VoiceSense V3', 'voice', '3.0', 'https://api.example.com/voice/v3', '', 89.5, 170, 110000, 2100, 'deprecated', 'Previous version of voice emotion recognition', '2023-02-15 10:45:00'),
('EmotionNet V4', 'emotion', '4.0', 'https://api.example.com/emotion/v4', '', 94.2, 160, 0, 0, 'testing', 'Next generation emotion recognition model with multimodal support', '2023-10-05 08:30:00'),
('FaceExpr V4', 'face', '4.0', 'https://api.example.com/face/v4', '', 95.1, 200, 0, 0, 'testing', 'Advanced facial expression model with micro-expression detection', '2023-09-20 15:10:00'),
('MultiModal V1', 'emotion', '1.0', 'https://api.example.com/multimodal/v1', '', 92.8, 250, 0, 0, 'testing', 'Multimodal emotion recognition combining text, voice, and facial expressions', '2023-09-25 14:20:00');

-- 补充更多多模态数据 (10条)
INSERT INTO Media (emotionId, mediaType, content, fileUrl, fileSize, duration, result, processStatus, createTime) VALUES
(16, 'text', 'Just published my new blog post about emotional intelligence! Really proud of how it turned out.', NULL, NULL, NULL, '{"sentiment": "positive", "confidence": 0.92, "emotions": {"satisfaction": 0.80, "pride": 0.75}}', 'success', '2023-10-12 10:15:00'),
(17, 'face', NULL, 'https://media.example.com/images/frustrated_face789.jpg', 2816000, NULL, '{"facial_expression": "frustration", "confidence": 0.89, "eye_contact": "averted", "mouth_expression": "tight", "face_landmarks": {"brows": "furrowed", "jaw": "clenched"}}', 'success', '2023-10-14 14:50:00'),
(18, 'voice', NULL, 'https://media.example.com/voice/relief456.mp3', 2432000, 40, '{"emotion": "relief", "intensity": 0.80, "confidence": 0.92, "speech_rate": "relaxed", "tone": "calm"}', 'success', '2023-10-14 18:30:00'),
(19, 'video', NULL, 'https://media.example.com/videos/social_anxiety123.mp4', 18432000, 150, '{"overall_emotion": "anxiety", "confidence": 0.88, "facial_expressions": ["nervous", "worried"], "body_language": "withdrawn", "speech_emotion": "anxious"}', 'success', '2023-10-13 19:45:00'),
(20, 'text', 'Had such an amazing time at the party! Met so many interesting people and even danced. Glad I pushed myself out of my comfort zone.', NULL, NULL, NULL, '{"sentiment": "positive", "confidence": 0.95, "emotions": {"joy": 0.75, "surprise": 0.85, "pride": 0.70}}', 'success', '2023-10-14 00:15:00'),
(1, 'image', NULL, 'https://media.example.com/images/project_success123.jpg', 3456000, NULL, '{"facial_expression": "joy", "confidence": 0.94, "eye_contact": "direct", "mouth_expression": "big_smile", "face_landmarks": {"eyes": "crinkled", "cheeks": "raised"}}', 'success', '2023-10-15 10:35:00'),
(5, 'text', 'That disagreement with my colleague really escalated. I need to work on my communication skills and learn to stay calm in conflicts.', NULL, NULL, NULL, '{"sentiment": "negative", "confidence": 0.87, "emotions": {"anger": 0.75, "regret": 0.65, "self-reflection": 0.80}}', 'success', '2023-10-12 11:35:00'),
(8, 'voice', NULL, 'https://media.example.com/voice/promotion_joy123.mp3', 2688000, 38, '{"emotion": "joy", "intensity": 0.90, "confidence": 0.94, "speech_rate": "excited", "pitch": "high", "volume": "enthusiastic"}', 'success', '2023-10-15 09:30:00'),
(12, 'text', 'The client presentation was a huge success! They signed the contract immediately. So proud of our team effort.', NULL, NULL, NULL, '{"sentiment": "positive", "confidence": 0.96, "emotions": {"pride": 0.85, "satisfaction": 0.90, "gratitude": 0.75}}', 'success', '2023-10-13 16:25:00'),
(15, 'video', NULL, 'https://media.example.com/videos/creative_block456.mp4', 14592000, 110, '{"overall_emotion": "frustration", "confidence": 0.90, "facial_expressions": ["frustrated", "tired"], "body_language": "slumped", "speech_emotion": "discouraged"}', 'success', '2023-10-11 17:25:00');


