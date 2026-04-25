'use client'

import { useState } from 'react'

interface AnalysisResult {
  id: string
  filename: string
  score: number
  goodPoints: string[]
  badPoints: string[]
  summary?: string
  relevanceLevel?: string
  riskFactors?: string[]
  recommendedActions?: string[]
  originalFileIndex?: number
  file?: File // Add file reference for viewing
}

interface Props {
  results: AnalysisResult[]
  selectedIds?: string[]
  onSelectionChange?: (selectedIds: string[]) => void
  shortlistedIds?: string[]
  onShortlist?: (id: string) => void
  onViewResume?: (result: AnalysisResult) => void
  showShortlisted?: boolean
  role?: string
}

export default function ShortlistResults({ 
  results, 
  selectedIds = [], 
  onSelectionChange,
  shortlistedIds = [],
  onShortlist,
  onViewResume,
  showShortlisted = false,
  role
}: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [viewingResumeId, setViewingResumeId] = useState<string | null>(null)

  if (results.length === 0) {
    return <p>No results found.</p>
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200'
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    return 'text-red-600 bg-red-50 border-red-200'
  }

  const getScoreIcon = (score: number) => {
    if (score >= 80) return '🎯'
    if (score >= 60) return '✅'
    return '⚠️'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match'
    if (score >= 60) return 'Good Match'
    return 'Needs Review'
  }

  const getScoreGradient = (score: number) => {
    if (score >= 80) return 'from-green-500 to-emerald-500'
    if (score >= 60) return 'from-yellow-500 to-orange-500'
    return 'from-red-500 to-pink-500'
  }

  const getScoreBarColor = (score: number) => {
    if (score >= 80) return 'bg-green-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  // Sort results by score (highest first)
  const sortedResults = [...results].sort((a, b) => b.score - a.score)

  const toggleExpanded = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
        <h2 className="text-xl lg:text-2xl font-bold gradient-text flex items-center">
          <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mr-3 shadow-glow">
            <span className="text-white text-sm lg:text-lg">{showShortlisted ? '✅' : '📊'}</span>
          </div>
          <span className="truncate">{showShortlisted ? 'Shortlisted Candidates' : 'Analysis Results'}</span>
        </h2>
        <div className="flex items-center space-x-2">
          <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            {results.length} resume{results.length !== 1 ? 's' : ''} {showShortlisted ? 'shortlisted' : 'analyzed'}
          </div>
        </div>
      </div>
      
      {/* Compact Results List */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {sortedResults.map((result, index) => {
          const { id, filename, score, goodPoints, badPoints, summary, relevanceLevel, riskFactors, recommendedActions } = result
          return (
          <div key={id} className="glass-card rounded-xl hover-lift transition-all duration-200">
            {/* Compact Resume Item */}
            <div className="p-4">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 min-w-0 flex-1">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-glow">
                        <span className="text-white text-sm">📄</span>
                      </div>
                      {index === 0 && !showShortlisted && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">1</span>
                        </div>
                      )}
                      {shortlistedIds.includes(id) && !showShortlisted && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✅</span>
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm truncate" title={filename}>
                        {filename}
                      </h3>
                      {showShortlisted && role && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium truncate">
                          🎯 {role}
                        </p>
                      )}
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div 
                            className={`h-full ${getScoreBarColor(score)} transition-all duration-500 ease-out`}
                            style={{ width: `${score}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`px-3 py-1 rounded-lg border text-sm font-bold flex items-center space-x-2 ${getScoreColor(score)}`}>
                    <span>{getScoreIcon(score)}</span>
                    <span>{score.toFixed(0)}%</span>
                  </div>
                  <div className={`text-xs font-medium px-2 py-1 rounded-full bg-gradient-to-r ${getScoreGradient(score)} text-white`}>
                    {getScoreLabel(score)}
                  </div>
                  {onViewResume && (
                    <button
                      onClick={() => {
                        setViewingResumeId(id)
                        onViewResume(result)
                        setTimeout(() => setViewingResumeId(null), 1000)
                      }}
                      disabled={viewingResumeId === id}
                      className={`text-xs font-medium px-2 py-1 rounded-lg transition-colors ${
                        viewingResumeId === id
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-blue-600 hover:text-blue-800 hover:bg-blue-50'
                      }`}
                      title="View Resume"
                    >
                      {viewingResumeId === id ? '⏳' : '👁️'}
                    </button>
                  )}
                  {onShortlist && (
                    <button
                      onClick={() => onShortlist(id)}
                      className={`text-xs font-medium px-2 py-1 rounded-lg transition-colors ${
                        shortlistedIds.includes(id)
                          ? 'text-red-600 hover:text-red-800 hover:bg-red-50'
                          : 'text-green-600 hover:text-green-800 hover:bg-green-50'
                      }`}
                      title={shortlistedIds.includes(id) ? 'Remove from Shortlist' : 'Add to Shortlist'}
                    >
                      {shortlistedIds.includes(id) ? '❌' : '✅'}
                    </button>
                  )}
                  <button 
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-200 cursor-pointer ${
                      expandedId === id ? 'rotate-180' : ''
                    }`}
                    onClick={() => toggleExpanded(id)}
                  >
                    <span className="text-gray-400 text-sm">▼</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Details */}
            {expandedId === id && (
              <div className="border-t border-gray-100/50 p-4 space-y-4 animate-bounce-in">
                {/* Summary and Relevance */}
                <div className="space-y-4">
                  {summary && (
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50 rounded-xl p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-white text-xs">💬</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-semibold text-blue-800 mb-1">AI Summary</h4>
                          <p className="text-sm text-blue-700 leading-relaxed">{summary}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Relevance Level */}
                  {relevanceLevel && (
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200/50 rounded-xl p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-white text-xs">🎯</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-semibold text-purple-800 mb-1">Relevance Level</h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-purple-700 font-medium">{relevanceLevel}</span>
                            {relevanceLevel === 'Highly Relevant' && <span className="text-green-600">🌟</span>}
                            {relevanceLevel === 'Moderately Relevant' && <span className="text-yellow-600">✅</span>}
                            {relevanceLevel === 'Low Relevance' && <span className="text-orange-600">⚠️</span>}
                            {relevanceLevel === 'Not Relevant' && <span className="text-red-600">❌</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Points Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Good Points */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-green-700 flex items-center">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-2">
                        <span className="text-green-600 text-xs font-bold">✓</span>
                      </div>
                      Strengths ({goodPoints.length})
                    </h4>
                    <div className="space-y-2">
                      {goodPoints.slice(0, 4).map((point, idx) => (
                        <div key={idx} className="text-sm text-green-700 bg-green-50/80 backdrop-blur-sm rounded-lg p-3 border border-green-100/50 hover:bg-green-100/50 transition-colors">
                          {point}
                        </div>
                      ))}
                      {goodPoints.length > 4 && (
                        <div className="text-sm text-green-600 bg-green-50/80 backdrop-blur-sm rounded-lg p-3 border border-green-100/50 text-center font-medium">
                          +{goodPoints.length - 4} more strengths
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bad Points */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-red-700 flex items-center">
                      <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mr-2">
                        <span className="text-red-600 text-xs font-bold">!</span>
                      </div>
                      Areas for Improvement ({badPoints.length})
                    </h4>
                    <div className="space-y-2">
                      {badPoints.slice(0, 4).map((point, idx) => (
                        <div key={idx} className="text-sm text-red-700 bg-red-50/80 backdrop-blur-sm rounded-lg p-3 border border-red-100/50 hover:bg-red-100/50 transition-colors">
                          {point}
                        </div>
                      ))}
                      {badPoints.length > 4 && (
                        <div className="text-sm text-red-600 bg-red-50/80 backdrop-blur-sm rounded-lg p-3 border border-red-100/50 text-center font-medium">
                          +{badPoints.length - 4} more areas
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Risk Factors and Recommended Actions */}
                {(riskFactors && riskFactors.length > 0) || (recommendedActions && recommendedActions.length > 0) ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Risk Factors */}
                    {riskFactors && riskFactors.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-orange-700 flex items-center">
                          <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center mr-2">
                            <span className="text-orange-600 text-xs font-bold">⚠️</span>
                          </div>
                          Risk Factors ({riskFactors.length})
                        </h4>
                        <div className="space-y-2">
                          {riskFactors.slice(0, 3).map((factor, idx) => (
                            <div key={idx} className="text-sm text-orange-700 bg-orange-50/80 backdrop-blur-sm rounded-lg p-3 border border-orange-100/50 hover:bg-orange-100/50 transition-colors">
                              {factor}
                            </div>
                          ))}
                          {riskFactors.length > 3 && (
                            <div className="text-sm text-orange-600 bg-orange-50/80 backdrop-blur-sm rounded-lg p-3 border border-orange-100/50 text-center font-medium">
                              +{riskFactors.length - 3} more risk factors
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Recommended Actions */}
                    {recommendedActions && recommendedActions.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-indigo-700 flex items-center">
                          <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center mr-2">
                            <span className="text-indigo-600 text-xs font-bold">📋</span>
                          </div>
                          Recommended Actions ({recommendedActions.length})
                        </h4>
                        <div className="space-y-2">
                          {recommendedActions.slice(0, 3).map((action, idx) => (
                            <div key={idx} className="text-sm text-indigo-700 bg-indigo-50/80 backdrop-blur-sm rounded-lg p-3 border border-indigo-100/50 hover:bg-indigo-100/50 transition-colors">
                              {action}
                            </div>
                          ))}
                          {recommendedActions.length > 3 && (
                            <div className="text-sm text-indigo-600 bg-indigo-50/80 backdrop-blur-sm rounded-lg p-3 border border-indigo-100/50 text-center font-medium">
                              +{recommendedActions.length - 3} more actions
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-gray-100/50 space-y-3 sm:space-y-0">
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>📊</span>
                    <span>AI-powered analysis</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {onViewResume && (
                      <button 
                        onClick={() => {
                          setViewingResumeId(id)
                          onViewResume(result)
                          setTimeout(() => setViewingResumeId(null), 1000)
                        }}
                        disabled={viewingResumeId === id}
                        className={`text-xs font-medium px-2 py-1 rounded-lg transition-colors ${
                          viewingResumeId === id
                            ? 'text-gray-400 cursor-not-allowed'
                            : 'text-blue-600 hover:text-blue-800 hover:bg-blue-50'
                        }`}
                      >
                        {viewingResumeId === id ? '⏳ Opening...' : '👁️ View Resume'}
                      </button>
                    )}
                    {onShortlist && (
                      <button 
                        onClick={() => onShortlist(id)}
                        className={`text-xs font-medium px-2 py-1 rounded-lg transition-colors ${
                          shortlistedIds.includes(id)
                            ? 'text-red-600 hover:text-red-800 hover:bg-red-50'
                            : 'text-green-600 hover:text-green-800 hover:bg-green-50'
                        }`}
                      >
                        {shortlistedIds.includes(id) ? '❌ Remove from Shortlist' : '✅ Add to Shortlist'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )
        })}
      </div>

      {/* Quick Stats */}
      <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200/50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm space-y-2 sm:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-1">
              <span className="text-green-600">🎯</span>
              <span className="text-gray-600">Excellent: {sortedResults.filter(r => r.score >= 80).length}</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-yellow-600">✅</span>
              <span className="text-gray-600">Good: {sortedResults.filter(r => r.score >= 60 && r.score < 80).length}</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-red-600">⚠️</span>
              <span className="text-gray-600">Review: {sortedResults.filter(r => r.score < 60).length}</span>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Click any resume to view details
          </div>
        </div>
      </div>
    </div>
  )
}