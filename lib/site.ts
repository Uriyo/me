/**
 * Everything the site says about you lives here, so copy changes don't mean
 * hunting through components. Projects, posts and photos are in
 * public/constants.ts.
 */

export const profile = {
  name: 'Kushagra Gangwar',
  headline: 'I build the environments AI agents learn in.',
  intro:
    "I'm Kushagra, a software engineer working on agentic AI: RL environments, agent harnesses, RLHF and model evaluation.",
  metaDescription:
    'Kushagra Gangwar is a software engineer working on agentic AI: reinforcement-learning environments, agent harnesses, RLHF and model evaluation.',
  email: 'kushagra6434@gmail.com',
  location: 'Delhi, India',
  availability:
    "I'm currently available for freelance work and interesting projects. I usually reply within 24 hours.",
  voiceAgentUrl: 'https://portfolio-bot-tau.vercel.app/',
};

export const socials = [
  { name: 'GitHub', href: 'https://github.com/Uriyo' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/kushagra6434/' },
  { name: 'X', href: 'https://x.com/Kushagra_Gojo' },
];

/**
 * The five areas, in the order work flows through them. They are numbered on
 * the page because they form a cycle: the last feeds the first.
 */
export const focusAreas = [
  {
    name: 'RL environments',
    summary:
      'Tasks, tools and reward functions an agent can act in. Clean resets, end states that can be verified, and rewards that are hard to game.',
  },
  {
    name: 'Harness engineering',
    summary:
      'The scaffolding that runs a model against a task: tool calls, sandboxes, context management, retries, and traces you can replay.',
  },
  {
    name: 'Agentic AI',
    summary:
      'Multi-step agents that plan, call tools, check their own work and recover when a step goes wrong.',
  },
  {
    name: 'Model evaluation',
    summary:
      'Graders, rubrics and benchmarks that turn a trajectory into a score, plus the checks that the score means what it claims.',
  },
  {
    name: 'RLHF',
    summary:
      'Human preferences and rubric feedback, collected carefully and turned into the reward signal for the next round of training.',
  },
];

export interface Role {
  title: string;
  company: string;
  period: string;
  points: string[];
}

export const experience: Role[] = [
  {
    title: 'Software Engineer',
    company: 'Ethara AI',
    period: 'Feb 2026 – Present',
    points: [
      'Scale and optimize full-stack systems and high-throughput data pipelines for LLM post-training, including a SWE task pipeline that delivered 5,000 multi-language coding tasks to a client.',
      'Engineer evaluation and agent harnesses that run models on multi-turn and tool-use tasks at scale, automating scoring, regression tracking and failure analysis across checkpoints.',
      'Curate and validate domain-specific instruction datasets for complex multi-turn reasoning, improving alignment quality for supervised fine-tuning (SFT) and RLHF.',
      'Design rubric-based evaluation frameworks and inference staging setups that programmatically screen model outputs for safety, accuracy, coherence and instruction following.',
      'Partner with quality leads, subject-matter experts and AI operations to ship automated data validation scripts that protect data integrity and meet enterprise SLAs.',
    ],
  },
  {
    title: 'Software Engineer',
    company: 'Prepzo.ai',
    period: 'Mar 2025 – Jan 2026',
    points: [
      'Led end-to-end engineering of an AI career coaching platform (Next.js, Flask, Pinecone, LiveKit) for resume reviews, mock interviews and career guidance, serving 900+ users and driving a 25% lift in platform usage.',
      'Architected the LLM-based conversational flows for the AI career coach, cutting user query resolution time by 40%.',
      'Introduced a real-time response rating feedback loop that reduced negative feedback by 10% and fed continuous model improvements.',
      'Deployed production infrastructure on AWS EC2 and S3 with CI/CD pipelines, reducing manual release overhead by 80%, and cut initial page load time by 25% through SSR, caching and asset minimization.',
    ],
  },
  {
    title: 'Software Developer',
    company: 'SYMB Technologies',
    period: 'Jun 2024 – Oct 2024',
    points: [
      'Shipped core REST APIs in Node.js and PostgreSQL for user profile and policy management, reducing average content load time by 1.5 seconds.',
      'Automated form submissions and content delivery with Flask and PostgreSQL backend workflows, cutting content creation cycle time by 30% in the first quarter.',
    ],
  },
];

export const education = [
  {
    title: 'B.Tech in Computer Science and Engineering',
    place: 'Dr. APJ Abdul Kalam Technical University',
    period: '2020 – 2024',
  },
  {
    title: 'Senior Secondary Education',
    place: 'Shiv Jyoti International School',
    period: '2019 – 2020',
  },
];

export const recognition = [
  { title: 'AWS Certified Cloud Practitioner', place: 'Amazon Web Services', period: '2023' },
  { title: 'Smart India Hackathon', place: 'Grand finalist', period: '2022' },
  { title: 'Flipkart Grid', place: 'Runner-up', period: '2022' },
];

export const toolbox = [
  {
    group: 'LLMs and evaluation',
    tools: [
      'SFT',
      'RLHF',
      'Evaluation harnesses',
      'Agent harnesses',
      'Rubric-based evaluation',
      'Dataset curation',
      'RAG',
      'LangChain',
      'LangGraph',
      'LangSmith',
      'OpenClaw',
      'Vector search',
    ],
  },
  {
    group: 'Languages',
    tools: ['Python', 'SQL', 'TypeScript', 'JavaScript', 'C/C++'],
  },
  {
    group: 'Backend',
    tools: ['FastAPI', 'Flask', 'Node.js', 'REST APIs', 'Celery', 'Data pipelines'],
  },
  {
    group: 'Cloud and data',
    tools: ['AWS (EC2, S3, EKS, ECR)', 'Docker', 'CI/CD', 'PostgreSQL', 'Redis', 'Pinecone', 'Supabase', 'n8n'],
  },
  {
    group: 'Frontend',
    tools: ['Next.js', 'React', 'Tailwind CSS', 'shadcn/ui'],
  },
];
