import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  groqApiKey: string;
  groqModel: string;
  hindsightApiKey: string;
  hindsightBaseUrl: string;
  mongodbUri: string;
}

const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';
const DEFAULT_HINDSIGHT_URL = 'https://api.hindsight.vectorize.io';

function looksLikeGroqKey(val: string): boolean {
  return val.startsWith('gsk_');
}

function looksLikeHindsightKey(val: string): boolean {
  return val.startsWith('hs_') || val.startsWith('hsk_');
}

function isValidHttpUrl(val: string): boolean {
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(val);
}

export function getEnvConfig(): EnvConfig {
  const rawGroqKey = (process.env.GROQ_API_KEY || '').trim();
  const rawGroqModel = (process.env.GROQ_MODEL || '').trim();

  // Protect against swapped or accidentally pasted API keys in GROQ_MODEL
  let groqApiKey = rawGroqKey;
  let groqModel = DEFAULT_GROQ_MODEL;

  if (looksLikeGroqKey(rawGroqModel)) {
    if (!groqApiKey) {
      groqApiKey = rawGroqModel;
    }
    groqModel = DEFAULT_GROQ_MODEL;
  } else if (rawGroqModel && !rawGroqModel.includes(' ')) {
    groqModel = rawGroqModel;
  }

  // If someone accidentally put a model name in GROQ_API_KEY and key in GROQ_MODEL
  if (rawGroqKey && !looksLikeGroqKey(rawGroqKey) && looksLikeGroqKey(rawGroqModel)) {
    groqApiKey = rawGroqModel;
    groqModel = rawGroqKey;
  }

  const rawHindsightKey = (process.env.HINDSIGHT_API_KEY || '').trim();
  const rawHindsightUrl = (process.env.HINDSIGHT_BASE_URL || '').trim();

  // Protect against swapped or accidentally pasted API keys in HINDSIGHT_BASE_URL
  let hindsightApiKey = rawHindsightKey;
  let hindsightBaseUrl = DEFAULT_HINDSIGHT_URL;

  if (isValidHttpUrl(rawHindsightUrl)) {
    hindsightBaseUrl = rawHindsightUrl.replace(/\/+$/, '');
  } else if (looksLikeHindsightKey(rawHindsightUrl) && !hindsightApiKey) {
    hindsightApiKey = rawHindsightUrl;
  }

  if (isValidHttpUrl(rawHindsightKey) && looksLikeHindsightKey(rawHindsightUrl)) {
    hindsightBaseUrl = rawHindsightKey.replace(/\/+$/, '');
    hindsightApiKey = rawHindsightUrl;
  }

  return {
    port: Number(process.env.PORT || 3000),
    nodeEnv: process.env.NODE_ENV || 'development',
    groqApiKey,
    groqModel,
    hindsightApiKey,
    hindsightBaseUrl,
    mongodbUri: (process.env.MONGODB_URI || '').trim(),
  };
}
