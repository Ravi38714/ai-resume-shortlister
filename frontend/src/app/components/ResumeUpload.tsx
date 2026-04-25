'use client'

import { useState, useRef } from 'react'

interface Props {
  files: File[]
  setFiles: (files: File[]) => void
}

export default function ResumeUpload({ files, setFiles }: Props) {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return
    
    console.log('Processing files:', fileList.length, 'files')
    
    const newFiles = Array.from(fileList).filter(file => {
      // Check file type
      const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      const isDOCX = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                    file.name.toLowerCase().endsWith('.docx')
      
      if (!isPDF && !isDOCX) {
        alert(`Invalid file type: ${file.name}. Please upload PDF or DOCX files only.`)
        return false
      }
      
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        alert(`File too large: ${file.name}. Please upload files smaller than 10MB.`)
        return false
      }
      
      return true
    })
    
    if (newFiles.length > 0) {
      console.log('Adding files:', newFiles.map(f => f.name))
      setFiles([...files, ...newFiles])
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Input change event triggered')
    handleFiles(e.target.files)
    // Reset the input value to allow selecting the same file again
    if (e.target) {
      e.target.value = ''
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDragIn = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setDragActive(true)
    }
  }

  const handleDragOut = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    console.log('Drop event triggered')
    handleFiles(e.dataTransfer.files)
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index)
    setFiles(newFiles)
  }

  const getFileIcon = (fileName: string) => {
    if (fileName.toLowerCase().endsWith('.pdf')) return '📄'
    if (fileName.toLowerCase().endsWith('.docx')) return '📝'
    return '📋'
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-6 lg:p-8 text-center transition-all duration-300 cursor-pointer ${
          dragActive 
            ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 scale-105 shadow-glow' 
            : 'border-gray-300 bg-gray-50/50 dark:border-gray-600 dark:bg-gray-800/50'
        }`}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleInputChange}
          className="hidden"
        />
        
        <div className="relative flex flex-col items-center">
          <div className={`w-12 h-12 lg:w-16 lg:h-16 mb-4 rounded-2xl flex items-center justify-center transition-all duration-300 ${
            dragActive 
              ? 'bg-blue-500 text-white scale-110' 
              : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-300'
          }`}>
            <svg className="w-6 h-6 lg:w-8 lg:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <h3 className="text-base lg:text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">
            {dragActive ? 'Drop files here' : 'Click to upload or drag and drop'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-300 mb-2">
            PDF, DOCX files (max 10MB each)
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-400">
            Supports multiple file selection
          </p>
        </div>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-4 animate-bounce-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                {files.length} file{files.length !== 1 ? 's' : ''} selected
              </span>
              <div className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium">
                Ready to analyze
              </div>
            </div>
            <button
              onClick={() => setFiles([])}
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition-colors self-start sm:self-auto"
            >
              Clear all
            </button>
          </div>
          
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {files.map((file, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-4 hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 min-w-0 flex-1">
                    <div className="w-10 h-10 bg-gray-900 dark:bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                      <span className="text-white dark:text-gray-900 text-sm">{getFileIcon(file.name)}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate" title={file.name}>
                        {file.name}
                      </p>
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>{formatFileSize(file.size)}</span>
                        <span className="hidden sm:inline">•</span>
                        <span className="capitalize">{file.name.split('.').pop()}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-sm font-medium flex-shrink-0 ml-2 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Tips */}
      {files.length === 0 && (
        <div className="bg-blue-50/80 dark:bg-blue-900/20 backdrop-blur-sm border border-blue-200/50 dark:border-blue-700/30 rounded-xl p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">💡</span>
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">Upload Tips</h4>
              <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                <li>• Upload multiple resumes for comparison</li>
                <li>• Ensure files are clear and readable</li>
                <li>• Supported formats: PDF, DOCX</li>
                <li>• Maximum file size: 10MB per file</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

