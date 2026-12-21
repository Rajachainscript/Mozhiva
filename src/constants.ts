import type { ToolMeta } from './types';

export const APP_NAME = 'Mozhiva';
export const APP_SUBTITLE = 'Say Better. Connect Deeper.';
export const APP_TAGLINE = 'AI Message Maker';
export const BRAND_MARK_SRC = '/assets/aistudio/Gemini_Generated_Image_87a92024.png';
export const HERO_IMAGE_SRC = '/assets/aistudio/Gemini_Generated_Image_87a92024.png';
export const EMPTY_STATE_IMAGE_SRC = '/src/assets/images/empty_notes_blush_1797826713085.jpg';

export const TOOLS: ToolMeta[] = [
  {
    id: 'smart-reply',
    title: 'Smart Reply',
    shortTitle: 'Smart Reply',
    description: 'Paste a message or share a screenshot to get thoughtful, ready-to-send replies.',
    category: 'Reply',
    placeholder: 'Paste the message you received...',
  },
  {
    id: 'message-generator',
    title: 'Message Generator',
    shortTitle: 'Generator',
    description: 'Describe what you want to say and get multiple tailored drafts in seconds.',
    category: 'Write',
    placeholder: 'e.g., I want to ask HR about my interview results politely...',
  },
  {
    id: 'tone-changer',
    title: 'Tone Changer',
    shortTitle: 'Tone',
    description: 'Shift any draft across twelve tones while keeping your original meaning intact.',
    category: 'Polish',
    placeholder: 'Paste a draft to adjust its tone...',
  },
  {
    id: 'email-writer',
    title: 'Email Writer',
    shortTitle: 'Email',
    description: 'Compose structured emails with subject lines, clear paragraphs, and sign-offs.',
    category: 'Write',
    placeholder: 'Share the goal and key points of your email...',
  },
  {
    id: 'social-messages',
    title: 'Social Media Messages',
    shortTitle: 'Social',
    description: 'Craft WhatsApp notes, DMs, LinkedIn messages, wishes, and natural captions.',
    category: 'Connect',
    placeholder: 'What occasion, post, or message are you writing for?',
  },
  {
    id: 'grammar-fix',
    title: 'Grammar Fix',
    shortTitle: 'Grammar',
    description: 'Polish grammar, spelling, punctuation, and clarity with side-by-side comparison.',
    category: 'Polish',
    placeholder: 'Paste text to proofread and compare...',
  },
  {
    id: 'translation',
    title: 'Translation',
    shortTitle: 'Translate',
    description: 'Translate across ten languages while preserving tone, intent, and cultural context.',
    category: 'Connect',
    placeholder: 'Enter text to translate naturally...',
  },
  {
    id: 'professional',
    title: 'Professional Communication',
    shortTitle: 'Workplace',
    description: 'Handle executive updates, negotiations, escalations, and team notes diplomatically.',
    category: 'Write',
    placeholder: 'Describe the workplace situation and key facts...',
  },
];

export const TONES = [
  'Professional',
  'Friendly',
  'Romantic',
  'Funny',
  'Casual',
  'Formal',
  'Polite',
  'Confident',
  'Emotional',
  'Apologetic',
  'Persuasive',
  'Short and direct',
] as const;

export const RELATIONSHIP_CONTEXTS = [
  'Friends',
  'Family',
  'Romantic relationships',
  'Professional contacts',
  'Customers',
  'Unknown contacts',
] as const;

export const MESSAGE_CATEGORIES = [
  'Everyday chat',
  'Career & HR',
  'Client follow-up',
  'Personal request',
  'Thank you',
  'Apology',
  'Announcement',
  'Invitation',
] as const;

export const MESSAGE_LENGTHS = ['Short', 'Medium', 'Detailed'] as const;

export const EMAIL_CATEGORIES = [
  'Job application',
  'Interview follow-up',
  'Business inquiry',
  'Customer support',
  'Thank-you email',
  'Meeting request',
  'Resignation',
  'General email',
] as const;

export const LANGUAGES = [
  'English',
  'Tamil',
  'Hindi',
  'Telugu',
  'Kannada',
  'Malayalam',
  'French',
  'Spanish',
  'German',
  'Arabic',
] as const;

export const SOCIAL_PLATFORMS = [
  'WhatsApp messages',
  'Instagram DMs',
  'LinkedIn messages',
  'Facebook messages',
  'Birthday wishes',
  'Festival wishes',
  'Congratulations',
  'Thank-you messages',
  'Captions and short posts',
] as const;

export const PROFESSIONAL_SCENARIOS = [
  'Project status update',
  'Salary or role conversation',
  'Declining a request politely',
  'Escalation or blocker note',
  'Feedback to a teammate',
  'Client expectation reset',
  'Meeting agenda & recap',
  'Internal announcement',
] as const;

export const WRITING_STYLES = [
  'Simple English',
  'Natural conversational',
  'Professional polished',
  'Short and crisp',
  'Warm and detailed',
  'Friendly everyday',
] as const;

export const FAVORITE_FOLDERS = [
  'All',
  'Work',
  'Personal',
  'Replies',
  'Emails',
  'Social',
] as const;

export const ONBOARDING_SLIDES = [
  {
    index: '01',
    title: 'Generate smarter messages',
    description: 'Turn a quick thought into polished, natural drafts shaped around your exact intent, length, and tone.',
  },
  {
    index: '02',
    title: 'Reply naturally to conversations',
    description: 'Paste a message or share a screenshot with your consent to receive thoughtful replies fitted to the relationship.',
  },
  {
    index: '03',
    title: 'Improve professional communication',
    description: 'Write clear emails, polish grammar with exact change comparisons, and navigate workplace messages with confidence.',
  },
  {
    index: '04',
    title: 'Translate and personalize messages',
    description: 'Communicate naturally across ten languages and save your preferred writing style with full control over memory.',
  },
] as const;

export const EXAMPLE_PROMPTS: Record<string, string[]> = {
  'message-generator': [
    'Ask HR politely for an update on my interview results from last Thursday.',
    'Let a friend know I need to reschedule our dinner to next Friday.',
    'Send a warm note thanking a mentor for reviewing my portfolio.',
  ],
  'smart-reply': [
    'Hey! Are you still free to jump on a quick call at 4 PM to finalize the slides?',
    'Thank you for your quote. It is slightly above our budget—is there any flexibility?',
    'Sorry I missed your call earlier! Everything okay?',
  ],
  'tone-changer': [
    'You still have not sent me the file I asked for yesterday. Please send it now.',
    'I cannot make it to the meeting today because I have too much work.',
    'Thanks for the help, that was really nice of you.',
  ],
  'email-writer': [
    'Follow up after a senior designer interview on Tuesday. Reiterate excitement about the design systems team and ask about next steps.',
    'Request a 20-minute sync next week with a prospective client to walk through our proposal timeline.',
    'Politely submit my two-week notice while expressing genuine appreciation for the team.',
  ],
  'grammar-fix': [
    'Hi team, please find attached the report which I have worked on it since monday. Let me know if their is any questions or changes needed.',
    'I am writing to inform you that I will not able to attend todays call due to a prior appointment with client.',
  ],
  'translation': [
    'Thank you so much for your warm hospitality. I truly enjoyed spending time with your family.',
    'Please let me know a convenient time for us to review the project schedule together.',
  ],
  'social-messages': [
    'Birthday wish for an older sister who just started her own studio.',
    'Warm LinkedIn note congratulating a former colleague on a promotion.',
    'Short Diwali wish for close friends and neighbors.',
  ],
  'professional': [
    'Flag a 2-day slip on the mobile checkout QA milestone because the payment sandbox is down, and propose Friday as the updated sign-off.',
    'Decline an extra sprint task politely while protecting current launch commitments.',
  ],
};
