import axios from 'axios';
import { API_AI_URL } from '@/services/env';

const OCR_API_CLIENT = axios.create({
  baseURL: API_AI_URL,
  timeout: 60000,
  headers: {
    accept: 'application/json',
  },
});

export interface OCRRequest {
  session_id: string;
  user_id: string;
  file: any; // File, Blob, hoặc { uri, type, name } trong React Native
  hints?: string;
  debug?: boolean;
}

export interface OCRAmount {
  value: number;
  currency: string;
}

export interface OCRCategory {
  code: string;
  name: string;
}

export interface OCRItem {
  name: string;
  qty: number;
}

export interface OCRMeta {
  needs_review: boolean;
  warnings: string[];
}

export interface OCRResult {
  transaction_date: string;
  amount: OCRAmount;
  category: OCRCategory;
  items: OCRItem[];
  meta: OCRMeta;
}

export interface OCRResponse {
  job_id: string;
  session_id: string;
  user_id: string;
  filename: string;
  status: string;
  created_at: string;
  result: OCRResult;
}

export const ocrApi = {
  extractExpense: async (data: OCRRequest): Promise<OCRResponse> => {
    const formData = new FormData();

    // @ts-ignore
    formData.append('file', {
      uri: data.file.uri,
      type: data.file.type || 'image/jpeg',
      name: data.file.name || 'upload.jpg',
    });

    formData.append('session_id', data.session_id);
    formData.append('user_id', data.user_id);

    if (data.hints) formData.append('hints', data.hints);
    if (data.debug !== undefined) formData.append('debug', String(data.debug));

    try {
      const response = await OCR_API_CLIENT.post<OCRResponse>(
        '/ocr/expense:extract',
        formData
      );

      return response.data;
    } catch (error: any) {
      console.error(
        '❌ OCR extractExpense error:',
        error.response?.data || error
      );
      throw error;
    }
  },
};
