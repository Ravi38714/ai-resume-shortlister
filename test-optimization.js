const fs = require('fs');
const path = require('path');

// Test the optimized analysis with a sample resume
async function testOptimization() {
  console.log('🧪 Testing optimized resume analysis...');
  
  // Sample resume text (without Python/Go skills)
  const sampleResume = `
John Doe
Software Developer
john.doe@email.com

EDUCATION
Bachelor of Science in Computer Science
University of Technology, 2020

EXPERIENCE
Frontend Developer | Tech Company | 2021-2023
- Developed responsive web applications using React and JavaScript
- Implemented user interface components with HTML, CSS, and Bootstrap
- Collaborated with backend team using REST APIs
- Used Git for version control and GitHub for code management

SKILLS
- JavaScript, HTML, CSS
- React, Bootstrap
- Git, GitHub
- REST APIs
- Agile methodologies

PROJECTS
E-commerce Website
- Built a responsive e-commerce platform using React
- Integrated payment processing with Stripe API
- Deployed on AWS S3 and CloudFront
`;

  // Sample job description
  const jobDescription = `
Senior Software Developer

We are looking for a skilled developer with experience in:
- Python and Go programming languages
- React and JavaScript
- AWS cloud services
- Database management with SQL
- Microservices architecture

Requirements:
- 5+ years of experience
- Bachelor's degree in Computer Science
- Experience with Docker and Kubernetes
- Knowledge of CI/CD pipelines
`;

  try {
    // Test the analysis endpoint
    const response = await fetch('http://localhost:3000/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: createFormData(sampleResume, jobDescription)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    console.log('✅ Analysis completed successfully!');
    console.log(`⏱️ Processing time: ${result.processingTime}`);
    console.log(`📊 Score: ${result.results[0].score}`);
    console.log(`📝 Good points:`, result.results[0].goodPoints);
    console.log(`⚠️ Bad points:`, result.results[0].badPoints);
    
    // Verify that Python/Go are not falsely mentioned
    const goodPoints = result.results[0].goodPoints.join(' ').toLowerCase();
    const badPoints = result.results[0].badPoints.join(' ').toLowerCase();
    
    if (goodPoints.includes('python') || goodPoints.includes('go')) {
      console.error('❌ ERROR: Python or Go incorrectly mentioned in good points!');
      return false;
    }
    
    if (badPoints.includes('python') || badPoints.includes('go')) {
      console.log('✅ Python/Go correctly identified as missing skills');
    }
    
    console.log('✅ Test passed: No false positives for Python/Go skills');
    return true;
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return false;
  }
}

function createFormData(resumeText, jobDescription) {
  const formData = new FormData();
  
  // Create a text file with the resume content
  const resumeBlob = new Blob([resumeText], { type: 'text/plain' });
  formData.append('resumes', resumeBlob, 'test-resume.txt');
  formData.append('jobDescription', jobDescription);
  
  return formData;
}

// Run the test
testOptimization()
  .then(success => {
    if (success) {
      console.log('🎉 All optimizations working correctly!');
    } else {
      console.log('💥 Some issues detected');
    }
  })
  .catch(error => {
    console.error('💥 Test failed:', error);
  }); 