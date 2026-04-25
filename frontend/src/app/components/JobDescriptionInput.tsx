'use client'

interface Props {
  value: string
  onChange: (val: string) => void
}

export default function JobDescriptionInput({ value, onChange }: Props) {
  const characterCount = value.length
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0
  const isGoodLength = characterCount >= 50 && characterCount <= 2000

  return (
    <div className="space-y-4">
      <div className="relative">
        <textarea
          rows={6}
          className="modern-input w-full resize-none text-sm leading-relaxed"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your job description here... Include requirements, skills, and responsibilities for accurate analysis."
        />
        <div className="absolute top-3 right-3">
          <div className="w-6 h-6 bg-gray-900 dark:bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-white dark:text-gray-900 text-xs">📋</span>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center space-x-1">
            <span>📝</span>
            <span>{wordCount} words</span>
          </div>
          <div className="flex items-center space-x-1">
            <span>📊</span>
            <span>{characterCount} characters</span>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
          {characterCount > 0 && (
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
              isGoodLength 
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
            }`}>
              {isGoodLength ? '✅ Good length' : '⚠️ Add more details'}
            </div>
          )}
          <div className={`text-xs font-medium ${
            characterCount > 2000 ? 'text-red-500 dark:text-red-400' : 'text-gray-400 dark:text-gray-500'
          }`}>
            {characterCount}/2000
          </div>
        </div>
      </div>

      {characterCount > 0 && characterCount < 50 && (
        <div className="bg-blue-50/80 dark:bg-blue-900/20 backdrop-blur-sm border border-blue-200/50 dark:border-blue-700/30 rounded-xl p-3">
          <div className="flex items-start space-x-2">
            <span className="text-blue-500 dark:text-blue-400 text-sm flex-shrink-0">💡</span>
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <strong>Tip:</strong> Add more details about the role, requirements, and responsibilities for better analysis results.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

