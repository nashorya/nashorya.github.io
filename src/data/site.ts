export const site = {
  name: '爵爵子',
  githubUser: 'nashorya',
  github: 'https://github.com/nashorya',
  url: 'https://nashorya.github.io',
  title: '爵爵子',
  description: '一笔未尽。爵爵子的公开工作。',
} as const;

export type Work = {
  slug: string;
  repo: string;
  href: string;
  title: string;
  language?: string;
  note: string;
  fork?: boolean;
  star?: number;
};

export const works: Work[] = [
  {
    slug: 'student-agent',
    repo: 'student-agent',
    href: 'https://github.com/nashorya/student-agent',
    title: 'student-agent',
    language: 'TypeScript',
    star: 1,
    note: '具备记忆、自我反思和边界感知的 CLI 编程代理。仓库里写着：真正的大师，永远都怀着一颗学徒的心。这是目前最常写的一处。',
  },
  {
    slug: 'my-ai-vtuber',
    repo: 'my-AI-Vtuber',
    href: 'https://github.com/nashorya/my-AI-Vtuber',
    title: 'AI 虚拟主播',
    language: 'C#',
    note: '虚拟主播后端。对接大模型、本地语音识别 sidecar、语音合成与 VTube Studio，可选 OBS 字幕和 B 站弹幕。',
  },
  {
    slug: 'character-arc',
    repo: 'character-arc',
    href: 'https://github.com/nashorya/character-arc',
    title: '弧光',
    fork: true,
    note: 'AI 小说创作应用，集项目设定、角色关系、剧情大纲、章节写作与多模型 AI 协作于一体。从 uu201/character-arc 分叉。',
  },
  {
    slug: 'alphaos',
    repo: 'alphaOS',
    href: 'https://github.com/nashorya/alphaOS',
    title: 'alphaOS',
    language: 'Python',
    note: '多智能体交易实验，对接 OpenClaw、Hermes 与 TradingAgents；含宏观、新闻、链上与风控。仓库说明几乎还没写。',
  },
  {
    slug: 'xiaosu',
    repo: 'xiaosu',
    href: 'https://github.com/nashorya/xiaosu',
    title: '小苏',
    language: 'Python',
    note: '公司内部助手。在飞书里问制度、查考勤与订单；知识库检索不到就拒答。招聘笔试项目。',
  },
  {
    slug: 'bigwhale',
    repo: 'bigwhale',
    href: 'https://github.com/nashorya/bigwhale',
    title: '上岸',
    language: 'Python',
    note: '考研私聊陪伴。基于 NoneBot2 与 OneBot v11，只处理私聊，群消息一律忽略。',
  },
];
