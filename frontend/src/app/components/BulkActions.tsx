'use client'

import { useState } from 'react'

interface AnalysisResult {
  id: string
  filename: string
  score: number
  goodPoints: string[]
  badPoints: string[]
  summary?: string
}

interface Props {
  results: AnalysisResult[]
  selectedIds: string[]
  onSelectionChange: (selectedIds: string[]) => void
  onBulkShortlist: (ids: string[]) => void
  onExportResults: (ids: string[]) => void
  onBulkDownload: (ids: string[]) => void
}

export default function BulkActions({ 
  results, 
  selectedIds, 
  onSelectionChange, 
  onBulkShortlist, 
  onExportResults, 
  onBulkDownload 
}: Props) {
  const [showActions, setShowActions] = useState(false)

  const toggleSelectAll = () => {
    if (selectedIds.length === results.length) {
      onSelectionChange([])
    } else {
      onSelectionChange(results.map(r => r.id))
    }
  }

  const handleBulkAction = (action: 'shortlist' | 'export' | 'download') => {
    if (selectedIds.length === 0) return

    switch (action) {
      case 'shortlist':
        onBulkShortlist(selectedIds)
        break
      case 'export':
        onExportResults(selectedIds)
        break
      case 'download':
        onBulkDownload(selectedIds)
        break
    }
  }

  if (results.length === 0) return null

  return (
    <div className="glass-card rounded-xl p-4 mb-4">
      {/* Selection Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-3 sm:space-y-0">
        <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedIds.length === results.length && results.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Select All ({results.length})
            </span>
          </label>
          {selectedIds.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {selectedIds.length} selected
              </span>
              <button
                onClick={() => onSelectionChange([])}
                className="text-xs text-red-600 hover:text-red-800 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition-colors"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowActions(!showActions)}
              className="flex items-center justify-center sm:justify-start space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors w-full sm:w-auto"
            >
              <span>⚡</span>
              <span>Bulk Actions ({selectedIds.length})</span>
              <span className={`transition-transform duration-200 ${showActions ? 'rotate-180' : ''}`}>▼</span>
            </button>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {showActions && selectedIds.length > 0 && (
        <div className="animate-bounce-in space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <button
              onClick={() => handleBulkAction('shortlist')}
              className="flex items-center justify-center space-x-2 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700/30 rounded-lg text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
            >
              <span>✅</span>
              <span className="text-sm font-medium">Shortlist Selected</span>
            </button>
            <button
              onClick={() => handleBulkAction('export')}
              className="flex items-center justify-center space-x-2 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700/30 rounded-lg text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
            >
              <span>📊</span>
              <span className="text-sm font-medium">Export Results</span>
            </button>
            <button
              onClick={() => handleBulkAction('download')}
              className="flex items-center justify-center space-x-2 p-3 bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700/30 rounded-lg text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors sm:col-span-2 lg:col-span-1"
            >
              <span>📥</span>
              <span className="text-sm font-medium">Download Files</span>
            </button>
          </div>

          <div className="bg-blue-50/80 dark:bg-blue-900/20 backdrop-blur-sm border border-blue-200/50 dark:border-blue-700/30 rounded-lg p-3">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs">💡</span>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">Bulk Operations</h4>
                <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
                  <li>• <strong>Shortlist:</strong> Mark selected candidates for further review</li>
                  <li>• <strong>Export:</strong> Generate CSV report with analysis results</li>
                  <li>• <strong>Download:</strong> Download all selected resume files as ZIP</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Selection Tips */}
      {selectedIds.length === 0 && (
        <div className="bg-gray-50/80 dark:bg-gray-700/50 backdrop-blur-sm border border-gray-200/50 dark:border-gray-600/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <span>💡</span>
            <span>Select resumes to perform bulk operations like shortlisting, exporting, or downloading</span>
          </div>
        </div>
      )}
    </div>
  )
} 