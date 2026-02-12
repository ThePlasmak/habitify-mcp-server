import { HabitifyApiClient } from '@sargonpiraev/habitify-api-client'
import axios from 'axios'
import { env } from './env.js'

// Create a patched Habitify API client that doesn't use "Bearer" prefix
// (The original HabitifyApiClient incorrectly adds "Bearer" but Habitify API wants raw key)
class PatchedHabitifyApiClient extends HabitifyApiClient {
  private patchedClient

  constructor(apiKey: string) {
    super(apiKey)
    // Override the internal client with correct auth header
    this.patchedClient = axios.create({
      baseURL: 'https://api.habitify.me',
      headers: {
        Authorization: apiKey, // Raw key, no "Bearer" prefix
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    })
  }

  // Override get method to use patched client
  async get<T = unknown>(url: string, params?: unknown): Promise<T> {
    const response = await this.patchedClient.get(url, { params })
    return response.data
  }

  // Override post method
  async post<T = unknown>(url: string, data?: unknown): Promise<T> {
    const response = await this.patchedClient.post(url, data)
    return response.data
  }

  // Override put method
  async put<T = unknown>(url: string, data?: unknown): Promise<T> {
    const response = await this.patchedClient.put(url, data)
    return response.data
  }

  // Override delete method
  async delete<T = unknown>(url: string): Promise<T> {
    const response = await this.patchedClient.delete(url)
    return response.data
  }

  // Override getLogs to use correct endpoint (/logs/{habit_id} not /habits/{habit_id}/logs)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getLogs(params: { habit_id: string; from?: string; to?: string }): Promise<any> {
    const { habit_id, ...queryParams } = params
    return this.get(`/logs/${habit_id}`, queryParams)
  }
}

// Create Habitify API client with patched auth
export const habitifyClient = new PatchedHabitifyApiClient(env.HABITIFY_API_KEY)
