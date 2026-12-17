import mongoose from 'mongoose';
import { getEnvConfig } from '../config/env';

export interface MongoHealthStatus {
  configured: boolean;
  connected: boolean;
  readyState: number;
  stateLabel: string;
  databaseName: string | null;
  error: string | null;
}

let lastConnectionError: string | null = null;
let lastAttemptAt = 0;

function readyStateLabel(state: number): string {
  switch (state) {
    case 0:
      return 'disconnected';
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'unknown';
  }
}

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

function sanitizeMongoError(message: string): string {
  // Never expose credentials or raw connection URIs in error responses
  return message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, 'mongodb://[redacted]');
}

export async function connectMongoDB(): Promise<boolean> {
  const { mongodbUri } = getEnvConfig();
  if (!mongodbUri) {
    lastConnectionError = 'MONGODB_URI is not configured in environment secrets.';
    return false;
  }

  if (!mongodbUri.startsWith('mongodb://') && !mongodbUri.startsWith('mongodb+srv://')) {
    lastConnectionError = 'MONGODB_URI must start with mongodb:// or mongodb+srv://';
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    lastConnectionError = null;
    return true;
  }

  try {
    lastAttemptAt = Date.now();
    await mongoose.connect(mongodbUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    lastConnectionError = null;
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown MongoDB connection error';
    lastConnectionError = sanitizeMongoError(message);
    return false;
  }
}

export async function getMongoHealth(): Promise<MongoHealthStatus> {
  const { mongodbUri } = getEnvConfig();
  const configured = Boolean(mongodbUri);
  const readyState = mongoose.connection.readyState;

  if (!configured) {
    return {
      configured: false,
      connected: false,
      readyState,
      stateLabel: 'unconfigured',
      databaseName: null,
      error: 'MONGODB_URI is not configured in environment secrets.',
    };
  }

  if (readyState === 0 && Date.now() - lastAttemptAt > 15000) {
    await connectMongoDB();
  }

  const currentReadyState = mongoose.connection.readyState;
  let connected = currentReadyState === 1;
  let pingError = lastConnectionError;

  if (connected && mongoose.connection.db) {
    try {
      await mongoose.connection.db.admin().ping();
      pingError = null;
    } catch (err) {
      connected = false;
      pingError = sanitizeMongoError(
        err instanceof Error ? err.message : 'MongoDB ping failed'
      );
    }
  }

  return {
    configured,
    connected,
    readyState: currentReadyState,
    stateLabel: readyStateLabel(currentReadyState),
    databaseName: connected ? mongoose.connection.name || null : null,
    error: pingError,
  };
}
