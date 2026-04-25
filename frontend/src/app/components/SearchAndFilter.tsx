'use client'

import { useState } from 'react'

interface FilterOptions {
  searchTerm: string
  scoreRange: [number, number]
  fileType: 'all' | 'pdf' | 'docx'
  sortBy: 'score' | 'name' | 'size' | 'date'
  sortOrder: 'asc' | 'desc'
}

interface Props {
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
  totalResults: number
  filteredResults: number
}

export default function SearchAndFilter({ filters, onFiltersChange, totalResults, filteredResults }: Props) {

  const updateFilters = (updates: Partial<FilterOptions>) => {
    onFiltersChange({ ...filters, ...updates })
  }

  return (
    <div className="glass-card rounded-xl p-4 mb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-2 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm">🔍</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Search & Filter</h3>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredResults} of {totalResults} results
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-gray-400 text-sm">🔍</span>
        </div>
        <input
          type="text"
          placeholder="Search resumes by filename or content..."
          value={filters.searchTerm}
          onChange={(e) => updateFilters({ searchTerm: e.target.value })}
          className="modern-input w-full pl-10 pr-4"
        />
        {filters.searchTerm && (
          <button
            onClick={() => updateFilters({ searchTerm: '' })}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Score Range Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Score Range</label>
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex-1">
              <input
                type="range"
                min="0"
                max="100"
                value={filters.scoreRange[0]}
                onChange={(e) => updateFilters({ scoreRange: [parseInt(e.target.value), filters.scoreRange[1]] })}
                className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span>0%</span>
                <span>{filters.scoreRange[0]}%</span>
                <span>100%</span>
              </div>
            </div>
            <div className="flex-1">
              <input
                type="range"
                min="0"
                max="100"
                value={filters.scoreRange[1]}
                onChange={(e) => updateFilters({ scoreRange: [filters.scoreRange[0], parseInt(e.target.value)] })}
                className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span>0%</span>
                <span>{filters.scoreRange[1]}%</span>
                <span>100%</span>
              </div>
            </div>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Showing resumes with scores between {filters.scoreRange[0]}% and {filters.scoreRange[1]}%
          </div>
        </div>

        {/* File Type Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">File Type</label>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            {[
              { value: 'all', label: 'All Files', icon: '📄' },
              { value: 'pdf', label: 'PDF Only', icon: '📄' },
              { value: 'docx', label: 'DOCX Only', icon: '📝' }
            ].map((type) => (
              <button
                key={type.value}
                onClick={() => updateFilters({ fileType: type.value as any })}
                className={`flex items-center justify-center sm:justify-start space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filters.fileType === type.value
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700/30'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <span>{type.icon}</span>
                <span>{type.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sort Options */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sort By</label>
          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilters({ sortBy: e.target.value as any })}
              className="modern-input text-sm"
            >
              <option value="score">Score (Best First)</option>
              <option value="name">Name (A-Z)</option>
              <option value="size">File Size</option>
              <option value="date">Upload Date</option>
            </select>
            <button
              onClick={() => updateFilters({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' })}
              className="flex items-center justify-center sm:justify-start space-x-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
            >
              <span>{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>
              <span>{filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}</span>
            </button>
          </div>
        </div>

        {/* Quick Filter Presets */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Quick Filters</label>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Top Candidates (80%+)', range: [80, 100] },
              { label: 'Good Matches (60%+)', range: [60, 100] },
              { label: 'Needs Review (<60%)', range: [0, 60] },
              { label: 'All Results', range: [0, 100] }
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => updateFilters({ scoreRange: preset.range as [number, number] })}
                className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 