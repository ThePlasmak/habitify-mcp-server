import { createTool } from '../types.js'
import { habitifyClient } from '../client.js'
import { z } from 'zod'
import { handleError } from '../utils/handle-error.js'

export const addImageNoteTool = createTool({
  name: 'add-image-note',
  description: `Add an image note to a habit`,
  inputSchema: z.object({
    habit_id: z.string().describe('The ID of the habit'),
    image: z.string().describe('Base64-encoded image data or image URL'),
    created_at: z.string().describe('When the note was created'),
  }),
  handle: async ({ habit_id, image, created_at }) => {
    try {
      // Convert base64 or URL to Blob
      let imageBlob: Blob

      if (image.startsWith('data:')) {
        // Base64 data URL
        const base64Data = image.split(',')[1]
        const mimeType = image.match(/data:([^;]+);/)?.[1] || 'image/jpeg'
        const byteCharacters = atob(base64Data)
        const byteNumbers = new Array(byteCharacters.length)
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        imageBlob = new Blob([byteArray], { type: mimeType })
      } else if (image.startsWith('http')) {
        // URL - fetch the image
        const response = await fetch(image)
        imageBlob = await response.blob()
      } else {
        // Assume raw base64
        const byteCharacters = atob(image)
        const byteNumbers = new Array(byteCharacters.length)
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        imageBlob = new Blob([byteArray], { type: 'image/jpeg' })
      }

      await habitifyClient.addImageNote({ habit_id, image: imageBlob, created_at })
      return { content: [{ type: 'text', text: 'Image note added successfully' }] }
    } catch (error) {
      return handleError(error)
    }
  },
})
