import type {
  EmailResponse,
  GrammarFixResponse,
  MultiVersionResponse,
  SmartReplyResponse,
  TranslationResponse,
} from '../types';

export interface PersonalizationPayload {
  writingStyle: string;
  defaultLanguage: string;
  preferredTones: string[];
  personalizationEnabled: boolean;
  memoryItems: string[];
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Network connection failed. Please check your connection and try again.');
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    const serverMessage =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Something went wrong while generating your message. Please try again.';
    throw new Error(serverMessage);
  }

  return data as T;
}

export const messageApi = {
  smartReply: (payload: {
    incomingMessage: string;
    context: string;
    relationship: string;
    tone: string;
    language: string;
    screenshotConsent?: boolean;
    screenshotBase64?: string;
    screenshotMime?: string;
    preferences: PersonalizationPayload;
  }) => postJson<SmartReplyResponse>('/api/v1/messages/smart-reply', payload),

  generate: (payload: {
    goal: string;
    category: string;
    tone: string;
    length: string;
    language: string;
    context: string;
    preferences: PersonalizationPayload;
  }) => postJson<MultiVersionResponse>('/api/v1/messages/generate', payload),

  toneChange: (payload: {
    message: string;
    tone: string;
    language: string;
    preferences: PersonalizationPayload;
  }) => postJson<MultiVersionResponse>('/api/v1/messages/tone-change', payload),

  email: (payload: {
    category: string;
    recipient: string;
    keyPoints: string;
    tone: string;
    language: string;
    senderName: string;
    preferences: PersonalizationPayload;
  }) => postJson<EmailResponse>('/api/v1/messages/email', payload),

  grammarFix: (payload: {
    text: string;
    clarityMode: string;
    language: string;
  }) => postJson<GrammarFixResponse>('/api/v1/messages/grammar-fix', payload),

  translate: (payload: {
    text: string;
    sourceLanguage: string;
    targetLanguage: string;
    tone: string;
  }) => postJson<TranslationResponse>('/api/v1/messages/translate', payload),

  social: (payload: {
    platform: string;
    topic: string;
    tone: string;
    language: string;
    preferences: PersonalizationPayload;
  }) => postJson<MultiVersionResponse>('/api/v1/messages/social', payload),

  professional: (payload: {
    scenario: string;
    details: string;
    audience: string;
    tone: string;
    language: string;
    preferences: PersonalizationPayload;
  }) => postJson<MultiVersionResponse>('/api/v1/messages/professional', payload),
};
