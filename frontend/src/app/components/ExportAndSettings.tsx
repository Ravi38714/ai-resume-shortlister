'use client'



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
  selectedIds: string[]
}

export default function ExportAndSettings({ results, selectedIds }: Props) {

  const exportToCSV = (ids: string[]) => {
    const selectedResults = results.filter(r => ids.includes(r.id))
    
    // Escape CSV values properly to handle commas, quotes, and newlines
    const escapeCSV = (value: string) => {
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`
      }
      return value
    }
    
    const headers = ['Filename', 'Score (%)', 'Summary', 'Relevance Level', 'Strengths', 'Areas for Improvement', 'Risk Factors', 'Recommended Actions', 'Analysis Date']
    const csvContent = [
      headers.join(','),
      ...selectedResults.map(result => [
        escapeCSV(result.filename),
        result.score.toFixed(1),
        escapeCSV(result.summary || 'No summary available'),
        escapeCSV(result.relevanceLevel || ''),
        escapeCSV(result.goodPoints.join('; ')),
        escapeCSV(result.badPoints.join('; ')),
        escapeCSV((result.riskFactors || []).join('; ')),
        escapeCSV((result.recommendedActions || []).join('; ')),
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

  const exportToPDF = (ids: string[]) => {
    const selectedResults = results.filter(r => ids.includes(r.id))
    
    // Create a formatted text report that can be printed as PDF
    const reportContent = `
RESUME ANALYSIS REPORT
Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
Total Resumes Analyzed: ${selectedResults.length}

${selectedResults.map((result, index) => `
${index + 1}. ${result.filename}
   Score: ${result.score.toFixed(1)}%
   ${result.score >= 80 ? '🎯 Excellent Match' : result.score >= 60 ? '✅ Good Match' : '⚠️ Needs Review'}
   
   Summary: ${result.summary || 'No summary available'}
   Relevance Level: ${result.relevanceLevel || 'Not specified'}
   
   Strengths:
   ${result.goodPoints.map(point => `   • ${point}`).join('\n')}
   
   Areas for Improvement:
   ${result.badPoints.map(point => `   • ${point}`).join('\n')}
   
   ${result.riskFactors && result.riskFactors.length > 0 ? `Risk Factors:\n${result.riskFactors.map(factor => `   • ${factor}`).join('\n')}\n` : ''}
   ${result.recommendedActions && result.recommendedActions.length > 0 ? `Recommended Actions:\n${result.recommendedActions.map(action => `   • ${action}`).join('\n')}\n` : ''}
   
   ${'─'.repeat(50)}
`).join('\n')}

ANALYSIS SUMMARY:
• Average Score: ${(selectedResults.reduce((sum, r) => sum + r.score, 0) / selectedResults.length).toFixed(1)}%
• Top Candidates (80%+): ${selectedResults.filter(r => r.score >= 80).length}
• Good Matches (60-79%): ${selectedResults.filter(r => r.score >= 60 && r.score < 80).length}
• Needs Review (<60%): ${selectedResults.filter(r => r.score < 60).length}
    `.trim()

    // Create a new window with the report content for printing
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Resume Analysis Report</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            .resume-item { margin: 20px 0; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
            .score { font-weight: bold; font-size: 1.1em; }
            .excellent { color: #059669; }
            .good { color: #d97706; }
            .needs-review { color: #dc2626; }
            .summary { margin: 10px 0; padding: 10px; background: #f3f4f6; border-radius: 5px; }
            .points { margin: 10px 0; }
            .strengths { color: #059669; }
            .improvements { color: #dc2626; }
            @media print {
              body { margin: 0; }
              .resume-item { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <h1>Resume Analysis Report</h1>
          <p><strong>Generated on:</strong> ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          <p><strong>Total Resumes Analyzed:</strong> ${selectedResults.length}</p>
          
          ${selectedResults.map((result, index) => `
            <div class="resume-item">
              <h3>${index + 1}. ${result.filename}</h3>
              <p class="score ${result.score >= 80 ? 'excellent' : result.score >= 60 ? 'good' : 'needs-review'}">
                Score: ${result.score.toFixed(1)}% 
                ${result.score >= 80 ? '🎯 Excellent Match' : result.score >= 60 ? '✅ Good Match' : '⚠️ Needs Review'}
              </p>
              
              ${result.summary ? `<div class="summary"><strong>Summary:</strong> ${result.summary}</div>` : ''}
              ${result.relevanceLevel ? `<div class="relevance"><strong>Relevance Level:</strong> ${result.relevanceLevel}</div>` : ''}
              
              <div class="points">
                <div class="strengths">
                  <strong>Strengths:</strong>
                  <ul>${result.goodPoints.map(point => `<li>${point}</li>`).join('')}</ul>
                </div>
                <div class="improvements">
                  <strong>Areas for Improvement:</strong>
                  <ul>${result.badPoints.map(point => `<li>${point}</li>`).join('')}</ul>
                </div>
                ${result.riskFactors && result.riskFactors.length > 0 ? `
                <div class="risks">
                  <strong>Risk Factors:</strong>
                  <ul>${result.riskFactors.map(factor => `<li>${factor}</li>`).join('')}</ul>
                </div>
                ` : ''}
                ${result.recommendedActions && result.recommendedActions.length > 0 ? `
                <div class="actions">
                  <strong>Recommended Actions:</strong>
                  <ul>${result.recommendedActions.map(action => `<li>${action}</li>`).join('')}</ul>
                </div>
                ` : ''}
              </div>
            </div>
          `).join('')}
          
          <h2>Analysis Summary</h2>
          <ul>
            <li><strong>Average Score:</strong> ${(selectedResults.reduce((sum, r) => sum + r.score, 0) / selectedResults.length).toFixed(1)}%</li>
            <li><strong>Top Candidates (80%+):</strong> ${selectedResults.filter(r => r.score >= 80).length}</li>
            <li><strong>Good Matches (60-79%):</strong> ${selectedResults.filter(r => r.score >= 60 && r.score < 80).length}</li>
            <li><strong>Needs Review (<60%):</strong> ${selectedResults.filter(r => r.score < 60).length}</li>
          </ul>
          
          <script>
            window.onload = function() {
              window.print();
              window.close();
            }
          </script>
        </body>
        </html>
      `)
      printWindow.document.close()
    } else {
      alert('Please allow pop-ups to generate PDF report')
    }
  }

  const shareResults = (ids: string[]) => {
    const selectedResults = results.filter(r => ids.includes(r.id))
    
    // Create a comprehensive summary for sharing
    const averageScore = selectedResults.length > 0 
      ? (selectedResults.reduce((sum, r) => sum + r.score, 0) / selectedResults.length).toFixed(1)
      : '0'
    
    const topCandidates = selectedResults.filter(r => r.score >= 80).length
    const goodMatches = selectedResults.filter(r => r.score >= 60 && r.score < 80).length
    
    const shareText = `📊 Resume Analysis Results

📈 Summary:
• ${selectedResults.length} resume${selectedResults.length !== 1 ? 's' : ''} analyzed
• Average score: ${averageScore}%
• Top candidates (80%+): ${topCandidates}
• Good matches (60-79%): ${goodMatches}

🏆 Top Performers:
${selectedResults
  .sort((a, b) => b.score - a.score)
  .slice(0, 3)
  .map((r, i) => `${i + 1}. ${r.filename}: ${r.score.toFixed(1)}%`)
  .join('\n')}

Generated on ${new Date().toLocaleDateString()}`

    const shareData = {
      title: 'Resume Analysis Results',
      text: shareText,
      url: window.location.href
    }
    
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      navigator.share(shareData).catch((error) => {
        console.log('Error sharing:', error)
        copyToClipboard(shareText)
      })
    } else {
      copyToClipboard(shareText)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // Show a more user-friendly notification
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
      notification.textContent = '✅ Results copied to clipboard!'
      document.body.appendChild(notification)
      
      setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in'
        setTimeout(() => document.body.removeChild(notification), 300)
      }, 3000)
      
      // Add CSS animations
      if (!document.getElementById('share-notification-styles')) {
        const style = document.createElement('style')
        style.id = 'share-notification-styles'
        style.textContent = `
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
          }
        `
        document.head.appendChild(style)
      }
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
      alert('Results copied to clipboard!')
    }
  }

  const generateReport = (ids: string[]) => {
    const selectedResults = results.filter(r => ids.includes(r.id))
    
    // Enhanced analysis functions
    const getShortlistRecommendation = (score: number, goodPoints: string[], badPoints: string[]) => {
      if (score >= 85) return { status: 'Strongly Recommended', icon: '🏆', color: 'excellent', reason: 'Exceptional match with minimal concerns' }
      if (score >= 80) return { status: 'Recommended', icon: '🎯', color: 'excellent', reason: 'Strong match with good potential' }
      if (score >= 70) return { status: 'Consider', icon: '✅', color: 'good', reason: 'Good match with some areas for improvement' }
      if (score >= 60) return { status: 'Review Needed', icon: '⚠️', color: 'good', reason: 'Moderate match, requires careful evaluation' }
      return { status: 'Not Recommended', icon: '❌', color: 'needs-review', reason: 'Poor match, significant concerns' }
    }
    
    const getSkillAnalysis = (goodPoints: string[], badPoints: string[]) => {
      const technicalSkills = goodPoints.filter(point => 
        point.toLowerCase().includes('skill') || 
        point.toLowerCase().includes('technology') || 
        point.toLowerCase().includes('programming') ||
        point.toLowerCase().includes('framework') ||
        point.toLowerCase().includes('language')
      )
      const softSkills = goodPoints.filter(point => 
        point.toLowerCase().includes('communication') || 
        point.toLowerCase().includes('leadership') || 
        point.toLowerCase().includes('team') ||
        point.toLowerCase().includes('problem') ||
        point.toLowerCase().includes('management')
      )
      return { technicalSkills, softSkills }
    }
    
    const getRiskAssessment = (badPoints: string[]) => {
      const highRisk = badPoints.filter(point => 
        point.toLowerCase().includes('experience') || 
        point.toLowerCase().includes('qualification') ||
        point.toLowerCase().includes('education')
      ).length
      const mediumRisk = badPoints.filter(point => 
        point.toLowerCase().includes('skill') || 
        point.toLowerCase().includes('technology')
      ).length
      return { highRisk, mediumRisk, totalRisk: highRisk + mediumRisk }
    }
    
    // Create a comprehensive HTML report
    const reportHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Detailed Resume Analysis Report</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background: #f8fafc;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 2.5em;
            font-weight: 300;
        }
        .header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
        }
        .executive-summary {
            background: #f0f9ff;
            padding: 25px;
            border-left: 5px solid #3b82f6;
            margin: 20px;
            border-radius: 8px;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 15px;
            padding: 25px;
            background: #f8fafc;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            border: 1px solid #e5e7eb;
        }
        .stat-number {
            font-size: 2em;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .excellent { color: #059669; }
        .good { color: #d97706; }
        .needs-review { color: #dc2626; }
        .average { color: #3b82f6; }
        .content {
            padding: 25px;
        }
        .resume-item {
            margin: 35px 0;
            padding: 30px;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            background: #fafafa;
            position: relative;
        }
        .resume-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 25px;
            padding-bottom: 20px;
            border-bottom: 2px solid #e5e7eb;
        }
        .resume-title {
            font-size: 1.4em;
            font-weight: 600;
            color: #1f2937;
            flex: 1;
        }
        .score-section {
            text-align: right;
            margin-left: 20px;
        }
        .score-badge {
            padding: 10px 18px;
            border-radius: 25px;
            font-weight: bold;
            font-size: 1.2em;
            margin-bottom: 8px;
            display: inline-block;
        }
        .score-excellent {
            background: #d1fae5;
            color: #065f46;
            border: 2px solid #059669;
        }
        .score-good {
            background: #fef3c7;
            color: #92400e;
            border: 2px solid #d97706;
        }
        .score-review {
            background: #fee2e2;
            color: #991b1b;
            border: 2px solid #dc2626;
        }
        .recommendation {
            font-size: 0.9em;
            font-weight: 500;
            margin-top: 5px;
        }
        .summary {
            background: #eff6ff;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #3b82f6;
        }
        .analysis-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 25px;
            margin-top: 25px;
        }
        .strengths, .improvements {
            padding: 20px;
            border-radius: 8px;
        }
        .strengths {
            background: #f0fdf4;
            border-left: 4px solid #059669;
            border: 1px solid #d1fae5;
        }
        .improvements {
            background: #fef2f2;
            border-left: 4px solid #dc2626;
            border: 1px solid #fee2e2;
        }
        .points-list {
            margin: 15px 0 0 0;
            padding-left: 20px;
        }
        .points-list li {
            margin: 8px 0;
            line-height: 1.5;
        }
        .detailed-analysis {
            margin-top: 25px;
            padding: 20px;
            background: #f8fafc;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
        }
        .analysis-row {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 20px;
            margin-bottom: 15px;
        }
        .analysis-item {
            background: white;
            padding: 15px;
            border-radius: 6px;
            border: 1px solid #e5e7eb;
        }
        .analysis-title {
            font-weight: 600;
            color: #374151;
            margin-bottom: 8px;
            font-size: 0.9em;
        }
        .analysis-value {
            font-size: 1.1em;
            font-weight: bold;
        }
        .shortlist-priority {
            position: absolute;
            top: 15px;
            right: 15px;
            background: #1f2937;
            color: white;
            padding: 8px 12px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: bold;
        }
        .priority-high { background: #dc2626; }
        .priority-medium { background: #d97706; }
        .priority-low { background: #059669; }
        .footer {
            background: #1f2937;
            color: white;
            text-align: center;
            padding: 25px;
            font-size: 0.9em;
        }
        .comparison-table {
            margin: 25px 0;
            overflow-x: auto;
        }
        .comparison-table table {
            width: 100%;
            border-collapse: collapse;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .comparison-table th,
        .comparison-table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e5e7eb;
        }
        .comparison-table th {
            background: #f3f4f6;
            font-weight: 600;
            color: #374151;
        }
        .comparison-table tr:hover {
            background: #f9fafb;
        }
        @media print {
            body { background: white; }
            .container { box-shadow: none; }
            .resume-item { break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 Detailed Resume Analysis Report</h1>
            <p>Comprehensive shortlisting analysis of ${selectedResults.length} resume${selectedResults.length !== 1 ? 's' : ''}</p>
            <p>Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
        </div>
        
        <div class="executive-summary">
            <h2>🎯 Executive Summary</h2>
            <p><strong>Purpose:</strong> This report provides detailed analysis to facilitate informed shortlisting decisions.</p>
            <p><strong>Key Insights:</strong> 
            • ${selectedResults.filter(r => r.score >= 80).length} candidates are strongly recommended for immediate consideration<br>
            • ${selectedResults.filter(r => r.score >= 70 && r.score < 80).length} candidates show good potential with minor concerns<br>
            • ${selectedResults.filter(r => r.score < 60).length} candidates require significant evaluation before consideration</p>
        </div>
        
        <div class="stats">
            <div class="stat-card">
                <div class="stat-number average">${selectedResults.length > 0 ? (selectedResults.reduce((sum, r) => sum + r.score, 0) / selectedResults.length).toFixed(1) : '0'}%</div>
                <div>Average Score</div>
            </div>
            <div class="stat-card">
                <div class="stat-number excellent">${selectedResults.filter(r => r.score >= 80).length}</div>
                <div>Strongly Recommended</div>
            </div>
            <div class="stat-card">
                <div class="stat-number good">${selectedResults.filter(r => r.score >= 60 && r.score < 80).length}</div>
                <div>Consider for Review</div>
            </div>
            <div class="stat-card">
                <div class="stat-number needs-review">${selectedResults.filter(r => r.score < 60).length}</div>
                <div>Not Recommended</div>
            </div>
        </div>
        
        <div class="content">
            ${selectedResults
              .sort((a, b) => b.score - a.score)
              .map((result, index) => {
                const recommendation = getShortlistRecommendation(result.score, result.goodPoints, result.badPoints)
                const skillAnalysis = getSkillAnalysis(result.goodPoints, result.badPoints)
                const riskAssessment = getRiskAssessment(result.badPoints)
                const priority = result.score >= 80 ? 'high' : result.score >= 60 ? 'medium' : 'low'
                
                return `
                <div class="resume-item">
                    <div class="shortlist-priority priority-${priority}">
                        Priority: ${priority.toUpperCase()}
                    </div>
                    
                    <div class="resume-header">
                        <div class="resume-title">${index + 1}. ${result.filename}</div>
                        <div class="score-section">
                            <div class="score-badge ${recommendation.color}">
                                ${result.score.toFixed(1)}% ${recommendation.icon}
                            </div>
                            <div class="recommendation ${recommendation.color}">
                                ${recommendation.status}
                            </div>
                        </div>
                    </div>
                    
                    ${result.summary ? `
                        <div class="summary">
                            <strong>AI Analysis Summary:</strong> ${result.summary}
                        </div>
                    ` : ''}
                    
                    ${result.relevanceLevel ? `
                        <div class="relevance-level">
                            <strong>Relevance Level:</strong> 
                            <span class="relevance-badge ${result.relevanceLevel.toLowerCase().replace(' ', '-')}">
                                ${result.relevanceLevel}
                            </span>
                        </div>
                    ` : ''}
                    
                    <div class="analysis-grid">
                        <div class="strengths">
                            <h4>✅ Key Strengths (${result.goodPoints.length})</h4>
                            <ul class="points-list">
                                ${result.goodPoints.map(point => `<li>${point}</li>`).join('')}
                            </ul>
                        </div>
                        <div class="improvements">
                            <h4>⚠️ Areas for Improvement (${result.badPoints.length})</h4>
                            <ul class="points-list">
                                ${result.badPoints.map(point => `<li>${point}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                    
                    <div class="detailed-analysis">
                        <h4>📋 Detailed Shortlisting Analysis</h4>
                        <div class="analysis-row">
                            <div class="analysis-item">
                                <div class="analysis-title">Shortlist Recommendation</div>
                                <div class="analysis-value ${recommendation.color}">${recommendation.status}</div>
                                <div style="font-size: 0.8em; color: #6b7280; margin-top: 5px;">${recommendation.reason}</div>
                            </div>
                            <div class="analysis-item">
                                <div class="analysis-title">Technical Skills Identified</div>
                                <div class="analysis-value">${skillAnalysis.technicalSkills.length}</div>
                                <div style="font-size: 0.8em; color: #6b7280; margin-top: 5px;">
                                    ${skillAnalysis.technicalSkills.slice(0, 2).map(skill => skill.split(' ').slice(0, 3).join(' ')).join(', ')}
                                </div>
                            </div>
                            <div class="analysis-item">
                                <div class="analysis-title">Soft Skills Identified</div>
                                <div class="analysis-value">${skillAnalysis.softSkills.length}</div>
                                <div style="font-size: 0.8em; color: #6b7280; margin-top: 5px;">
                                    ${skillAnalysis.softSkills.slice(0, 2).map(skill => skill.split(' ').slice(0, 3).join(' ')).join(', ')}
                                </div>
                            </div>
                        </div>
                        <div class="analysis-row">
                            <div class="analysis-item">
                                <div class="analysis-title">Risk Assessment</div>
                                <div class="analysis-value ${riskAssessment.totalRisk > 3 ? 'needs-review' : riskAssessment.totalRisk > 1 ? 'good' : 'excellent'}">
                                    ${riskAssessment.totalRisk > 3 ? 'High Risk' : riskAssessment.totalRisk > 1 ? 'Medium Risk' : 'Low Risk'}
                                </div>
                                <div style="font-size: 0.8em; color: #6b7280; margin-top: 5px;">
                                    ${riskAssessment.highRisk} high, ${riskAssessment.mediumRisk} medium concerns
                                </div>
                            </div>
                            <div class="analysis-item">
                                <div class="analysis-title">Strengths vs Concerns</div>
                                <div class="analysis-value ${result.goodPoints.length > result.badPoints.length ? 'excellent' : result.goodPoints.length === result.badPoints.length ? 'good' : 'needs-review'}">
                                    ${result.goodPoints.length}:${result.badPoints.length}
                                </div>
                                <div style="font-size: 0.8em; color: #6b7280; margin-top: 5px;">
                                    ${result.goodPoints.length > result.badPoints.length ? 'More strengths than concerns' : result.goodPoints.length === result.badPoints.length ? 'Balanced profile' : 'More concerns than strengths'}
                                </div>
                            </div>
                            <div class="analysis-item">
                                <div class="analysis-title">Decision Confidence</div>
                                <div class="analysis-value ${result.score >= 80 ? 'excellent' : result.score >= 60 ? 'good' : 'needs-review'}">
                                    ${result.score >= 80 ? 'High' : result.score >= 60 ? 'Medium' : 'Low'}
                                </div>
                                <div style="font-size: 0.8em; color: #6b7280; margin-top: 5px;">
                                    ${result.score >= 80 ? 'Clear recommendation' : result.score >= 60 ? 'Requires review' : 'Needs careful evaluation'}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    ${(result.riskFactors && result.riskFactors.length > 0) || (result.recommendedActions && result.recommendedActions.length > 0) ? `
                    <div class="additional-analysis">
                        ${result.riskFactors && result.riskFactors.length > 0 ? `
                        <div class="risk-factors">
                            <h4>⚠️ Risk Factors (${result.riskFactors.length})</h4>
                            <ul class="points-list">
                                ${result.riskFactors.map(factor => `<li>${factor}</li>`).join('')}
                            </ul>
                        </div>
                        ` : ''}
                        
                        ${result.recommendedActions && result.recommendedActions.length > 0 ? `
                        <div class="recommended-actions">
                            <h4>📋 Recommended Actions (${result.recommendedActions.length})</h4>
                            <ul class="points-list">
                                ${result.recommendedActions.map(action => `<li>${action}</li>`).join('')}
                            </ul>
                        </div>
                        ` : ''}
                    </div>
                    ` : ''}
                </div>
            `}).join('')}
        </div>
        
        <div class="comparison-table">
            <h3>📊 Quick Comparison Table</h3>
            <table>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Candidate</th>
                        <th>Score</th>
                        <th>Relevance</th>
                        <th>Recommendation</th>
                        <th>Strengths</th>
                        <th>Concerns</th>
                        <th>Risk Level</th>
                    </tr>
                </thead>
                <tbody>
                    ${selectedResults
                      .sort((a, b) => b.score - a.score)
                      .map((result, index) => {
                        const recommendation = getShortlistRecommendation(result.score, result.goodPoints, result.badPoints)
                        const riskAssessment = getRiskAssessment(result.badPoints)
                        const riskLevel = riskAssessment.totalRisk > 3 ? 'High' : riskAssessment.totalRisk > 1 ? 'Medium' : 'Low'
                        
                        return `
                        <tr>
                            <td><strong>#${index + 1}</strong></td>
                            <td>${result.filename}</td>
                            <td><span class="${recommendation.color}">${result.score.toFixed(1)}%</span></td>
                            <td>${result.relevanceLevel || 'N/A'}</td>
                            <td>${recommendation.status}</td>
                            <td>${result.goodPoints.length}</td>
                            <td>${result.badPoints.length}</td>
                            <td>${riskLevel}</td>
                        </tr>
                        `
                      }).join('')}
                </tbody>
            </table>
        </div>
        
        <div class="footer">
            <p>Generated by AI Resume Shortlister • ${new Date().toLocaleDateString()}</p>
            <p style="margin-top: 10px; font-size: 0.8em; opacity: 0.8;">
                This report is designed to assist in shortlisting decisions. Final hiring decisions should be based on additional factors including interviews, references, and company-specific requirements.
            </p>
        </div>
    </div>
</body>
</html>`

    // Create and download the HTML report
    const blob = new Blob([reportHTML], { type: 'text/html;charset=utf-8' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `detailed-resume-analysis-report-${new Date().toISOString().split('T')[0]}.html`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="glass-card rounded-xl p-4 mb-4">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
          <span className="text-white text-sm">⚙️</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Export & Settings</h3>
      </div>

      {/* Export Options */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => exportToCSV(selectedIds.length > 0 ? selectedIds : results.map(r => r.id))}
            className="flex items-center justify-center space-x-2 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700/30 rounded-lg text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
          >
            <span>📊</span>
            <span className="text-sm font-medium">Export to CSV</span>
          </button>
          <button
            onClick={() => exportToPDF(selectedIds.length > 0 ? selectedIds : results.map(r => r.id))}
            className="flex items-center justify-center space-x-2 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/30 rounded-lg text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
          >
            <span>📄</span>
            <span className="text-sm font-medium">Export to PDF</span>
          </button>
          <button
            onClick={() => shareResults(selectedIds.length > 0 ? selectedIds : results.map(r => r.id))}
            className="flex items-center justify-center space-x-2 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700/30 rounded-lg text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
          >
            <span>📤</span>
            <span className="text-sm font-medium">Share Results</span>
          </button>
          <button
            onClick={() => generateReport(selectedIds.length > 0 ? selectedIds : results.map(r => r.id))}
            className="flex items-center justify-center space-x-2 p-3 bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700/30 rounded-lg text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors sm:col-span-2 lg:col-span-1"
          >
            <span>📋</span>
            <span className="text-sm font-medium">Generate Report</span>
          </button>
        </div>

        {/* Export Settings */}
        <div className="bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">Export Settings</h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <span className="text-sm text-gray-700 dark:text-gray-200">Include score breakdown</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <span className="text-sm text-gray-700 dark:text-gray-200">Include AI summary</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <span className="text-sm text-gray-700 dark:text-gray-200">Include strengths & areas</span>
              </label>
            </div>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <span className="text-sm text-gray-700 dark:text-gray-200">Include analytics</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <span className="text-sm text-gray-700 dark:text-gray-200">Include recommendations</span>
              </label>
              <label className="flex items-center space-x-2">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" />
                <span className="text-sm text-gray-700 dark:text-gray-200">Include timestamp</span>
              </label>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-blue-50/80 dark:bg-blue-900/20 backdrop-blur-sm border border-blue-200/50 dark:border-blue-700/30 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm space-y-2 sm:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-1">
                <span className="text-blue-600">📊</span>
                <span className="text-gray-600 dark:text-gray-300">Total Results: {results.length}</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-green-600">✅</span>
                <span className="text-gray-600 dark:text-gray-300">Selected: {selectedIds.length}</span>
              </div>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {selectedIds.length > 0 ? 'Exporting selected results' : 'Exporting all results'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 