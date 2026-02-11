
import { api } from '../lib/api';

export interface ModerationResult {
  isSafe: boolean;
  reason?: string;
}

export const moderateContent = async (text: string): Promise<ModerationResult> => {
  return await api.moderateContent(text);
};
