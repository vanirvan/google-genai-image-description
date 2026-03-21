import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { ApiError, GoogleGenAI } from '@google/genai'

import { env } from 'cloudflare:workers'

const SYSTEM_PROMPT = `You are an efficient image recognition AI. Your task is to describe the image in a single, concise sentence (maximum 20 words). Focus strictly on the primary subject and the main action. Do not use filler phrases like 'This image shows' or 'I can see'.`

const inputValidation = z.object({
  base64Image: z.string(),
  mimeType: z.string(),
})

const modelPriority = [
  'gemini-3.1-flash-lite-preview',
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
]

export const getImageDescription = createServerFn({ method: 'POST' })
  .inputValidator(inputValidation)
  .handler(async ({ data }) => {
    const { base64Image, mimeType } = data

    const AISTUDIO_API_KEY = env.AISTUDIO_API_KEY
    console.log(AISTUDIO_API_KEY)

    const ai = new GoogleGenAI({
      apiKey: AISTUDIO_API_KEY,
    })

    for (const model of modelPriority) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            { text: SYSTEM_PROMPT },
            {
              inlineData: {
                mimeType,
                data: base64Image,
              },
            },
          ],
        })
        console.log(response)

        return response.text || ''
      } catch (error) {
        if (error instanceof ApiError) {
          if (error.status === 429) {
            console.warn(
              'You exceeded your current quota, please check your plan and billing details.',
            )
            continue
          } else {
            console.log('ApiError')
            console.error(error)
            return 'Something went wrong when generating description'
          }
        } else {
          console.log('General Error')
          console.error(error)
          return 'Something went wrong when generating description'
        }
      }
    }

    console.log('Seems like all model list are hitting limit')
    return 'Something went wrong when generating description'
  })
