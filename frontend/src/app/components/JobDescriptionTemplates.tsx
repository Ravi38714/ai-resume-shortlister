'use client'

import { useState } from 'react'

interface JobTemplate {
  id: string
  title: string
  category: string
  description: string
  requirements: string[]
  responsibilities: string[]
  skills: string[]
}

interface Props {
  onTemplateSelect: (template: JobTemplate) => void
  onKeywordsExtract: (keywords: string[]) => void
}

export default function JobDescriptionTemplates({ onTemplateSelect, onKeywordsExtract }: Props) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const templates: JobTemplate[] = [
    {
      id: 'frontend-developer',
      title: 'Frontend Developer',
      category: 'development',
      description: 'We are looking for a skilled Frontend Developer to join our team and help build amazing user experiences.',
      requirements: [
        '3+ years of experience in frontend development',
        'Strong proficiency in JavaScript, HTML, and CSS',
        'Experience with React, Vue, or Angular',
        'Knowledge of responsive design principles',
        'Understanding of web accessibility standards'
      ],
      responsibilities: [
        'Develop and maintain user-facing features',
        'Optimize applications for maximum speed and scalability',
        'Collaborate with design and backend teams',
        'Write clean, maintainable code',
        'Participate in code reviews'
      ],
      skills: ['JavaScript', 'React', 'HTML', 'CSS', 'TypeScript', 'Git', 'REST APIs']
    },
    {
      id: 'backend-developer',
      title: 'Backend Developer',
      category: 'development',
      description: 'Join our backend team to build scalable and robust server-side applications.',
      requirements: [
        '4+ years of experience in backend development',
        'Proficiency in Python, Java, or Node.js',
        'Experience with databases (SQL and NoSQL)',
        'Knowledge of microservices architecture',
        'Understanding of cloud platforms (AWS, Azure, GCP)'
      ],
      responsibilities: [
        'Design and implement server-side logic',
        'Build and maintain APIs',
        'Optimize database queries and performance',
        'Implement security and data protection',
        'Collaborate with frontend and DevOps teams'
      ],
      skills: ['Python', 'Java', 'Node.js', 'SQL', 'MongoDB', 'Docker', 'AWS']
    },
    {
      id: 'data-scientist',
      title: 'Data Scientist',
      category: 'data',
      description: 'Help us extract insights from data and build machine learning models.',
      requirements: [
        'Master\'s degree in Computer Science, Statistics, or related field',
        '3+ years of experience in data science',
        'Proficiency in Python and R',
        'Experience with machine learning frameworks',
        'Strong statistical analysis skills'
      ],
      responsibilities: [
        'Develop and implement machine learning models',
        'Analyze large datasets to extract insights',
        'Create data visualizations and reports',
        'Collaborate with business stakeholders',
        'Stay updated with latest ML/AI trends'
      ],
      skills: ['Python', 'R', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'SQL']
    },
    {
      id: 'product-manager',
      title: 'Product Manager',
      category: 'management',
      description: 'Lead product strategy and development to deliver exceptional user experiences.',
      requirements: [
        '5+ years of product management experience',
        'Strong analytical and strategic thinking',
        'Experience with agile methodologies',
        'Excellent communication and leadership skills',
        'Technical background preferred'
      ],
      responsibilities: [
        'Define product vision and strategy',
        'Gather and prioritize product requirements',
        'Work closely with engineering and design teams',
        'Analyze market trends and competition',
        'Drive product launches and go-to-market strategies'
      ],
      skills: ['Product Strategy', 'Agile', 'User Research', 'Analytics', 'Roadmapping', 'Stakeholder Management']
    },
    {
      id: 'devops-engineer',
      title: 'DevOps Engineer',
      category: 'operations',
      description: 'Build and maintain our infrastructure and deployment pipelines.',
      requirements: [
        '3+ years of DevOps experience',
        'Experience with cloud platforms (AWS, Azure, GCP)',
        'Knowledge of containerization (Docker, Kubernetes)',
        'Experience with CI/CD pipelines',
        'Understanding of infrastructure as code'
      ],
      responsibilities: [
        'Design and implement CI/CD pipelines',
        'Manage cloud infrastructure',
        'Monitor system performance and reliability',
        'Automate deployment processes',
        'Collaborate with development teams'
      ],
      skills: ['Docker', 'Kubernetes', 'AWS', 'Jenkins', 'Terraform', 'Ansible', 'Linux']
    }
  ]

  const categories = [
    { id: 'all', label: 'All Categories', icon: '📋' },
    { id: 'development', label: 'Development', icon: '💻' },
    { id: 'data', label: 'Data & Analytics', icon: '📊' },
    { id: 'management', label: 'Management', icon: '👥' },
    { id: 'operations', label: 'Operations', icon: '⚙️' }
  ]

  const filteredTemplates = selectedCategory === 'all' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory)

  const extractKeywords = (template: JobTemplate) => {
    const allText = [
      template.title,
      template.description,
      ...template.requirements,
      ...template.responsibilities,
      ...template.skills
    ].join(' ').toLowerCase()
    
    const keywords = template.skills.map(skill => skill.toLowerCase())
    onKeywordsExtract(keywords)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-900 dark:bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-white dark:text-gray-900 text-sm">📝</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Job Description Templates</h3>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-center sm:justify-start space-x-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors self-start sm:self-auto"
        >
          <span>{isExpanded ? 'Hide' : 'Show'} Templates</span>
          <span className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
        </button>
      </div>

      {/* Category Filter */}
      {isExpanded && (
        <div className="animate-bounce-in">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Templates Grid */}
      {isExpanded && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-bounce-in">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="bg-white dark:bg-gray-800 rounded-xl p-4 hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-3 space-y-2 sm:space-y-0">
                <h4 className="font-semibold text-gray-900 dark:text-white">{template.title}</h4>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => extractKeywords(template)}
                    className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium hover:bg-gray-100 dark:hover:bg-gray-700 px-2 py-1 rounded-lg transition-colors"
                  >
                    Extract Keywords
                  </button>
                </div>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{template.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex flex-wrap gap-1">
                  {template.skills.slice(0, 5).map((skill) => (
                    <span key={skill} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs">
                      {skill}
                    </span>
                  ))}
                  {template.skills.length > 5 && (
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs">
                      +{template.skills.length - 5} more
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {template.requirements.length} requirements • {template.responsibilities.length} responsibilities
                </div>
                <button
                  onClick={() => onTemplateSelect(template)}
                  className="px-3 py-2 bg-gray-900 dark:bg-gray-100 text-white dark:text-black rounded-lg text-sm font-medium hover:bg-gray-800 dark:hover:bg-gray-200 hover:text-white dark:hover:text-black transition-colors self-start sm:self-auto"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
} 