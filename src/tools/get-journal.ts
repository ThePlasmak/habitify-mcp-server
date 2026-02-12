import { createTool } from '../types.js'
import { habitifyClient } from '../client.js'
import { z } from 'zod'
import { TimeOfDay } from '@sargonpiraev/habitify-api-client/build/types.js'
import { handleError } from '../utils/handle-error.js'

export const getJournalTool = createTool({
  name: 'get-journal',
  description: `
    Get list of habits for a specific date with completion timestamps.
    If specific date is not provided then get the journal for the current date by just omitting target_date parameter.
  `,
  inputSchema: z.object({
    target_date: z.string().optional().describe('The date to get the list of habits for'),
    order_by: z.enum(['priority', 'reminder_time', 'status']).optional().describe('Order habits by specified field'),
    status: z.enum(['in_progress', 'completed', 'failed', 'skipped']).optional().describe('Filter habits by status'),
    area_id: z.string().optional().describe('Filter habits by area ID'),
    time_of_day: z.nativeEnum(TimeOfDay).optional().describe('Filter habits by time of day'),
    include_logs: z.boolean().optional().describe('Include completion timestamps from logs (default: true)'),
  }),
  handle: async ({ target_date, order_by, status, area_id, time_of_day, include_logs = true }) => {
    try {
      const habits = await habitifyClient.getJournal({
        target_date,
        order_by,
        status,
        area_id,
        time_of_day,
      })

      // Enrich completed habits with log timestamps
      if (include_logs && habits) {
        // Parse target_date to determine date range for log fetching
        const targetDate = target_date ? new Date(target_date) : new Date()

        // Format start and end of day in ISO format without microseconds
        const start = new Date(targetDate)
        start.setHours(0, 0, 0, 0)
        const end = new Date(targetDate)
        end.setHours(23, 59, 59, 0)

        const fromStr = start.toISOString().replace('.000Z', '+08:00')
        const toStr = end.toISOString().replace('.000Z', '+08:00')

        // Fetch logs for each completed habit
        const enrichedData = await Promise.all(
          habits.map(async (habit) => {
            if (habit.status === 'completed' && habit.id) {
              try {
                const logs = await habitifyClient.getLogs({
                  habit_id: habit.id,
                  from: fromStr,
                  to: toStr,
                })
                return { ...habit, logs: logs || [] }
              } catch {
                // If log fetching fails, return habit without logs
                return habit
              }
            }
            return habit
          })
        )

        return { content: [{ type: 'text', text: JSON.stringify({ data: enrichedData }) }] }
      }

      return { content: [{ type: 'text', text: JSON.stringify({ data: habits }) }] }
    } catch (error) {
      return handleError(error)
    }
  },
})
