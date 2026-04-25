import pdf from 'pdf-parse'
import mammoth from 'mammoth'

// Define a more flexible interface for files
interface FileData {
  buffer: Buffer
  originalname?: string
  mimetype: string
}

export async function parseResume(file: FileData): Promise<string> {
  try {
    if (file.mimetype === 'application/pdf') {
      const data = await pdf(file.buffer, {
        // Optimize PDF parsing for speed - limit pages and reduce processing
        max: 5, // Limit to first 5 pages for speed
        version: 'v2.0.550'
      })
      return data.text.trim()
    } else if (
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const result = await mammoth.extractRawText({ 
        buffer: file.buffer
      })
      return result.value.trim()
    } else {
      console.warn(`Unsupported file type: ${file.mimetype}`)
      return ''
    }
  } catch (error) {
    console.error(`Error parsing resume ${file.originalname}:`, error)
    return ''
  }
}

export async function parseAllResumes(files: FileData[]): Promise<string[]> {
  // Process files in parallel for faster parsing with optimized concurrency
  const parsePromises = files.map(async (file, index) => {
    try {
      const text = await parseResume(file)
      if (!text || text.length < 30) { // Reduced minimum length for speed
        console.warn(`No text extracted from ${file.originalname || `file_${index}`}`)
        return ''
      }
      return text
    } catch (error) {
      console.error(`Failed to parse ${file.originalname || `file_${index}`}:`, error)
      return ''
    }
  })
  
  const parsed = await Promise.all(parsePromises)
  return parsed.filter(text => text.length > 0) // Filter out empty results
}
