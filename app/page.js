'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Upload, FileText, Download, Eye, Loader2, LogOut, Trash2, Plus, Sparkles, Github, ExternalLink, Edit, ChevronRight } from 'lucide-react'

// Auth context
const useAuth = () => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (userData, tokenData) => {
    setUser(userData)
    setToken(tokenData)
    localStorage.setItem('token', tokenData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { user, token, loading, login, logout }
}

// API helper
const api = async (endpoint, options = {}, token = null) => {
  const headers = { ...options.headers }
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  
  const response = await fetch(`/api${endpoint}`, { ...options, headers })
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'API request failed')
  }
  
  return data
}

// Landing Page Component
function LandingPage({ onGetStarted }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-purple-400" />
          <span className="text-xl font-bold text-white">Resume2Portfolio</span>
        </div>
        <Button variant="outline" onClick={onGetStarted} className="border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-white">
          Get Started
        </Button>
      </nav>

      {/* Hero */}
      <div className="container mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto">
          <Badge variant="secondary" className="mb-6 bg-purple-500/20 text-purple-300 border-purple-500/30">
            ✨ AI-Powered Portfolio Generator
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Turn Your Resume Into a
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"> Stunning Portfolio</span>
          </h1>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            Upload your resume, let AI extract your achievements, and download a beautiful portfolio website ready for GitHub Pages. Free hosting, zero coding required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={onGetStarted} className="bg-purple-500 hover:bg-purple-600 text-lg px-8 py-6">
              Create Your Portfolio <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800 text-lg px-8 py-6">
              <Github className="mr-2 h-5 w-5" /> View Demo
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-32">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center mb-4">
                <Upload className="h-6 w-6 text-purple-400" />
              </div>
              <CardTitle className="text-white">Upload Resume</CardTitle>
              <CardDescription className="text-slate-400">
                Simply upload your PDF or DOCX resume. Our AI handles the rest.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-pink-500/20 flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6 text-pink-400" />
              </div>
              <CardTitle className="text-white">AI Extraction</CardTitle>
              <CardDescription className="text-slate-400">
                GPT-4 extracts and enhances your experience, skills, and achievements.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center mb-4">
                <Download className="h-6 w-6 text-blue-400" />
              </div>
              <CardTitle className="text-white">Download & Deploy</CardTitle>
              <CardDescription className="text-slate-400">
                Get a ZIP file ready for GitHub Pages. Free hosting in minutes.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Templates Preview */}
        <div className="mt-32 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Choose Your Style</h2>
          <p className="text-slate-400 mb-12">Three professionally designed templates to match your personality</p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-white">
              <div className="h-48 bg-gradient-to-b from-slate-50 to-white flex items-center justify-center">
                <span className="text-slate-400">Minimal Clean</span>
              </div>
              <div className="p-4 bg-slate-800">
                <Badge>Light Theme</Badge>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
              <div className="h-48 bg-gradient-to-b from-purple-900/50 to-slate-900 flex items-center justify-center">
                <span className="text-purple-400">Modern Dark</span>
              </div>
              <div className="p-4 bg-slate-800">
                <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">Popular</Badge>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
              <div className="h-48 bg-gradient-to-b from-green-900/30 to-slate-950 flex items-center justify-center font-mono">
                <span className="text-green-400">$ data-eng</span>
              </div>
              <div className="p-4 bg-slate-800">
                <Badge variant="outline" className="border-green-500 text-green-400">Tech</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="container mx-auto px-6 text-center text-slate-500">
          <p>Built with ❤️ for developers, designers, and professionals everywhere.</p>
        </div>
      </footer>
    </div>
  )
}

// Auth Page Component
function AuthPage({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      if (isLogin) {
        const data = await api('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        })
        onAuthSuccess(data.user, data.token)
        toast.success('Welcome back!')
      } else {
        const data = await api('/auth/signup', {
          method: 'POST',
          body: JSON.stringify({ email, password, name })
        })
        onAuthSuccess(data.user, data.token)
        toast.success('Account created successfully!')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
      <Card className="w-full max-w-md bg-slate-800/80 border-slate-700">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-6 w-6 text-purple-400" />
            <span className="text-xl font-bold text-white">Resume2Portfolio</span>
          </div>
          <CardTitle className="text-white">{isLogin ? 'Welcome Back' : 'Create Account'}</CardTitle>
          <CardDescription className="text-slate-400">
            {isLogin ? 'Sign in to access your portfolios' : 'Start creating beautiful portfolios'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-200">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-200">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-200">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
            <Button type="submit" className="w-full bg-purple-500 hover:bg-purple-600" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-purple-400 hover:text-purple-300 text-sm"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Dashboard Component
function Dashboard({ user, token, onLogout }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProject, setSelectedProject] = useState(null)
  const [view, setView] = useState('list') // list, builder

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      const data = await api('/projects', {}, token)
      setProjects(data.projects)
    } catch (error) {
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  const createProject = async () => {
    try {
      const data = await api('/projects', { method: 'POST' }, token)
      setProjects([data.project, ...projects])
      setSelectedProject(data.project)
      setView('builder')
      toast.success('New project created!')
    } catch (error) {
      toast.error(error.message)
    }
  }

  const deleteProject = async (projectId) => {
    if (!confirm('Are you sure you want to delete this project?')) return
    
    try {
      await api(`/projects/${projectId}`, { method: 'DELETE' }, token)
      setProjects(projects.filter(p => p.id !== projectId))
      toast.success('Project deleted')
    } catch (error) {
      toast.error(error.message)
    }
  }

  if (view === 'builder' && selectedProject) {
    return (
      <PortfolioBuilder
        project={selectedProject}
        token={token}
        onBack={() => {
          setView('list')
          loadProjects()
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-500" />
            <span className="text-xl font-bold">Resume2Portfolio</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-600">Hi, {user.name}</span>
            <Button variant="outline" size="sm" onClick={onLogout}>
              <LogOut className="h-4 w-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Your Portfolios</h1>
            <p className="text-slate-600">Create and manage your portfolio websites</p>
          </div>
          <Button onClick={createProject} className="bg-purple-500 hover:bg-purple-600">
            <Plus className="h-4 w-4 mr-2" /> New Portfolio
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
          </div>
        ) : projects.length === 0 ? (
          <Card className="text-center py-20">
            <CardContent>
              <FileText className="h-16 w-16 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No portfolios yet</h3>
              <p className="text-slate-500 mb-6">Upload your first resume to create a stunning portfolio</p>
              <Button onClick={createProject} className="bg-purple-500 hover:bg-purple-600">
                <Plus className="h-4 w-4 mr-2" /> Create Your First Portfolio
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map(project => (
              <Card key={project.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {project.extracted_json?.basics?.name || 'Untitled Portfolio'}
                      </CardTitle>
                      <CardDescription>
                        {project.extracted_json?.basics?.title || 'No title yet'}
                      </CardDescription>
                    </div>
                    <Badge variant={project.status === 'generated' ? 'default' : 'secondary'}>
                      {project.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-500">
                    Created {new Date(project.created_at).toLocaleDateString()}
                  </p>
                  {project.selected_template && (
                    <p className="text-sm text-slate-500">
                      Template: {project.selected_template}
                    </p>
                  )}
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedProject(project)
                      setView('builder')
                    }}
                  >
                    <Edit className="h-4 w-4 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteProject(project.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

// Portfolio Builder Component
function PortfolioBuilder({ project, token, onBack }) {
  const [currentProject, setCurrentProject] = useState(project)
  const [uploading, setUploading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [previewHtml, setPreviewHtml] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState(project.selected_template || 'minimal')
  const [extractedData, setExtractedData] = useState(project.extracted_json || null)
  const fileInputRef = useRef(null)
  const iframeRef = useRef(null)

  useEffect(() => {
    if (currentProject.status === 'generated') {
      loadPreview()
    }
  }, [currentProject.id])

  const loadPreview = async () => {
    try {
      const data = await api(`/projects/${currentProject.id}/preview`, {}, token)
      setPreviewHtml(data.html)
      setExtractedData(data.extractedData)
    } catch (error) {
      console.error('Failed to load preview:', error)
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      await api(`/projects/${currentProject.id}/upload`, {
        method: 'POST',
        body: formData
      }, token)
      
      setCurrentProject({ ...currentProject, status: 'uploaded' })
      toast.success('Resume uploaded! Click Generate to create your portfolio.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      await api(`/projects/${currentProject.id}/generate`, {
        method: 'POST',
        body: JSON.stringify({ template: selectedTemplate })
      }, token)
      
      setCurrentProject({ ...currentProject, status: 'generated', selected_template: selectedTemplate })
      await loadPreview()
      toast.success('Portfolio generated successfully!')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setGenerating(false)
    }
  }

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/projects/${currentProject.id}/export`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (!response.ok) throw new Error('Failed to download')
      
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `portfolio-${currentProject.id}.zip`
      a.click()
      URL.revokeObjectURL(url)
      
      toast.success('Portfolio downloaded! Follow the README for GitHub Pages deployment.')
    } catch (error) {
      toast.error(error.message)
    }
  }

  const handleUpdateData = async (field, value) => {
    const newData = { ...extractedData }
    const keys = field.split('.')
    let obj = newData
    for (let i = 0; i < keys.length - 1; i++) {
      obj = obj[keys[i]]
    }
    obj[keys[keys.length - 1]] = value
    setExtractedData(newData)
  }

  const handleSaveChanges = async () => {
    try {
      await api(`/projects/${currentProject.id}/update`, {
        method: 'POST',
        body: JSON.stringify({ extractedData, template: selectedTemplate })
      }, token)
      await loadPreview()
      toast.success('Changes saved!')
    } catch (error) {
      toast.error(error.message)
    }
  }

  const handleRegenerateWithTemplate = async (template) => {
    setSelectedTemplate(template)
    setGenerating(true)
    try {
      await api(`/projects/${currentProject.id}/update`, {
        method: 'POST',
        body: JSON.stringify({ template })
      }, token)
      await loadPreview()
      toast.success('Template updated!')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              ← Back
            </Button>
            <div>
              <h1 className="font-semibold">
                {extractedData?.basics?.name || 'New Portfolio'}
              </h1>
              <p className="text-sm text-slate-500">Status: {currentProject.status}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {currentProject.status === 'generated' && (
              <>
                <Button variant="outline" onClick={handleSaveChanges}>
                  Save Changes
                </Button>
                <Button onClick={handleExport} className="bg-green-600 hover:bg-green-700">
                  <Download className="h-4 w-4 mr-2" /> Download ZIP
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        {/* Upload Section */}
        {(currentProject.status === 'created' || currentProject.status === 'uploaded') && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Step 1: Upload Your Resume</CardTitle>
              <CardDescription>Upload a PDF or DOCX file (max 10MB)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full h-32 border-dashed"
              >
                {uploading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="h-8 w-8 mb-2 text-slate-400" />
                    <span>{currentProject.status === 'uploaded' ? 'Upload a different resume' : 'Click to upload resume'}</span>
                  </div>
                )}
              </Button>
              
              {currentProject.status === 'uploaded' && (
                <div className="space-y-4">
                  <div>
                    <Label>Select Template</Label>
                    <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimal">Minimal Clean (Light)</SelectItem>
                        <SelectItem value="modern-dark">Modern Dark</SelectItem>
                        <SelectItem value="data-eng">Data/Engineering</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="w-full bg-purple-500 hover:bg-purple-600"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating Portfolio...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Portfolio
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Editor & Preview */}
        {currentProject.status === 'generated' && extractedData && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Editor Panel */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Edit Portfolio</CardTitle>
                  <CardDescription>Make changes to your portfolio content</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Template Selector */}
                  <div>
                    <Label>Template</Label>
                    <Select value={selectedTemplate} onValueChange={handleRegenerateWithTemplate}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimal">Minimal Clean</SelectItem>
                        <SelectItem value="modern-dark">Modern Dark</SelectItem>
                        <SelectItem value="data-eng">Data/Engineering</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Basic Info */}
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={extractedData.basics?.name || ''}
                      onChange={(e) => handleUpdateData('basics.name', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={extractedData.basics?.title || ''}
                      onChange={(e) => handleUpdateData('basics.title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input
                      value={extractedData.basics?.location || ''}
                      onChange={(e) => handleUpdateData('basics.location', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      value={extractedData.basics?.email || ''}
                      onChange={(e) => handleUpdateData('basics.email', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Summary</Label>
                    <Textarea
                      value={extractedData.summary || ''}
                      onChange={(e) => handleUpdateData('summary', e.target.value)}
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>LinkedIn URL</Label>
                    <Input
                      value={extractedData.basics?.links?.linkedin || ''}
                      onChange={(e) => handleUpdateData('basics.links.linkedin', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>GitHub URL</Label>
                    <Input
                      value={extractedData.basics?.links?.github || ''}
                      onChange={(e) => handleUpdateData('basics.links.github', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Preview Panel */}
            <div className="lg:sticky lg:top-20 h-fit">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <CardTitle>Preview</CardTitle>
                    <Button variant="ghost" size="sm" onClick={loadPreview}>
                      <Eye className="h-4 w-4 mr-1" /> Refresh
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="border rounded-b-lg overflow-hidden bg-white" style={{ height: '600px' }}>
                    {previewHtml ? (
                      <iframe
                        ref={iframeRef}
                        srcDoc={previewHtml}
                        className="w-full h-full border-0"
                        title="Portfolio Preview"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-slate-400">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* GitHub Pages Instructions */}
        {currentProject.status === 'generated' && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Github className="h-5 w-5" /> Deploy to GitHub Pages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2 text-slate-600">
                <li>Download the ZIP file using the button above</li>
                <li>Create a new repository on GitHub</li>
                <li>Upload all files from the ZIP to your repository</li>
                <li>Go to Settings → Pages</li>
                <li>Under "Build and deployment", select: Deploy from branch → main → / (root)</li>
                <li>Click Save and wait 1-2 minutes</li>
                <li>Your portfolio will be live at <code className="bg-slate-100 px-2 py-1 rounded">https://yourusername.github.io/repo-name/</code></li>
              </ol>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

// Main App Component
export default function App() {
  const { user, token, loading, login, logout } = useAuth()
  const [showAuth, setShowAuth] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    )
  }

  if (user && token) {
    return <Dashboard user={user} token={token} onLogout={logout} />
  }

  if (showAuth) {
    return <AuthPage onAuthSuccess={login} />
  }

  return <LandingPage onGetStarted={() => setShowAuth(true)} />
}
