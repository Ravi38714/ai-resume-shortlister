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
}

interface Props {
  results: AnalysisResult[]
}

export default function Analytics({ results }: Props) {
  const [activeTab, setActiveTab] = useState<'distribution' | 'skills' | 'insights'>('distribution')

  if (results.length === 0) return null

  // Calculate score distribution
  const scoreRanges = [
    { range: '90-100', min: 90, max: 100, label: 'Excellent' },
    { range: '80-89', min: 80, max: 89, label: 'Very Good' },
    { range: '70-79', min: 70, max: 79, label: 'Good' },
    { range: '60-69', min: 60, max: 69, label: 'Fair' },
    { range: '0-59', min: 0, max: 59, label: 'Needs Review' }
  ]

  const distribution = scoreRanges.map(range => ({
    ...range,
    count: results.filter(r => r.score >= range.min && r.score <= range.max).length,
    percentage: Math.round((results.filter(r => r.score >= range.min && r.score <= range.max).length / results.length) * 100)
  }))

  // Extract common skills from good points using a simpler approach
  const allGoodPoints = results.flatMap(r => r.goodPoints)
  
  // Define common skills to look for
  const commonSkills = [
    'javascript', 'react', 'python', 'java', 'node.js', 'sql', 'aws', 'docker', 'kubernetes',
    'machine learning', 'ai', 'data science', 'frontend', 'backend', 'full stack', 'devops',
    'agile', 'scrum', 'git', 'typescript', 'angular', 'vue', 'php', 'ruby', 'go', 'rust',
    'c++', 'c#', '.net', 'spring', 'django', 'flask', 'express', 'mongodb', 'postgresql',
    'mysql', 'redis', 'elasticsearch', 'kafka', 'rabbitmq', 'jenkins', 'ci/cd', 'terraform',
    'ansible', 'azure', 'gcp', 'firebase', 'heroku', 'digitalocean', 'nginx', 'apache',
    'linux', 'unix', 'macos', 'windows', 'ios', 'android', 'flutter', 'swift', 'kotlin',
    'html', 'css', 'sass', 'less', 'webpack', 'babel', 'jest', 'mocha', 'cypress', 'selenium',
    'junit', 'pytest', 'maven', 'gradle', 'npm', 'yarn', 'composer', 'pip', 'conda', 'jupyter',
    'pandas', 'numpy', 'scikit-learn', 'tensorflow', 'pytorch', 'keras', 'opencv', 'matplotlib',
    'seaborn', 'plotly', 'tableau', 'powerbi', 'excel', 'slack', 'jira', 'confluence', 'notion',
    'figma', 'sketch', 'adobe', 'photoshop', 'illustrator', 'blender', 'autocad', 'solidworks',
    'arduino', 'raspberry pi', 'iot', 'blockchain', 'ethereum', 'bitcoin', 'web3', 'defi',
    'nft', 'metaverse', 'vr', 'ar', 'unity', 'unreal', 'robotics', 'automation', 'rpa',
    'chatbot', 'nlp', 'computer vision', 'deep learning', 'neural networks', 'mlops',
    'data engineering', 'etl', 'data warehousing', 'business intelligence', 'analytics',
    'statistics', 'mathematics', 'physics', 'chemistry', 'biology', 'medicine', 'healthcare',
    'finance', 'banking', 'insurance', 'real estate', 'marketing', 'sales', 'customer service',
    'hr', 'recruitment', 'project management', 'product management', 'scrum master',
    'business analyst', 'data analyst', 'data scientist', 'software engineer', 'devops engineer',
    'cloud architect', 'security engineer', 'network engineer', 'system administrator',
    'database administrator', 'qa engineer', 'test engineer', 'ui/ux designer', 'graphic designer',
    'content writer', 'technical writer', 'product owner', 'agile coach', 'business consultant',
    'financial analyst', 'investment banker', 'trader', 'portfolio manager', 'risk manager',
    'compliance officer', 'legal counsel', 'paralegal', 'accountant', 'auditor', 'tax advisor',
    'actuary', 'underwriter', 'claims adjuster', 'insurance agent', 'real estate agent',
    'mortgage broker', 'loan officer', 'credit analyst', 'financial planner', 'wealth manager',
    'estate planner', 'insurance broker', 'realtor', 'property manager', 'facilities manager',
    'operations manager', 'supply chain manager', 'logistics coordinator', 'procurement specialist',
    'vendor manager', 'contract manager', 'legal assistant', 'court reporter', 'mediator',
    'arbitrator', 'judge', 'lawyer', 'attorney', 'solicitor', 'barrister', 'notary',
    'title examiner', 'legal secretary', 'court clerk', 'bailiff', 'process server',
    'legal researcher', 'compliance specialist', 'regulatory affairs', 'government relations',
    'lobbyist', 'policy analyst', 'legislative assistant', 'political consultant',
    'campaign manager', 'public relations', 'communications', 'media relations',
    'public affairs', 'corporate communications', 'internal communications',
    'external communications', 'crisis communications', 'reputation management',
    'brand management', 'marketing communications', 'digital marketing',
    'social media marketing', 'content marketing', 'email marketing', 'seo', 'sem', 'ppc',
    'affiliate marketing', 'influencer marketing', 'growth hacking', 'product marketing',
    'field marketing', 'event marketing', 'trade show marketing', 'direct marketing',
    'telemarketing', 'door-to-door sales', 'inside sales', 'outside sales',
    'account executive', 'sales representative', 'sales manager', 'sales director',
    'vp of sales', 'chief revenue officer', 'business development', 'partnership manager',
    'alliance manager', 'channel manager', 'territory manager', 'regional manager',
    'district manager', 'area manager', 'zone manager', 'national sales manager',
    'international sales manager', 'global sales manager', 'enterprise sales',
    'mid-market sales', 'smb sales', 'startup sales', 'b2b sales', 'b2c sales',
    'saas sales', 'subscription sales', 'recurring revenue', 'customer success',
    'account management', 'client relations', 'customer experience', 'customer support',
    'technical support', 'help desk', 'it support', 'desktop support', 'network support',
    'system support', 'application support', 'database support', 'security support',
    'cloud support', 'saas support', 'product support', 'hardware support',
    'software support', 'mobile support', 'web support', 'email support', 'phone support',
    'chat support', 'video support', 'remote support', 'onsite support', 'field support',
    'premium support', 'enterprise support', 'vip support', 'dedicated support',
    'managed services', 'professional services', 'consulting services',
    'implementation services', 'integration services', 'migration services',
    'upgrade services', 'maintenance services', 'support services', 'training services',
    'education services', 'certification services', 'accreditation services',
    'licensing services', 'compliance services', 'audit services', 'assessment services',
    'evaluation services', 'review services', 'inspection services', 'testing services',
    'quality assurance', 'quality control', 'quality management', 'process improvement',
    'continuous improvement', 'lean', 'six sigma', 'kaizen', 'tqm', 'iso', 'certification',
    'accreditation', 'licensing', 'permitting', 'regulatory compliance', 'industry compliance',
    'government compliance', 'legal compliance', 'ethical compliance', 'corporate compliance',
    'financial compliance', 'tax compliance', 'hr compliance', 'safety compliance',
    'environmental compliance', 'health compliance', 'security compliance',
    'privacy compliance', 'data compliance', 'information compliance', 'records compliance',
    'document compliance', 'policy compliance', 'procedure compliance', 'standard compliance',
    'guideline compliance', 'best practice', 'industry standard', 'professional standard',
    'technical standard', 'quality standard', 'safety standard', 'security standard',
    'privacy standard', 'data standard', 'information standard', 'records standard',
    'document standard', 'policy standard', 'procedure standard', 'guideline standard',
    'framework', 'methodology', 'approach', 'strategy', 'tactic', 'technique', 'method',
    'process', 'procedure', 'workflow', 'system', 'platform', 'tool', 'technology',
    'solution', 'service', 'product', 'application', 'software', 'hardware',
    'infrastructure', 'architecture', 'design', 'development', 'engineering',
    'programming', 'coding', 'scripting', 'automation', 'orchestration', 'management',
    'administration', 'operation', 'maintenance', 'support', 'service', 'delivery',
    'implementation', 'deployment', 'integration', 'migration', 'upgrade', 'update',
    'patch', 'fix', 'bug', 'issue', 'problem', 'error', 'exception', 'failure',
    'crash', 'hang', 'freeze', 'slow', 'performance', 'optimization', 'tuning',
    'profiling', 'monitoring', 'logging', 'tracing', 'debugging', 'testing',
    'validation', 'verification'
  ]

  const skillCounts = allGoodPoints.reduce((acc, point) => {
    const lowerPoint = point.toLowerCase()
    commonSkills.forEach(skill => {
      if (lowerPoint.includes(skill)) {
        acc[skill] = (acc[skill] || 0) + 1
      }
    })
    return acc
  }, {} as Record<string, number>)

  const topSkills = Object.entries(skillCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([skill, count]) => ({ skill, count, percentage: Math.round((count / allGoodPoints.length) * 100) }))

  // Calculate insights
  const averageScore = Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length)
  const topScore = Math.max(...results.map(r => r.score))
  const excellentCount = results.filter(r => r.score >= 80).length
  const goodCount = results.filter(r => r.score >= 60 && r.score < 80).length
  const needsReviewCount = results.filter(r => r.score < 60).length

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-2 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm">📈</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Analytics & Insights</h3>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {results.length} resumes analyzed
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-1 mb-4 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
        {[
          { id: 'distribution', label: 'Score Distribution', icon: '📊' },
          { id: 'skills', label: 'Skills Analysis', icon: '🔧' },
          { id: 'insights', label: 'Key Insights', icon: '💡' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'distribution' | 'skills' | 'insights')}
            className={`flex items-center justify-center sm:justify-start space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {activeTab === 'distribution' && (
          <div className="space-y-4">
            {/* Score Distribution Chart */}
            <div className="space-y-3">
              {distribution.map((range) => (
                <div key={range.range} className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                  <div className="w-full sm:w-16 text-sm font-medium text-gray-700 dark:text-gray-300">{range.range}</div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-4 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 ease-out"
                      style={{ width: `${range.percentage}%` }}
                    ></div>
                  </div>
                  <div className="w-full sm:w-12 text-sm text-gray-600 dark:text-gray-400 text-left sm:text-right">
                    {range.count} ({range.percentage}%)
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-700/30">
                <div className="text-xl lg:text-2xl font-bold text-green-600 dark:text-green-400">{excellentCount}</div>
                <div className="text-xs text-green-700 dark:text-green-300">Excellent (80%+)</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-700/30">
                <div className="text-xl lg:text-2xl font-bold text-yellow-600 dark:text-yellow-400">{goodCount}</div>
                <div className="text-xs text-yellow-700 dark:text-yellow-300">Good (60-79%)</div>
              </div>
              <div className="text-center p-3 bg-red-50 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-700/30">
                <div className="text-xl lg:text-2xl font-bold text-red-600 dark:text-red-400">{needsReviewCount}</div>
                <div className="text-xs text-red-700 dark:text-red-300">Needs Review</div>
              </div>
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-700/30">
                <div className="text-xl lg:text-2xl font-bold text-blue-600 dark:text-blue-400">{averageScore}%</div>
                <div className="text-xs text-blue-700 dark:text-blue-300">Average Score</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-4">
            {/* Top Skills */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Most Common Skills</h4>
              {topSkills.map((skill, index) => (
                <div key={skill.skill} className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gray-900 dark:bg-gray-100 rounded-full flex items-center justify-center text-white dark:text-gray-900 text-xs font-bold flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-1 sm:space-y-0">
                      <span className="text-sm font-medium text-gray-900 dark:text-white capitalize truncate">{skill.skill}</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{skill.count} mentions</span>
                    </div>
                    <div className="mt-1 bg-gray-200 dark:bg-gray-600 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-gray-900 dark:bg-white transition-all duration-500 ease-out"
                        style={{ width: `${skill.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="space-y-4">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-900 dark:bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white dark:text-gray-900 text-sm">🎯</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">{topScore}%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Highest Score</div>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-900 dark:bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white dark:text-gray-900 text-sm">📈</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">{averageScore}%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Average Score</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Insights */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Key Insights</h4>
              <div className="space-y-2">
                {excellentCount > 0 && (
                  <div className="flex items-start space-x-2 text-sm">
                    <span className="text-green-500 flex-shrink-0">✅</span>
                    <span className="text-gray-700 dark:text-gray-300">
                      <strong>{excellentCount} candidates</strong> scored 80% or higher - these are your top prospects
                    </span>
                  </div>
                )}
                {averageScore >= 70 && (
                  <div className="flex items-start space-x-2 text-sm">
                    <span className="text-blue-500 flex-shrink-0">📊</span>
                    <span className="text-gray-700 dark:text-gray-300">
                      Average score of <strong>{averageScore}%</strong> indicates a strong candidate pool
                    </span>
                  </div>
                )}
                {topSkills.length > 0 && (
                  <div className="flex items-start space-x-2 text-sm">
                    <span className="text-purple-500 flex-shrink-0">🔧</span>
                    <span className="text-gray-700 dark:text-gray-300">
                      <strong>{topSkills[0].skill}</strong> is the most common skill among candidates
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 