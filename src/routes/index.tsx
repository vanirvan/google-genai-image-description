import { getImageDescription } from '#/services/functions/image-description'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [isLoading, setIsLoading] = useState(false)
  const [aiResponse, setAiResponse] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const file = formData.get('image') as File | null

    if (file && file.size > 0) {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const result = reader.result as string

        const response = await getImageDescription({
          data: {
            base64Image: result.split(',')[1],
            mimeType: file.type,
          },
        })

        setAiResponse(response)
        setIsLoading(false)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <main className="relative w-full h-screen flex flex-col justify-center items-center p-4 gap-8">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 p-6 bg-white dark:bg-zinc-800 rounded-xl shadow-lg border border-gray-200 dark:border-zinc-700 w-full max-w-md"
      >
        <h1 className="text-xl font-bold text-gray-800 dark:text-zinc-100">
          Make Image Description
        </h1>

        <input
          type="file"
          name="image"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) {
              const reader = new FileReader()
              reader.onloadend = () => {
                setImagePreview(reader.result as string)
              }
              reader.readAsDataURL(file)
            }
          }}
          className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-zinc-700 dark:file:text-zinc-300 dark:text-zinc-300 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-600 rounded-md p-2"
          required
        />

        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition-colors"
        >
          {isLoading ? 'Loading...' : 'Describe Image'}
        </button>
      </form>

      {(imagePreview || aiResponse) && (
        <div className="flex flex-col gap-4 p-6 bg-white dark:bg-zinc-800 rounded-xl shadow-lg border border-gray-200 dark:border-zinc-700 w-full max-w-md">
          {imagePreview && (
            <img src={imagePreview} alt="Preview" className="w-full max-w-md" />
          )}
          {aiResponse && <p>{aiResponse}</p>}
        </div>
      )}
    </main>
  )
}
