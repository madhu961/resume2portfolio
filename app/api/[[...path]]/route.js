import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'
import { parseResume, extractResumeRuleBased } from '@/lib/resume-parser'
import { extractResumeWithAI, enhanceResumeContent } from '@/lib/openai'
import { generatePortfolio } from '@/lib/portfolio-templates'
import { uploadFile, getFile, createZipFromFiles, getZipFile } from '@/lib/storage'
import { createUser, authenticateUser, getUserFromRequest, generateToken, getUserById } from '@/lib/auth'

// MongoDB connection
let client
let db

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME || 'resume2portfolio')
  }
  return db
}

// CORS Handler
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// JSON Response helpers
function jsonResponse(data, status = 200) {
  return handleCORS(NextResponse.json(data, { status }))
}

function errorResponse(message, status = 400) {
  return handleCORS(NextResponse.json({ error: message }, { status }))
}

// Auth middleware
async function requireAuth(request) {
  const user = await getUserFromRequest(request)
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}

// OPTIONS handler
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Route handler
async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()

    // ========== ROOT ==========
    if ((route === '/' || route === '/root') && method === 'GET') {
      return jsonResponse({ message: 'Resume2Portfolio API', version: '1.0.0' })
    }

    // ========== AUTH ROUTES ==========
    
    // POST /api/auth/signup
    if (route === '/auth/signup' && method === 'POST') {
      const body = await request.json()
      const { email, password, name } = body
      
      if (!email || !password) {
        return errorResponse('Email and password are required', 400)
      }
      
      if (password.length < 6) {
        return errorResponse('Password must be at least 6 characters', 400)
      }
      
      try {
        const user = await createUser({ email, password, name })
        const token = generateToken(user.id)
        return jsonResponse({ user, token }, 201)
      } catch (error) {
        if (error.message === 'User already exists') {
          return errorResponse('User already exists', 409)
        }
        throw error
      }
    }

    // POST /api/auth/login
    if (route === '/auth/login' && method === 'POST') {
      const body = await request.json()
      const { email, password } = body
      
      if (!email || !password) {
        return errorResponse('Email and password are required', 400)
      }
      
      try {
        const user = await authenticateUser(email, password)
        const token = generateToken(user.id)
        return jsonResponse({ user, token })
      } catch (error) {
        return errorResponse('Invalid credentials', 401)
      }
    }

    // GET /api/auth/me
    if (route === '/auth/me' && method === 'GET') {
      const user = await getUserFromRequest(request)
      if (!user) {
        return errorResponse('Unauthorized', 401)
      }
      return jsonResponse({ user })
    }

    // POST /api/auth/logout
    if (route === '/auth/logout' && method === 'POST') {
      // For JWT-based auth, logout is handled client-side
      return jsonResponse({ message: 'Logged out successfully' })
    }

    // GET /api/auth/google/start (placeholder for Google OAuth)
    if (route === '/auth/google/start' && method === 'GET') {
      // In production, redirect to Google OAuth
      return jsonResponse({ 
        message: 'Google OAuth not configured. Please provide GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
        configured: false 
      })
    }

    // ========== PROJECT ROUTES ==========

    // GET /api/projects - List user's projects
    if (route === '/projects' && method === 'GET') {
      const user = await requireAuth(request)
      const projects = await db.collection('projects')
        .find({ user_id: user.id })
        .sort({ created_at: -1 })
        .toArray()
      
      const cleanProjects = projects.map(({ _id, ...rest }) => rest)
      return jsonResponse({ projects: cleanProjects })
    }

    // POST /api/projects - Create new project
    if (route === '/projects' && method === 'POST') {
      const user = await requireAuth(request)
      
      const project = {
        id: uuidv4(),
        user_id: user.id,
        resume_file_key: null,
        extracted_json: null,
        selected_template: 'minimal',
        generated_site_key: null,
        status: 'created',
        created_at: new Date(),
        updated_at: new Date()
      }
      
      await db.collection('projects').insertOne(project)
      const { _id, ...cleanProject } = project
      
      return jsonResponse({ project: cleanProject }, 201)
    }

    // Project-specific routes
    const projectMatch = route.match(/^\/projects\/([a-f0-9-]+)(\/.*)?$/)
    if (projectMatch) {
      const projectId = projectMatch[1]
      const subRoute = projectMatch[2] || ''
      
      // GET /api/projects/:id
      if (subRoute === '' && method === 'GET') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        const { _id, ...cleanProject } = project
        return jsonResponse({ project: cleanProject })
      }

      // POST /api/projects/:id/upload - Upload resume
      if (subRoute === '/upload' && method === 'POST') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        const formData = await request.formData()
        const file = formData.get('file')
        
        if (!file) {
          return errorResponse('No file uploaded', 400)
        }
        
        // Validate file type
        const allowedTypes = [
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/msword',
          'text/plain'
        ]
        
        if (!allowedTypes.includes(file.type)) {
          return errorResponse('Invalid file type. Please upload PDF, DOCX, or TXT.', 400)
        }
        
        // Check file size (10MB max)
        if (file.size > 10 * 1024 * 1024) {
          return errorResponse('File too large. Maximum size is 10MB.', 400)
        }
        
        const buffer = Buffer.from(await file.arrayBuffer())
        const fileKey = `${projectId}-${Date.now()}-${file.name}`
        
        await uploadFile(buffer, fileKey, file.type)
        
        await db.collection('projects').updateOne(
          { id: projectId },
          { $set: { resume_file_key: fileKey, status: 'uploaded', updated_at: new Date() } }
        )
        
        return jsonResponse({ message: 'File uploaded successfully', fileKey })
      }

      // POST /api/projects/:id/generate - Parse and generate portfolio
      if (subRoute === '/generate' && method === 'POST') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        if (!project.resume_file_key) {
          return errorResponse('Please upload a resume first', 400)
        }
        
        // Get optional template from body
        let template = 'minimal'
        try {
          const body = await request.json()
          template = body.template || 'minimal'
        } catch (e) {
          // No body or invalid JSON, use default
        }
        
        // Update status to parsing
        await db.collection('projects').updateOne(
          { id: projectId },
          { $set: { status: 'parsing', updated_at: new Date() } }
        )
        
        try {
          // Get the uploaded file
          const fileBuffer = await getFile(project.resume_file_key)
          const mimeType = project.resume_file_key.endsWith('.pdf') ? 'application/pdf' :
                          project.resume_file_key.endsWith('.docx') ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' :
                          project.resume_file_key.endsWith('.doc') ? 'application/msword' : 'application/pdf'
          
          // Parse resume text
          const resumeText = await parseResume(fileBuffer, mimeType)
          
          // Extract structured data with AI
          let extractedData
          try {
            extractedData = await extractResumeWithAI(resumeText)
            // Optionally enhance the content
            extractedData = await enhanceResumeContent(extractedData)
          } catch (aiError) {
            console.error('AI extraction failed, using rule-based:', aiError)
            extractedData = extractResumeRuleBased(resumeText)
          }
          
          // Update with extracted data
          await db.collection('projects').updateOne(
            { id: projectId },
            { $set: { extracted_json: extractedData, status: 'generating', updated_at: new Date() } }
          )
          
          // Generate portfolio
          const portfolio = generatePortfolio(extractedData, template)
          
          // Save generated files
          const files = {
            'index.html': portfolio.html,
            'styles.css': portfolio.css,
            'script.js': portfolio.js
          }
          
          // Create ZIP
          const zipPath = await createZipFromFiles(projectId, files, extractedData.basics?.name)
          
          // Update project as complete
          await db.collection('projects').updateOne(
            { id: projectId },
            { 
              $set: { 
                selected_template: template,
                generated_site_key: `${projectId}.zip`,
                status: 'generated',
                updated_at: new Date()
              } 
            }
          )
          
          return jsonResponse({ 
            message: 'Portfolio generated successfully',
            status: 'generated',
            template: portfolio.name
          })
          
        } catch (error) {
          console.error('Generation error:', error)
          await db.collection('projects').updateOne(
            { id: projectId },
            { $set: { status: 'failed', updated_at: new Date() } }
          )
          return errorResponse('Failed to generate portfolio: ' + error.message, 500)
        }
      }

      // GET /api/projects/:id/preview - Get preview HTML
      if (subRoute === '/preview' && method === 'GET') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        if (!project.extracted_json) {
          return errorResponse('No portfolio data available. Please generate first.', 400)
        }
        
        const portfolio = generatePortfolio(project.extracted_json, project.selected_template || 'minimal')
        
        return jsonResponse({
          html: portfolio.html,
          css: portfolio.css,
          js: portfolio.js,
          template: portfolio.name,
          extractedData: project.extracted_json
        })
      }

      // POST /api/projects/:id/update - Update extracted data
      if (subRoute === '/update' && method === 'POST') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        const body = await request.json()
        const { extractedData, template } = body
        
        const updates = { updated_at: new Date() }
        if (extractedData) updates.extracted_json = extractedData
        if (template) updates.selected_template = template
        
        await db.collection('projects').updateOne(
          { id: projectId },
          { $set: updates }
        )
        
        // Regenerate if data changed
        if (extractedData || template) {
          const updatedProject = await db.collection('projects').findOne({ id: projectId })
          const portfolio = generatePortfolio(
            updatedProject.extracted_json, 
            updatedProject.selected_template || 'minimal'
          )
          
          const files = {
            'index.html': portfolio.html,
            'styles.css': portfolio.css,
            'script.js': portfolio.js
          }
          
          await createZipFromFiles(projectId, files, updatedProject.extracted_json?.basics?.name)
        }
        
        return jsonResponse({ message: 'Project updated successfully' })
      }

      // GET /api/projects/:id/export - Download ZIP
      if (subRoute === '/export' && method === 'GET') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        if (project.status !== 'generated') {
          return errorResponse('Portfolio not generated yet', 400)
        }
        
        const zipBuffer = await getZipFile(projectId)
        if (!zipBuffer) {
          return errorResponse('ZIP file not found', 404)
        }
        
        const response = new NextResponse(zipBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="portfolio-${projectId}.zip"`,
            'Content-Length': zipBuffer.length.toString()
          }
        })
        
        return handleCORS(response)
      }

      // GET /api/projects/:id/status - Get generation status
      if (subRoute === '/status' && method === 'GET') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        return jsonResponse({
          status: project.status,
          hasExtractedData: !!project.extracted_json,
          hasGeneratedSite: !!project.generated_site_key,
          template: project.selected_template
        })
      }

      // DELETE /api/projects/:id - Delete project
      if (subRoute === '' && method === 'DELETE') {
        const user = await requireAuth(request)
        const project = await db.collection('projects').findOne({ id: projectId, user_id: user.id })
        
        if (!project) {
          return errorResponse('Project not found', 404)
        }
        
        await db.collection('projects').deleteOne({ id: projectId })
        
        return jsonResponse({ message: 'Project deleted successfully' })
      }
    }

    // ========== TEMPLATES ROUTE ==========
    if (route === '/templates' && method === 'GET') {
      return jsonResponse({
        templates: [
          { id: 'minimal', name: 'Minimal Clean', description: 'Clean white theme with simple layout' },
          { id: 'modern-dark', name: 'Modern Dark', description: 'Dark theme with gradient accents and cards' },
          { id: 'data-eng', name: 'Data/Engineering', description: 'Terminal-inspired theme for tech professionals' }
        ]
      })
    }

    // Route not found
    return errorResponse(`Route ${route} not found`, 404)

  } catch (error) {
    console.error('API Error:', error)
    if (error.message === 'Unauthorized') {
      return errorResponse('Unauthorized', 401)
    }
    return errorResponse('Internal server error: ' + error.message, 500)
  }
}

export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute
