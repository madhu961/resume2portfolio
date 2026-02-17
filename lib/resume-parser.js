import mammoth from 'mammoth'

export async function parseResume(fileBuffer, mimeType) {
  let text = ''
  
  try {
    if (mimeType === 'application/pdf') {
      try {
        // Try to use pdf-parse - this may fail in some environments
        const pdf = require('pdf-parse')
        const data = await pdf(fileBuffer)
        text = data.text
      } catch (pdfError) {
        console.warn('PDF parsing failed, treating as text:', pdfError.message)
        // Fallback to treating as text
        text = fileBuffer.toString('utf-8')
      }
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimeType === 'application/msword'
    ) {
      const result = await mammoth.extractRawText({ buffer: fileBuffer })
      text = result.value
    } else if (mimeType === 'text/plain') {
      text = fileBuffer.toString('utf-8')
    } else {
      throw new Error('Unsupported file type: ' + mimeType)
    }
    
    return cleanText(text)
  } catch (error) {
    console.error('Resume parsing error:', error)
    throw error
  }
}

function cleanText(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

// Fallback rule-based extraction when AI is not available
export function extractResumeRuleBased(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
  
  const data = {
    basics: {
      name: '',
      title: '',
      location: '',
      email: '',
      phone: '',
      links: { linkedin: '', github: '', website: '' }
    },
    summary: '',
    skills: { languages: [], frameworks: [], data: [], cloud: [], tools: [] },
    experience: [],
    projects: [],
    education: [],
    certifications: []
  }
  
  // Extract email
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  if (emailMatch) data.basics.email = emailMatch[0]
  
  // Extract phone
  const phoneMatch = text.match(/(?:\+?1[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}/)
  if (phoneMatch) data.basics.phone = phoneMatch[0]
  
  // Extract LinkedIn
  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9-]+/i)
  if (linkedinMatch) data.basics.links.linkedin = 'https://' + linkedinMatch[0]
  
  // Extract GitHub
  const githubMatch = text.match(/github\.com\/[a-zA-Z0-9-]+/i)
  if (githubMatch) data.basics.links.github = 'https://' + githubMatch[0]
  
  // Extract name (usually first line or first non-contact line)
  for (const line of lines.slice(0, 5)) {
    if (
      !line.includes('@') && 
      !line.match(/\d{3}/) && 
      !line.toLowerCase().includes('linkedin') &&
      line.length > 2 && line.length < 50
    ) {
      data.basics.name = line
      break
    }
  }
  
  // Extract sections by common headings
  const sections = {
    experience: ['experience', 'work experience', 'employment', 'work history'],
    education: ['education', 'academic', 'qualifications'],
    skills: ['skills', 'technical skills', 'competencies'],
    projects: ['projects', 'personal projects', 'portfolio'],
    summary: ['summary', 'about', 'profile', 'objective'],
    certifications: ['certifications', 'certificates', 'credentials']
  }
  
  let currentSection = null
  let currentContent = []
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase()
    
    // Check if this is a section header
    let foundSection = null
    for (const [section, keywords] of Object.entries(sections)) {
      if (keywords.some(kw => lowerLine === kw || lowerLine.startsWith(kw + ':'))) {
        foundSection = section
        break
      }
    }
    
    if (foundSection) {
      // Process previous section
      if (currentSection && currentContent.length > 0) {
        processSection(data, currentSection, currentContent)
      }
      currentSection = foundSection
      currentContent = []
    } else if (currentSection) {
      currentContent.push(line)
    }
  }
  
  // Process last section
  if (currentSection && currentContent.length > 0) {
    processSection(data, currentSection, currentContent)
  }
  
  return data
}

function processSection(data, section, content) {
  const text = content.join('\n')
  
  switch (section) {
    case 'summary':
      data.summary = text
      break
    case 'skills':
      const skills = text.split(/[,|•·\n]/).map(s => s.trim()).filter(Boolean)
      data.skills.tools = skills
      break
    case 'experience':
      // Simple experience extraction
      const expBlocks = text.split(/\n(?=[A-Z])/)
      for (const block of expBlocks) {
        if (block.length > 20) {
          const lines = block.split('\n')
          data.experience.push({
            company: lines[0] || '',
            role: lines[1] || '',
            location: '',
            start: '',
            end: '',
            bullets: lines.slice(2).filter(l => l.startsWith('-') || l.startsWith('•'))
          })
        }
      }
      break
    case 'education':
      const eduLines = content
      if (eduLines.length > 0) {
        data.education.push({
          school: eduLines[0] || '',
          degree: eduLines[1] || '',
          start: '',
          end: ''
        })
      }
      break
    case 'projects':
      const projBlocks = text.split(/\n(?=[A-Z])/)
      for (const block of projBlocks) {
        if (block.length > 10) {
          const lines = block.split('\n')
          data.projects.push({
            name: lines[0] || '',
            description: lines.slice(1).join(' '),
            tech: [],
            link: ''
          })
        }
      }
      break
    case 'certifications':
      data.certifications = content.filter(c => c.length > 5)
      break
  }
}
