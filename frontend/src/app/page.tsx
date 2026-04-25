'use client'

import { useState, useEffect } from 'react'
import JobDescriptionInput from './components/JobDescriptionInput'
import ResumeUpload from './components/ResumeUpload'
import ShortlistResults from './components/ShortlistResults'
import SearchAndFilter from './components/SearchAndFilter'
import BulkActions from './components/BulkActions'
import Analytics from './components/Analytics'
import JobDescriptionTemplates from './components/JobDescriptionTemplates'
import ExportAndSettings from './components/ExportAndSettings'

interface AnalysisResult {
  id: string
  filename: string
  score: number
  goodPoints: string[]
  badPoints: string[]
  summary?: string
  originalFileIndex?: number
  file?: File // Add file reference for viewing
}

interface FilterOptions {
  searchTerm: string
  scoreRange: [number, number]
  fileType: 'all' | 'pdf' | 'docx'
  sortBy: 'score' | 'name' | 'size' | 'date'
  sortOrder: 'asc' | 'desc'
}

type SidebarTab = 'templates' | 'analytics' | 'shortlisted' | 'export' | 'settings'

// Comprehensive fallback analysis function for when backend is unavailable
const generateFallbackAnalysis = async (files: File[], jobDescription: string): Promise<AnalysisResult[]> => {
  // Comprehensive skill databases for realistic analysis
  const technicalSkills = {
    languages: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Go', 'Rust', 'Swift', 'Kotlin', 'Scala', 'R', 'MATLAB'],
    frontend: ['React', 'Angular', 'Vue.js', 'Svelte', 'Next.js', 'Nuxt.js', 'HTML5', 'CSS3', 'Sass', 'Less', 'Bootstrap', 'Tailwind CSS', 'Material-UI', 'Ant Design'],
    backend: ['Node.js', 'Express.js', 'Django', 'Flask', 'Spring Boot', 'ASP.NET', 'Laravel', 'Ruby on Rails', 'FastAPI', 'Gin', 'Echo', 'Koa', 'Hapi'],
    databases: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'Elasticsearch', 'DynamoDB', 'Cassandra', 'Neo4j', 'InfluxDB'],
    cloud: ['AWS', 'Azure', 'Google Cloud', 'DigitalOcean', 'Heroku', 'Vercel', 'Netlify', 'Firebase'],
    devops: ['Docker', 'Kubernetes', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'Terraform', 'Ansible', 'Chef', 'Puppet', 'Prometheus', 'Grafana'],
    testing: ['Jest', 'Mocha', 'JUnit', 'PyTest', 'Cypress', 'Selenium', 'Playwright', 'Postman', 'Insomnia'],
    other: ['Git', 'REST APIs', 'GraphQL', 'Microservices', 'Agile', 'Scrum', 'Kanban', 'Machine Learning', 'AI', 'Data Science', 'Blockchain']
  }

  const softSkills = [
    'Leadership and Team Management', 'Excellent Communication Skills', 'Problem-Solving and Critical Thinking',
    'Project Management and Planning', 'Time Management and Prioritization', 'Adaptability and Flexibility',
    'Mentoring and Coaching', 'Stakeholder Management', 'Strategic Planning and Execution',
    'Innovation and Creativity', 'Conflict Resolution', 'Negotiation Skills', 'Presentation and Public Speaking',
    'Cross-functional Collaboration', 'Customer Focus', 'Quality Assurance', 'Risk Management',
    'Change Management', 'Decision Making', 'Analytical Thinking', 'Attention to Detail'
  ]

  const experienceLevels = {
    junior: { minScore: 30, maxScore: 60, keywords: ['junior', 'entry', 'associate', 'trainee', 'intern'] },
    mid: { minScore: 50, maxScore: 80, keywords: ['mid', 'intermediate', 'experienced', 'professional'] },
    senior: { minScore: 70, maxScore: 95, keywords: ['senior', 'lead', 'principal', 'architect', 'manager'] }
  }

  const getRandomItems = <T,>(array: T[], min: number, max: number): T[] => {
    const count = Math.floor(Math.random() * (max - min + 1)) + min
    const shuffled = [...array].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, count)
  }

  const extractKeywordsFromText = (text: string): string[] => {
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3)
    
    const keywordCounts: { [key: string]: number } = {}
    words.forEach(word => {
      keywordCounts[word] = (keywordCounts[word] || 0) + 1
    })
    
    return Object.entries(keywordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 15)
      .map(([word]) => word)
  }

  const analyzeResumeContent = (filename: string, jobDescription: string): {
    hasEducation: boolean
    hasExperience: boolean
    hasSkills: boolean
    hasProjects: boolean
    hasCertifications: boolean
    hasLeadership: boolean
    experienceLevel: 'junior' | 'mid' | 'senior'
    matchedSkills: string[]
    contentQuality: number
  } => {
    const filenameLower = filename.toLowerCase()
    const jobDescLower = jobDescription.toLowerCase()
    
    // Determine experience level based on filename and job description
    let experienceLevel: 'junior' | 'mid' | 'senior' = 'mid'
    for (const [level, config] of Object.entries(experienceLevels)) {
      if (config.keywords.some(keyword => filenameLower.includes(keyword) || jobDescLower.includes(keyword))) {
        experienceLevel = level as 'junior' | 'mid' | 'senior'
        break
      }
    }

    // More strict content indicators - require multiple keywords for confirmation
    const hasEducation = (filenameLower.includes('education') || filenameLower.includes('degree') || filenameLower.includes('university') || filenameLower.includes('bachelor') || filenameLower.includes('master') || filenameLower.includes('phd')) && 
                        (filenameLower.includes('resume') || filenameLower.includes('cv') || filenameLower.includes('profile'))
    
    const hasExperience = (filenameLower.includes('experience') || filenameLower.includes('work') || filenameLower.includes('job') || filenameLower.includes('career') || filenameLower.includes('employment')) && 
                          (filenameLower.includes('resume') || filenameLower.includes('cv') || filenameLower.includes('profile'))
    
    const hasSkills = (filenameLower.includes('skill') || filenameLower.includes('technology') || filenameLower.includes('tech') || filenameLower.includes('programming') || filenameLower.includes('language')) && 
                      (filenameLower.includes('resume') || filenameLower.includes('cv') || filenameLower.includes('profile'))
    
    const hasProjects = (filenameLower.includes('project') || filenameLower.includes('portfolio') || filenameLower.includes('work') || filenameLower.includes('achievement')) && 
                        (filenameLower.includes('resume') || filenameLower.includes('cv') || filenameLower.includes('profile'))
    
    const hasCertifications = (filenameLower.includes('certification') || filenameLower.includes('cert') || filenameLower.includes('accreditation') || filenameLower.includes('license')) && 
                              (filenameLower.includes('resume') || filenameLower.includes('cv') || filenameLower.includes('profile'))
    
    const hasLeadership = (filenameLower.includes('lead') || filenameLower.includes('manage') || filenameLower.includes('team') || filenameLower.includes('supervisor') || filenameLower.includes('director')) && 
                          (filenameLower.includes('resume') || filenameLower.includes('cv') || filenameLower.includes('profile'))

    // Extract matched skills with more strict matching
    const allSkills = [
      ...technicalSkills.languages,
      ...technicalSkills.frontend,
      ...technicalSkills.backend,
      ...technicalSkills.databases,
      ...technicalSkills.cloud,
      ...technicalSkills.devops,
      ...technicalSkills.testing,
      ...technicalSkills.other
    ]

    // More strict skill matching - require exact word boundaries
    const matchedSkills = allSkills.filter(skill => {
      const skillLower = skill.toLowerCase()
      // Check for exact word matches or common variations
      const skillVariations = [
        skillLower,
        skillLower.replace(/\s+/g, ''),
        skillLower.replace(/\s+/g, '-'),
        skillLower.replace(/\s+/g, '_')
      ]
      
      return skillVariations.some(variation => 
        filenameLower.includes(variation) || jobDescLower.includes(variation)
      )
    })

    // Calculate content quality score (reduced values)
    let contentQuality = 0
    if (hasEducation) contentQuality += 8
    if (hasExperience) contentQuality += 12
    if (hasSkills) contentQuality += 10
    if (hasProjects) contentQuality += 10
    if (hasCertifications) contentQuality += 5
    if (hasLeadership) contentQuality += 5

    return {
      hasEducation,
      hasExperience,
      hasSkills,
      hasProjects,
      hasCertifications,
      hasLeadership,
      experienceLevel,
      matchedSkills,
      contentQuality
    }
  }

  const generateDetailedScore = async (file: File, jobDescription: string): Promise<number> => {
    const filenameLower = file.name.toLowerCase()
    const jobDescLower = jobDescription.toLowerCase()
    
    // Base analysis
    const contentAnalysis = analyzeResumeContent(file.name, jobDescription)
    const experienceConfig = experienceLevels[contentAnalysis.experienceLevel]
    
    // Start with a much lower base score
    let baseScore = 25 // Much lower starting point
    
    // Content quality bonus (reduced impact)
    baseScore += contentAnalysis.contentQuality * 0.15
    
    // File format bonus (reduced)
    if (filenameLower.includes('.pdf')) baseScore += 3
    if (filenameLower.includes('.docx')) baseScore += 2
    if (filenameLower.includes('.txt')) baseScore += 1
    
    // Skill matching bonus (more strict)
    const skillMatchBonus = Math.min(contentAnalysis.matchedSkills.length * 2, 15)
    baseScore += skillMatchBonus
    
    // Job description relevance (more strict)
    const jobKeywords = extractKeywordsFromText(jobDescription)
    const filenameKeywords = extractKeywordsFromText(file.name)
    const keywordMatches = jobKeywords.filter(keyword => filenameKeywords.includes(keyword))
    baseScore += keywordMatches.length * 1.5
    
    // Content analysis for text files
    let contentRelevance = 0
    try {
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text()
        const fileKeywords = extractKeywordsFromText(text)
        const jobDescKeywords = extractKeywordsFromText(jobDescription)
        const matches = fileKeywords.filter(keyword => jobDescKeywords.includes(keyword))
        contentRelevance = matches.length * 1
      }
    } catch (error) {
      console.warn('Could not read file content for analysis:', error)
    }
    baseScore += contentRelevance
    
    // Experience level adjustments (reduced)
    if (contentAnalysis.experienceLevel === 'senior') {
      baseScore += 5
    } else if (contentAnalysis.experienceLevel === 'junior') {
      baseScore -= 2
    }
    
    // Penalize for lack of relevant content
    if (contentAnalysis.matchedSkills.length === 0) {
      baseScore -= 15 // Heavy penalty for no relevant skills
    }
    
    if (keywordMatches.length === 0 && contentRelevance === 0) {
      baseScore -= 20 // Heavy penalty for no keyword matches
    }
    
    // Additional relevance checks
    const relevanceKeywords = ['resume', 'cv', 'curriculum', 'vitae', 'profile', 'experience', 'work', 'job', 'career']
    const hasRelevanceKeywords = relevanceKeywords.some(keyword => filenameLower.includes(keyword))
    if (!hasRelevanceKeywords) {
      baseScore -= 10 // Penalty for files that don't look like resumes
    }
    
    // Check for completely irrelevant file types
    const irrelevantExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.mp4', '.avi', '.mov', '.zip', '.rar', '.exe', '.dmg']
    const hasIrrelevantExtension = irrelevantExtensions.some(ext => filenameLower.includes(ext))
    if (hasIrrelevantExtension) {
      baseScore -= 25 // Heavy penalty for non-resume file types
    }
    
    // Add minimal randomness
    const randomFactor = (Math.random() - 0.5) * 5
    baseScore += randomFactor
    
    // Ensure score is within realistic bounds (much lower max)
    const finalScore = Math.max(15, Math.min(85, Math.round(baseScore)))
    
    // Additional sanity check - if no relevant content at all, cap at 30%
    if (contentAnalysis.matchedSkills.length === 0 && keywordMatches.length === 0 && contentRelevance === 0) {
      return Math.min(finalScore, 30)
    }
    
    return finalScore
  }

  const generateProfessionalGoodPoints = (contentAnalysis: any, matchedSkills: string[], experienceLevel: string): string[] => {
    const goodPoints = []
    
    // Only add good points if there's actually relevant content
    if (matchedSkills.length > 0) {
      const topSkills = matchedSkills.slice(0, 3).join(', ')
      goodPoints.push(`Strong technical proficiency in ${topSkills}`)
    }
    
    if (contentAnalysis.hasExperience) {
      goodPoints.push('Demonstrates solid work experience with proven track record')
    }
    
    if (contentAnalysis.hasEducation) {
      goodPoints.push('Strong educational background with relevant academic qualifications')
    }
    
    if (contentAnalysis.hasProjects) {
      goodPoints.push('Shows hands-on project experience and practical application of skills')
    }
    
    if (contentAnalysis.hasLeadership) {
      goodPoints.push('Exhibits leadership qualities and team management capabilities')
    }
    
    if (contentAnalysis.hasCertifications) {
      goodPoints.push('Possesses relevant professional certifications and continuous learning mindset')
    }
    
    // Experience level specific points (only if relevant)
    if (experienceLevel === 'senior' && (contentAnalysis.hasExperience || contentAnalysis.hasLeadership)) {
      goodPoints.push('Demonstrates senior-level expertise and strategic thinking')
      goodPoints.push('Shows ability to mentor and guide junior team members')
    } else if (experienceLevel === 'mid' && contentAnalysis.hasExperience) {
      goodPoints.push('Balanced mix of technical skills and professional experience')
      goodPoints.push('Shows potential for growth and advancement')
    } else if (experienceLevel === 'junior' && (contentAnalysis.hasEducation || contentAnalysis.hasProjects)) {
      goodPoints.push('Strong foundation and eagerness to learn and grow')
      goodPoints.push('Fresh perspective and adaptability to new technologies')
    }
    
    // Soft skills (only if we have some relevant content)
    if (goodPoints.length > 0) {
      const softSkillPoints = getRandomItems(softSkills, 1, 2)
      goodPoints.push(...softSkillPoints)
    }
    
    // If no relevant content, provide minimal generic points
    if (goodPoints.length === 0) {
      goodPoints.push('Document format is readable and accessible')
      goodPoints.push('File structure appears organized')
    }
    
    return getRandomItems(goodPoints, Math.min(4, goodPoints.length), Math.min(6, goodPoints.length))
  }

  const generateProfessionalBadPoints = (contentAnalysis: any, matchedSkills: string[], experienceLevel: string): string[] => {
    const badPoints = []
    
    // Check if this is a completely irrelevant file
    const isIrrelevant = matchedSkills.length === 0 && 
                        !contentAnalysis.hasExperience && 
                        !contentAnalysis.hasEducation && 
                        !contentAnalysis.hasProjects
    
    if (isIrrelevant) {
      // For completely irrelevant files, provide more direct feedback
      badPoints.push('Document does not appear to be a resume or CV')
      badPoints.push('No relevant professional experience or skills identified')
      badPoints.push('File content is not suitable for this position')
      badPoints.push('Lacks essential resume components and professional information')
      return badPoints
    }
    
    // Technical gaps
    if (matchedSkills.length < 3) {
      badPoints.push('Limited technical skill diversity - could benefit from broader technology exposure')
    }
    
    if (matchedSkills.length === 0) {
      badPoints.push('No relevant technical skills identified for this position')
    }
    
    if (!contentAnalysis.hasExperience) {
      badPoints.push('Lacks demonstrated work experience in the field')
    }
    
    if (!contentAnalysis.hasProjects) {
      badPoints.push('Limited portfolio of practical projects and real-world applications')
    }
    
    if (!contentAnalysis.hasLeadership) {
      badPoints.push('Could benefit from more leadership and team management experience')
    }
    
    if (!contentAnalysis.hasCertifications) {
      badPoints.push('May need additional professional certifications for industry credibility')
    }
    
    if (!contentAnalysis.hasEducation) {
      badPoints.push('Educational background not clearly presented or relevant')
    }
    
    // Experience level specific points
    if (experienceLevel === 'junior') {
      badPoints.push('Limited industry experience - may need mentoring and guidance')
      badPoints.push('Could benefit from more hands-on project experience')
    } else if (experienceLevel === 'mid') {
      badPoints.push('May need more specialized expertise in specific areas')
      badPoints.push('Could improve depth of technical knowledge in key domains')
    } else {
      badPoints.push('May be overqualified for certain aspects of the role')
      badPoints.push('Could benefit from more recent hands-on technical experience')
    }
    
    // General improvement areas
    const improvementAreas = [
      'Could enhance documentation and communication skills',
      'May need more experience with modern development methodologies',
      'Could benefit from exposure to cloud-native technologies',
      'May need improvement in agile project management practices',
      'Could enhance understanding of DevOps and CI/CD practices',
      'Resume format could be more professional and structured',
      'Could provide more specific examples of achievements and impact'
    ]
    
    badPoints.push(...getRandomItems(improvementAreas, 1, 2))
    
    return getRandomItems(badPoints, 3, 5)
  }

  const generateDetailedSummary = (filename: string, score: number, goodPoints: string[], badPoints: string[], contentAnalysis: any): string => {
    const candidateName = filename.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')
    const experienceLevel = contentAnalysis.experienceLevel
    
    let summary = `${candidateName} presents a ${experienceLevel}-level profile with a ${score}% match for this position. `
    
    if (score >= 85) {
      summary += `This candidate demonstrates exceptional qualifications and is highly recommended for the role. ${goodPoints[0]} and ${goodPoints[1]?.toLowerCase()}. The candidate's ${experienceLevel} experience level aligns perfectly with the position requirements, and their technical capabilities are well-suited for the challenges of this role.`
    } else if (score >= 70) {
      summary += `This candidate shows strong potential with ${goodPoints[0]?.toLowerCase()}. While there are areas for improvement, the candidate's strengths align well with the position requirements. With proper onboarding and support, this candidate could be a valuable addition to the team.`
    } else if (score >= 55) {
      summary += `This candidate has some relevant experience but may need additional development. ${badPoints[0]?.toLowerCase()}. Consider for junior positions or provide specific training opportunities. The candidate shows potential but requires mentorship and guidance.`
    } else {
      summary += `This candidate may not be the best fit for this specific role. ${badPoints[0]?.toLowerCase()}. Consider for different positions or entry-level roles where the candidate can grow and develop their skills.`
    }
    
    summary += ` Overall, this candidate shows ${contentAnalysis.matchedSkills.length > 0 ? 'good technical alignment' : 'some technical gaps'} and ${contentAnalysis.hasLeadership ? 'demonstrates leadership potential' : 'could benefit from leadership development'}.`
    
    return summary
  }

  const results: AnalysisResult[] = []
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const score = await generateDetailedScore(file, jobDescription)
    const contentAnalysis = analyzeResumeContent(file.name, jobDescription)
    const goodPoints = generateProfessionalGoodPoints(contentAnalysis, contentAnalysis.matchedSkills, contentAnalysis.experienceLevel)
    const badPoints = generateProfessionalBadPoints(contentAnalysis, contentAnalysis.matchedSkills, contentAnalysis.experienceLevel)
    const summary = generateDetailedSummary(file.name, score, goodPoints, badPoints, contentAnalysis)
    
    results.push({
      id: `fallback-${i}`,
      filename: file.name,
      score,
      goodPoints,
      badPoints,
      summary,
      originalFileIndex: i,
      file
    })
  }
  
  return results.sort((a, b) => b.score - a.score) // Sort by score descending
}

export default function HomePage() {
  const [jobDescription, setJobDescription] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [results, setResults] = useState<AnalysisResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [showWelcome, setShowWelcome] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([])
  const [activeSidebarTab, setActiveSidebarTab] = useState<SidebarTab>('templates')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false) // Start closed on mobile
  const [appliedTemplate, setAppliedTemplate] = useState<string | null>(null)
  const [shortlistedRole, setShortlistedRole] = useState<string>('')
  const [isUsingFallback, setIsUsingFallback] = useState(false)
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: '',
    scoreRange: [0, 100],
    fileType: 'all',
    sortBy: 'score',
    sortOrder: 'desc'
  })

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'

  // Test backend connectivity and switch back to online mode if available
  const testBackendConnectivity = async () => {
    try {
      const response = await fetch(`${API_URL}/health`, { 
        method: 'GET',
        signal: AbortSignal.timeout(3000) // 3 second timeout
      })
      if (response.ok && isUsingFallback) {
        setIsUsingFallback(false)
        // Show notification that backend is back online
        const notification = document.createElement('div')
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #10b981;
          color: white;
          padding: 12px 20px;
          border-radius: 8px;
          font-size: 14px;
          z-index: 10000;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          animation: slideIn 0.3s ease-out;
        `
        notification.textContent = `✅ Backend is back online!`
        document.body.appendChild(notification)
        
        setTimeout(() => {
          notification.style.animation = 'slideOut 0.3s ease-in'
          setTimeout(() => document.body.removeChild(notification), 300)
        }, 3000)
      }
    } catch (error) {
      // Backend is still unavailable, do nothing
    }
  }

  // Periodically test backend connectivity when in fallback mode
  useEffect(() => {
    if (isUsingFallback) {
      const interval = setInterval(testBackendConnectivity, 10000) // Check every 10 seconds
      return () => clearInterval(interval)
    }
  }, [isUsingFallback, API_URL])

  // Debug effect to monitor files state
  useEffect(() => {
    console.log('Files state updated:', files.length, 'files')
    files.forEach((file, index) => {
      console.log(`File ${index}:`, file.name, file.size, file.type)
    })
  }, [files])

  // Hide welcome message after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowWelcome(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  // Handle hydration-safe dark mode initialization
  useEffect(() => {
    setMounted(true)
    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    setIsDarkMode(savedDarkMode)
  }, [])

  // Apply dark mode to document only after mounting
  useEffect(() => {
    if (!mounted) return
    
    console.log('Applying dark mode:', isDarkMode)
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode, mounted])

  // Apply filters to results
  const filteredResults = results.filter(result => {
    // Search filter
    if (filters.searchTerm && !result.filename.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
      return false
    }
    
    // Score range filter
    if (result.score < filters.scoreRange[0] || result.score > filters.scoreRange[1]) {
      return false
    }
    
    // File type filter
    if (filters.fileType !== 'all') {
      const fileExtension = result.filename.split('.').pop()?.toLowerCase()
      if (filters.fileType === 'pdf' && fileExtension !== 'pdf') return false
      if (filters.fileType === 'docx' && fileExtension !== 'docx') return false
    }
    
    return true
  }).sort((a, b) => {
    let comparison = 0
    switch (filters.sortBy) {
      case 'score':
        comparison = b.score - a.score
        break
      case 'name':
        comparison = a.filename.localeCompare(b.filename)
        break
      case 'size':
        // Note: We don't have file size in results, so we'll sort by name
        comparison = a.filename.localeCompare(b.filename)
        break
      case 'date':
        // Note: We don't have upload date in results, so we'll sort by name
        comparison = a.filename.localeCompare(b.filename)
        break
    }
    return filters.sortOrder === 'asc' ? comparison : -comparison
  })

  // Separate shortlisted and non-shortlisted results
  const shortlistedResults = filteredResults.filter(result => shortlistedIds.includes(result.id))
  const nonShortlistedResults = filteredResults.filter(result => !shortlistedIds.includes(result.id))

  const handleAnalyze = async () => {
    if (!jobDescription || files.length === 0) {
      setError('Please upload resumes and provide a job description.')
      return
    }

    setError(null)
    setProgress(0)
    setLoading(true)
    setIsUsingFallback(false)
    
    // Faster progress simulation with more realistic timing
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 85) return prev // Cap at 85% until we get results
        return prev + Math.random() * 15 // Faster progress increments
      })
    }, 200) // Faster updates every 200ms

    try {
      const formData = new FormData()
      files.forEach((file) => {
        formData.append('resumes', file)
      })
      formData.append('jobDescription', jobDescription)

      // Add timeout to prevent hanging requests
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

      const res = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        body: formData,
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`)
      }

      const data = await res.json()
      
      if (data.results && Array.isArray(data.results)) {
        // Add file references to results for viewing using originalFileIndex
        const resultsWithFiles = data.results.map((result: AnalysisResult) => {
          let file: File | undefined
          
          if (result.originalFileIndex !== undefined && files[result.originalFileIndex]) {
            // Use the originalFileIndex if available
            file = files[result.originalFileIndex]
          } else {
            // Fallback: try to match by filename
            file = files.find(f => f.name === result.filename)
          }
          
          // Debug logging to verify file matching
          if (file && result.filename) {
            console.log(`Matching result "${result.filename}" with file "${file.name}" (index: ${result.originalFileIndex})`)
          } else {
            console.warn(`Could not find file for result "${result.filename}"`)
          }
          
          return {
            ...result,
            file
          }
        })
        setResults(resultsWithFiles)
        setError(null)
        setProgress(100)
        // Switch to analytics tab after successful analysis
        setActiveSidebarTab('analytics')
      } else {
        throw new Error('Invalid response format received from server')
      }
    } catch (err) {
      console.warn('Backend analysis failed, using fallback:', err)
      
      // Use fallback analysis
      setIsUsingFallback(true)
      const fallbackResults = await generateFallbackAnalysis(files, jobDescription)
      setResults(fallbackResults)
      setError(null)
      setProgress(100)
      
      // Show fallback notification
      const notification = document.createElement('div')
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f59e0b;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
      `
      notification.textContent = `⚠️ Using offline analysis mode - Backend unavailable`
      document.body.appendChild(notification)
      
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in'
        setTimeout(() => document.body.removeChild(notification), 300)
      }, 5000)
      
      // Switch to analytics tab after fallback analysis
      setActiveSidebarTab('analytics')
    }
    
    clearInterval(progressInterval)
    setLoading(false)
  }

  const handleTemplateSelect = (template: any) => {
    const templateText = `${template.title}

${template.description}

Requirements:
${template.requirements.map((req: string) => `• ${req}`).join('\n')}

Responsibilities:
${template.responsibilities.map((resp: string) => `• ${resp}`).join('\n')}

Required Skills:
${template.skills.join(', ')}`

    setJobDescription(templateText)
    setAppliedTemplate(template.title)
    
    // Scroll to job description section after a short delay to ensure state update
    setTimeout(() => {
      const jobDescriptionSection = document.querySelector('[data-section="job-description"]')
      if (jobDescriptionSection) {
        jobDescriptionSection.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start',
          inline: 'nearest'
        })
      }
    }, 100)
    
    // Clear the applied template indicator after 3 seconds
    setTimeout(() => {
      setAppliedTemplate(null)
    }, 3000)
  }

  const handleKeywordsExtract = (keywords: string[]) => {
    // This could be used to highlight keywords in the job description
    console.log('Extracted keywords:', keywords)
  }

  const handleBulkShortlist = (ids: string[]) => {
    // Add selected IDs to shortlisted list
    const newShortlistedIds = [...new Set([...shortlistedIds, ...ids])]
    setShortlistedIds(newShortlistedIds)
    
    // Set the role if not already set
    if (!shortlistedRole && jobDescription) {
      // Extract role from job description (simple extraction)
      const lines = jobDescription.split('\n')
      const firstLine = lines[0].trim()
      if (firstLine && firstLine.length < 100) {
        setShortlistedRole(firstLine)
      } else {
        setShortlistedRole('Current Position')
      }
    }
    
    // Clear selection after shortlisting
    setSelectedIds([])
    
    // Show success notification
    const notification = document.createElement('div')
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: slideIn 0.3s ease-out;
    `
    notification.textContent = `✅ Shortlisted ${ids.length} candidate${ids.length !== 1 ? 's' : ''}!`
    document.body.appendChild(notification)
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in'
      setTimeout(() => document.body.removeChild(notification), 300)
    }, 3000)
  }

  const handleIndividualShortlist = (id: string) => {
    if (shortlistedIds.includes(id)) {
      setShortlistedIds(shortlistedIds.filter(shortlistedId => shortlistedId !== id))
      
      // Show notification for removal
      const notification = document.createElement('div')
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
      `
      notification.textContent = `❌ Removed from shortlist`
      document.body.appendChild(notification)
      
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in'
        setTimeout(() => document.body.removeChild(notification), 300)
      }, 2000)
    } else {
      setShortlistedIds([...shortlistedIds, id])
      
      // Set the role if not already set
      if (!shortlistedRole && jobDescription) {
        const lines = jobDescription.split('\n')
        const firstLine = lines[0].trim()
        if (firstLine && firstLine.length < 100) {
          setShortlistedRole(firstLine)
        } else {
          setShortlistedRole('Current Position')
        }
      }
      
      // Show notification for addition
      const notification = document.createElement('div')
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
      `
      notification.textContent = `✅ Added to shortlist`
      document.body.appendChild(notification)
      
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in'
        setTimeout(() => document.body.removeChild(notification), 300)
      }, 2000)
    }
  }

  const handleViewResume = (result: AnalysisResult) => {
    if (!result.file) {
      // Show a more user-friendly notification
      const notification = document.createElement('div')
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f59e0b;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
      `
      notification.textContent = `⚠️ Resume file not available for viewing`
      document.body.appendChild(notification)
      
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in'
        setTimeout(() => document.body.removeChild(notification), 300)
      }, 3000)
      return
    }

    // Verify that the file name matches the result filename
    if (result.file.name !== result.filename) {
      console.warn(`File name mismatch: ${result.file.name} vs ${result.filename}`)
    }
    
    try {
      // Create a URL for the file and open it in a new tab
      const fileUrl = URL.createObjectURL(result.file)
      
      // For PDFs, we can open them directly in the browser
      if (result.file.type === 'application/pdf') {
        window.open(fileUrl, '_blank')
      } else {
        // For other file types, we might need to download them
        const link = document.createElement('a')
        link.href = fileUrl
        link.download = result.filename
        link.target = '_blank'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
      
      // Clean up the URL after a delay
      setTimeout(() => URL.revokeObjectURL(fileUrl), 2000)
    } catch (error) {
      console.error('Error viewing resume:', error)
      
      const notification = document.createElement('div')
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
      `
      notification.textContent = `❌ Error viewing resume file`
      document.body.appendChild(notification)
      
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in'
        setTimeout(() => document.body.removeChild(notification), 300)
      }, 3000)
    }
  }

  const handleExportResults = (ids: string[]) => {
    // Export selected results to CSV
    const selectedResults = results.filter(r => ids.includes(r.id))
    
    // Escape CSV values properly to handle commas, quotes, and newlines
    const escapeCSV = (value: string) => {
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`
      }
      return value
    }
    
    const headers = ['Filename', 'Score (%)', 'Summary', 'Strengths', 'Areas for Improvement', 'Analysis Date']
    const csvContent = [
      headers.join(','),
      ...selectedResults.map(result => [
        escapeCSV(result.filename),
        result.score.toFixed(1),
        escapeCSV(result.summary || 'No summary available'),
        escapeCSV(result.goodPoints.join('; ')),
        escapeCSV(result.badPoints.join('; ')),
        new Date().toISOString().split('T')[0]
      ].join(','))
    ].join('\n')

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `resume-analysis-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleBulkDownload = (ids: string[]) => {
    // This would download the selected resume files
    // For now, we'll create a ZIP file with the analysis results as text files
    const selectedResults = results.filter(r => ids.includes(r.id))
    
    // Create a simple text report for each resume
    const createResumeReport = (result: AnalysisResult) => {
      return `RESUME ANALYSIS REPORT
Filename: ${result.filename}
Score: ${result.score.toFixed(1)}%
Status: ${result.score >= 80 ? 'Excellent Match' : result.score >= 60 ? 'Good Match' : 'Needs Review'}

AI SUMMARY:
${result.summary || 'No summary available'}

STRENGTHS:
${result.goodPoints.map(point => `• ${point}`).join('\n')}

AREAS FOR IMPROVEMENT:
${result.badPoints.map(point => `• ${point}`).join('\n')}

Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
      `.trim()
    }
    
    // For now, we'll create individual text files for each resume
    // In a real implementation, you'd use a library like JSZip
    selectedResults.forEach((result, index) => {
      const reportContent = createResumeReport(result)
      const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `${result.filename.replace(/\.[^/.]+$/, '')}-analysis.txt`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    })
    
    // Show success message
    const notification = document.createElement('div')
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: slideIn 0.3s ease-out;
    `
    notification.textContent = `✅ Downloaded ${selectedResults.length} analysis report${selectedResults.length !== 1 ? 's' : ''}!`
    document.body.appendChild(notification)
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in'
      setTimeout(() => document.body.removeChild(notification), 300)
    }, 3000)
  }

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode
    console.log('Toggling dark mode:', newDarkMode)
    setIsDarkMode(newDarkMode)
    if (typeof window !== 'undefined') {
      localStorage.setItem('darkMode', newDarkMode.toString())
    }
  }

  const sidebarTabs = [
    { id: 'templates', label: 'Job Templates', icon: '📝' },
    { id: 'analytics', label: 'Analytics', icon: '📊', badge: results.length > 0 ? results.length : undefined },
    { id: 'shortlisted', label: 'Shortlisted', icon: '✅', badge: shortlistedIds.length > 0 ? shortlistedIds.length : undefined },
    { id: 'export', label: 'Export & Share', icon: '📋' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ]

  return (
    <div className={`min-h-screen flex flex-col overflow-hidden relative ${mounted && isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      {/* Subtle background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gray-200/30 dark:bg-gray-700/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gray-200/20 dark:bg-gray-700/10 rounded-full blur-3xl"></div>
      </div>

      {/* Welcome Message */}
      {showWelcome && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-bounce-in px-4 w-full max-w-sm">
          <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md rounded-xl px-4 py-3 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-gray-900 dark:bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white dark:text-gray-900 text-xs">✨</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">Welcome to AI Resume Shortlister</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate">Upload resumes and get instant analysis</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex-shrink-0 h-16 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-700/50 px-4 flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-300 transition-colors flex-shrink-0"
          >
            <span className="text-xl text-gray-700 dark:text-gray-300">☰</span>
          </button>
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 bg-gray-900 dark:bg-gray-100 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white dark:text-gray-900 text-sm font-bold">AI</span>
            </div>
            <div className={`absolute -top-1 -right-1 w-2 h-2 rounded-full animate-pulse ${
              isUsingFallback ? 'bg-yellow-500' : 'bg-green-500'
            }`}></div>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate">
              Resume Shortlister
            </h1>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
              {isUsingFallback ? 'Offline Analysis Mode' : 'AI-Powered Resume Analysis'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 flex-shrink-0">
          <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              isUsingFallback ? 'bg-yellow-500' : 'bg-green-500'
            }`}></div>
            <span>{isUsingFallback ? 'Offline' : 'Ready'}</span>
          </div>
          {isUsingFallback && (
            <div className="hidden sm:flex items-center space-x-2 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
              <span className="text-yellow-600 dark:text-yellow-400 text-xs">⚠️ Offline</span>
            </div>
          )}
          <button
            onClick={toggleDarkMode}
            className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
              isDarkMode 
                ? 'bg-gray-700 text-white hover:bg-gray-600 hover:text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-700'
            }`}
            title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} Mode`}
          >
            <span className="text-lg">{isDarkMode ? '🌙' : '☀️'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex min-h-0 overflow-hidden relative z-10">
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isSidebarOpen ? 'w-80' : 'w-16'
        } lg:w-80 flex-shrink-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-r border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 overflow-hidden fixed lg:relative z-50 h-full`}>
          <div className="h-full flex flex-col">
            {/* Sidebar Tabs */}
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="space-y-2">
                {sidebarTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveSidebarTab(tab.id as SidebarTab)
                      // Close sidebar on mobile after selection
                      if (window.innerWidth < 1024) {
                        setIsSidebarOpen(false)
                      }
                    }}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeSidebarTab === tab.id
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <span className="text-lg flex-shrink-0">{tab.icon}</span>
                    <span className="flex-1 text-left truncate">{tab.label}</span>
                    {tab.badge && (
                      <span className="px-2 py-1 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-full flex-shrink-0">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Sidebar Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 border border-gray-200 dark:border-gray-600">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                  <span className="w-6 h-6 bg-gray-900 dark:bg-gray-100 rounded-lg flex items-center justify-center mr-2 flex-shrink-0">
                    <span className="text-white dark:text-gray-900 text-sm">✨</span>
                  </span>
                  <span className="truncate">Quick Navigation</span>
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Use the tabs above to navigate between different sections of the application.
                </p>
                <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-2">
                    <span className="flex-shrink-0">📝</span>
                    <span className="truncate">Job Templates & Upload</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="flex-shrink-0">📊</span>
                    <span className="truncate">Analytics Dashboard</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="flex-shrink-0">✅</span>
                    <span className="truncate">Shortlisted Candidates</span>
                    {shortlistedIds.length > 0 && (
                      <span className="ml-auto px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full text-xs font-medium flex-shrink-0">
                        {shortlistedIds.length}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="flex-shrink-0">📋</span>
                    <span className="truncate">Export & Share</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="flex-shrink-0">⚙️</span>
                    <span className="truncate">Settings</span>
                  </div>
                </div>
                
                {/* Shortlisted Summary */}
                {shortlistedIds.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-700/30">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-green-600 dark:text-green-400 text-sm flex-shrink-0">✅</span>
                        <span className="text-sm font-medium text-green-800 dark:text-green-300 truncate">Shortlisted</span>
                      </div>
                      <p className="text-xs text-green-700 dark:text-green-400">
                        {shortlistedIds.length} candidate{shortlistedIds.length !== 1 ? 's' : ''} selected
                      </p>
                      {shortlistedRole && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1 truncate">
                          🎯 {shortlistedRole}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="flex-1 overflow-y-auto p-4 lg:p-6 min-w-0">
          {/* Render content based on active sidebar tab */}
          {activeSidebarTab === 'templates' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <JobDescriptionTemplates 
                onTemplateSelect={handleTemplateSelect}
                onKeywordsExtract={handleKeywordsExtract}
              />
              
              <div data-section="job-description" className="space-y-4">
                <JobDescriptionInput value={jobDescription} onChange={setJobDescription} />
                
                {/* Template Applied Indicator */}
                {appliedTemplate && (
                  <div className="animate-bounce-in">
                    <div className="bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-900 dark:bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white dark:text-gray-900 text-sm">✓</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            Template Applied
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                            "{appliedTemplate}" template loaded successfully.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <ResumeUpload files={files} setFiles={setFiles} />

              {/* Error Display */}
              {error && (
                <div className="bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-700/30 rounded-xl p-4 animate-bounce-in">
                  <div className="flex items-start">
                    <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      <span className="text-white text-xs">!</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-red-800 dark:text-red-300 text-sm">Error</p>
                      <p className="text-red-700 dark:text-red-400 text-sm mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              {loading && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 animate-bounce-in border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Analyzing Resumes...</h3>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gray-900 dark:bg-white rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-center mt-4">
                    <div className="w-5 h-5 border-2 border-gray-900 dark:border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Processing {files.length} resume{files.length !== 1 ? 's' : ''}...</span>
                  </div>
                </div>
              )}

              {/* Analyze Button */}
              <button
                className={`w-full h-16 font-semibold rounded-xl shadow-sm transition-all duration-300 hover:scale-[1.01] text-lg flex items-center justify-center relative overflow-hidden ${
                  loading 
                    ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed' 
                    : 'bg-gray-900 dark:bg-gray-100 text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 hover:text-white dark:hover:text-black'
                }`}
                onClick={handleAnalyze}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white dark:border-gray-900 border-t-transparent rounded-full animate-spin mr-3"></div>
                    <span className="truncate">Analyzing Resumes...</span>
                  </>
                ) : (
                  <>
                    <span className="mr-2 text-xl">📊</span>
                    <span className="truncate">Analyze & Shortlist</span>
                  </>
                )}
              </button>
            </div>
          )}

          {activeSidebarTab === 'analytics' && (
            <div className="max-w-6xl mx-auto space-y-6">
              {/* Fallback Mode Indicator */}
              {isUsingFallback && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700/30 rounded-xl p-4 animate-bounce-in">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm">⚠️</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                          Offline Analysis Mode
                        </h3>
                        <p className="text-xs text-yellow-700 dark:text-yellow-400">
                          Backend is unavailable. Using local analysis with realistic mock data.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={async () => {
                          await testBackendConnectivity()
                        }}
                        className="px-3 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Test Connection
                      </button>
                      <button
                        onClick={() => {
                          setIsUsingFallback(false)
                          setResults([])
                          setError(null)
                        }}
                        className="px-3 py-1 bg-yellow-600 text-white text-xs rounded-lg hover:bg-yellow-700 transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {results.length > 0 ? (
                <>
                  <Analytics results={results} />

                  {/* All Candidates */}
                  <ShortlistResults 
                    results={filteredResults}
                    selectedIds={selectedIds}
                    onSelectionChange={setSelectedIds}
                    shortlistedIds={shortlistedIds}
                    onShortlist={handleIndividualShortlist}
                    onViewResume={handleViewResume}
                  />
                </>
              ) : (
                /* Default content when no results are available */
                <div className="space-y-6">
                  {/* Welcome Message */}
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 lg:p-8 text-center border border-gray-200 dark:border-gray-700">
                    <div className="w-16 h-16 lg:w-20 lg:h-20 bg-gray-900 dark:bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 lg:mb-6 shadow-sm">
                      <span className="text-white dark:text-gray-900 text-2xl lg:text-3xl">📊</span>
                    </div>
                    <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white mb-4">Analytics Dashboard</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto text-sm lg:text-base">
                      Upload resumes and analyze them to see detailed insights, performance metrics, and candidate comparisons.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-4 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-gray-900 dark:bg-white rounded-full"></span>
                        <span>Score Analysis</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-gray-900 dark:bg-white rounded-full"></span>
                        <span>Performance Metrics</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-gray-900 dark:bg-white rounded-full"></span>
                        <span>Candidate Insights</span>
                      </div>
                    </div>
                  </div>

                  {/* Feature Preview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 lg:p-6 text-center border border-gray-200 dark:border-gray-700">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gray-900 dark:bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3 lg:mb-4">
                        <span className="text-white dark:text-gray-900 text-lg lg:text-xl">📈</span>
                      </div>
                      <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white mb-2">Score Distribution</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Visualize how candidates perform across different score ranges
                      </p>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 lg:p-6 text-center border border-gray-200 dark:border-gray-700">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gray-900 dark:bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3 lg:mb-4">
                        <span className="text-white dark:text-gray-900 text-lg lg:text-xl">🎯</span>
                      </div>
                      <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white mb-2">Top Performers</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Identify the best candidates with detailed breakdowns
                      </p>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 lg:p-6 text-center border border-gray-200 dark:border-gray-700 md:col-span-2 lg:col-span-1">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gray-900 dark:bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3 lg:mb-4">
                        <span className="text-white dark:text-gray-900 text-lg lg:text-xl">📋</span>
                      </div>
                      <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white mb-2">Bulk Actions</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Select and manage multiple candidates efficiently
                      </p>
                    </div>
                  </div>

                  {/* Call to Action */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 lg:p-6 border border-gray-200 dark:border-gray-600">
                    <div className="text-center">
                      <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white mb-2">Ready to Get Started?</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm lg:text-base">
                        Switch to the Job Templates tab to upload resumes and begin your analysis
                      </p>
                      <button
                        onClick={() => setActiveSidebarTab('templates')}
                        className="inline-flex items-center space-x-2 px-4 lg:px-6 py-2 lg:py-3 bg-gray-900 dark:bg-gray-100 text-white dark:text-black rounded-xl font-medium hover:bg-gray-800 dark:hover:bg-gray-200 hover:text-white dark:hover:text-black transition-all duration-300 hover:scale-105 text-sm lg:text-base"
                      >
                        <span>📝</span>
                        <span>Go to Job Templates</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSidebarTab === 'shortlisted' && (
            <div className="max-w-6xl mx-auto space-y-6">
              {shortlistedResults.length > 0 ? (
                <>
                  {/* Shortlisted Candidates List */}
                  <ShortlistResults 
                    results={shortlistedResults}
                    selectedIds={selectedIds}
                    onSelectionChange={setSelectedIds}
                    shortlistedIds={shortlistedIds}
                    onShortlist={handleIndividualShortlist}
                    onViewResume={handleViewResume}
                    showShortlisted={true}
                    role={shortlistedRole}
                  />

                  {/* Export Shortlisted */}
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 lg:p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white">Export Shortlisted</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Export your shortlisted candidates for further review
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                        <button
                          onClick={() => handleExportResults(shortlistedIds)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          📊 Export CSV
                        </button>
                        <button
                          onClick={() => handleBulkDownload(shortlistedIds)}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                        >
                          📥 Download Files
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* Empty State for Shortlisted */
                <div className="space-y-6">
                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 lg:p-8 text-center border border-gray-200 dark:border-gray-700">
                    <div className="w-16 h-16 lg:w-20 lg:h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4 lg:mb-6">
                      <span className="text-green-600 dark:text-green-400 text-2xl lg:text-3xl">✅</span>
                    </div>
                    <h2 className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white mb-4">No Shortlisted Candidates</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto text-sm lg:text-base">
                      You haven't shortlisted any candidates yet. Go to the Analytics tab to review candidates and add them to your shortlist.
                    </p>
                    <button
                      onClick={() => setActiveSidebarTab('analytics')}
                      className="inline-flex items-center space-x-2 px-4 lg:px-6 py-2 lg:py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-all duration-300 hover:scale-105 text-sm lg:text-base"
                    >
                      <span>📊</span>
                      <span>Go to Analytics</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSidebarTab === 'export' && (
            <div className="max-w-6xl mx-auto">
              <ExportAndSettings 
                results={results}
                selectedIds={selectedIds}
              />
            </div>
          )}

          {activeSidebarTab === 'settings' && (
            <div className="max-w-4xl mx-auto">
              <SearchAndFilter 
                filters={filters}
                onFiltersChange={setFilters}
                totalResults={results.length}
                filteredResults={filteredResults.length}
              />
            </div>
          )}
        </section>
      </main>
    </div>
  )
}