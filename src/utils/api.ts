import axios from 'axios';
import { MYMEMORY_API, API_TIMEOUT } from './constants';

const apiClient = axios.create({
  timeout: API_TIMEOUT,
  headers: { 'Accept': 'application/json' },
});

apiClient.interceptors.request.use(
  (config) => {
    const start = performance.now();
    (config as any)._startTime = start;
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    const start = (response.config as any)._startTime;
    if (start) {
      response.headers['x-response-time'] = String(Math.round(performance.now() - start));
    }
    return response;
  },
  (error) => {
    if (error.code === 'ECONNABORTED') {
      error.userMessage = 'Request timed out. Please check your connection.';
    } else if (!error.response) {
      error.userMessage = 'Network error. Please check your internet connection.';
    } else if (error.response.status === 429) {
      error.userMessage = 'Rate limit reached. Please wait a moment.';
    } else if (error.response.status >= 500) {
      error.userMessage = 'Server error. Please try again later.';
    } else {
      error.userMessage = 'Translation failed. Please try again.';
    }
    return Promise.reject(error);
  }
);

export async function fetchTranslation(
  text: string,
  sourceLang: string,
  targetLang: string
) {
  const langpair = sourceLang === 'auto'
    ? `|${targetLang}`
    : `${sourceLang}|${targetLang}`;

  const response = await apiClient.get(MYMEMORY_API, {
    params: { q: text.slice(0, 500), langpair },
  });

  return response.data;
}

export default apiClient;
