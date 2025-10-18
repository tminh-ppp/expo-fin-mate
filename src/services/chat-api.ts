import axios from 'axios';
import { API_AI_URL } from '@/services/env';

const CHAT_API_CLIENT = axios.create({
  baseURL: API_AI_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    accept: 'application/json',
  },
});

export interface ChatRequest {
  user_id: string;
  session_id: string;
  query: string;
  suggestion: boolean;
}

export interface ChatResponse {
  answer: string;
  suggestion: string;
  session_id: string;
}

export const chatApi = {
  sendMessage: async (data: ChatRequest): Promise<ChatResponse> => {
    console.log(data, "--data");
    const response = await CHAT_API_CLIENT.post('/chat/', data);
    return response.data;
  },
  getSessionsByUser: async (userId: string): Promise<any> => {
    const response = await CHAT_API_CLIENT.get(`/chat/sessions/${userId}`);
    return response.data;
  },
  getHistory: async (sessionId: string, limit?: number): Promise<any> => {
    const response = await CHAT_API_CLIENT.get('/chat/history', {
      params: { session_id: sessionId, limit },
    });
    return response.data;
  },
};
