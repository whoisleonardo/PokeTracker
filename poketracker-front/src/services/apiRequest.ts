import { api } from './api';
import { AxiosRequestConfig } from 'axios';

/**
 * Função genérica para fazer requisições autenticadas
 * Inclui automaticamente o JWT e faz refresh se necessário
 */
export async function apiRequest<T = any>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> {
  try {
    const response = await api.request<T>({
      method,
      url,
      data,
      ...config,
    });
    
    return response.data;
  } catch (error: any) {
    // O interceptor já trata o refresh automático
    // Aqui só propagamos o erro para o chamador tratar
    throw error;
  }
}

/**
 * Helpers específicos para cada método HTTP
 */
export const apiGet = <T = any>(url: string, config?: AxiosRequestConfig) =>
  apiRequest<T>('GET', url, undefined, config);

export const apiPost = <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
  apiRequest<T>('POST', url, data, config);

export const apiPut = <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
  apiRequest<T>('PUT', url, data, config);

export const apiDelete = <T = any>(url: string, config?: AxiosRequestConfig) =>
  apiRequest<T>('DELETE', url, undefined, config);

export const apiPatch = <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
  apiRequest<T>('PATCH', url, data, config);

/**
 * Exemplo de uso:
 * 
 * // GET
 * const cards = await apiGet<SearchCardResult[]>('/api/cards/search?name=Pikachu');
 * 
 * // POST
 * const result = await apiPost('/api/me/collection', { 
 *   cardApiId: 'xyz', 
 *   quantity: 1, 
 *   price: 10.50 
 * });
 * 
 * // DELETE
 * await apiDelete(`/api/me/collection/${cardId}`);
 */
