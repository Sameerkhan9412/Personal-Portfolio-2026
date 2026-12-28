'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { usePortfolio } from '@/context/PortfolioContext'
import {
  User,
  Briefcase,
  FolderGit2,
  LogOut,
  Plus,
  Trash2,
  Save,
  Upload,
  Sparkles,
  Link as LinkIcon,
  BookOpen,
  ChevronUp,
  ChevronDown,
  Pencil,
  ClipboardPaste,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [activeTab, setActiveTab] = useState<'info' | 'projects' | 'experiences'>('info')
  const { personalInfo, experiences, projects, refreshData } = usePortfolio()
  const router = useRouter()

  // Auth checking
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/status')
        const data = await res.json()
        if (!data.authenticated) {
          router.push('/login')
        } else {
          setCheckingAuth(false)
        }
      } catch {
        router.push('/login')
      }
    }
    checkAuth()
  }, [router])

  // Personal Info Form State
  const [infoForm, setInfoForm] = useState({
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
    resume: '',
  })

  useEffect(() => {
    if (personalInfo) {
      setInfoForm({
        name: personalInfo.name || '',
        title: personalInfo.title || '',
        email: personalInfo.email || '',
        phone: personalInfo.phone || '',
        location: personalInfo.location || '',
        linkedin: personalInfo.linkedin || '',
        github: personalInfo.github || '',
        portfolio: personalInfo.portfolio || '',
        resume: personalInfo.resume || '',
      })
    }
  }, [personalInfo])

  // Project Form State
  const [projectForm, setProjectForm] = useState({
    title: '',
    subtitle: '',
    client: '',
    description: '',
    whatWeBuilt: '',
    problem: '',
    solution: '',
    imageUrl: '',
    galleryUrls: '',
    technologies: '',
    features: '',
    liveUrl: '',
    githubUrl: '',
    featured: false,
    category: 'Personal' as 'Company Project' | 'Work Project' | 'Freelance' | 'Personal',
    difficultyLevel: 'Intermediate' as 'Beginner' | 'Intermediate' | 'Advanced',
  })
  const [projectImageFile, setProjectImageFile] = useState<File | null>(null)
  const [projectGalleryFiles, setProjectGalleryFiles] = useState<File[]>([])
  const [submittingProject, setSubmittingProject] = useState(false)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)

  const coverPreviewUrl = useMemo(() => {
    if (!projectImageFile) return ''
    return URL.createObjectURL(projectImageFile)
  }, [projectImageFile])

  useEffect(() => {
    return () => {
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl)
    }
  }, [coverPreviewUrl])

  const galleryPreviewUrls = useMemo(() => {
    return projectGalleryFiles.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }))
  }, [projectGalleryFiles])

  useEffect(() => {
    return () => {
      galleryPreviewUrls.forEach((item) => URL.revokeObjectURL(item.url))
    }
  }, [galleryPreviewUrls])

  const extractImageFilesFromClipboard = (items?: DataTransferItemList | null): File[] => {
    if (!items) return []
    const files: File[] = []
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.startsWith('image/')) {
        const blob = item.getAsFile()
        if (blob) {
          const ext = blob.type.split('/')[1] || 'png'
          files.push(
            new File([blob], `screenshot-${Date.now()}-${i}.${ext}`, {
              type: blob.type || 'image/png',
            })
          )
        }
      }
    }
    return files
  }

  const readImagesFromClipboardAPI = async (): Promise<File[]> => {
    if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
      toast.error('Direct clipboard button is not supported in this browser. Click the paste box and press Ctrl+V.')
      return []
    }
    try {
      const clipboardItems = await navigator.clipboard.read()
      const files: File[] = []
      let idx = 0
      for (const item of clipboardItems) {
        const imageType = item.types.find((t) => t.startsWith('image/'))
        if (imageType) {
          const blob = await item.getType(imageType)
          const ext = imageType.split('/')[1] || 'png'
          files.push(
            new File([blob], `screenshot-${Date.now()}-${idx}.${ext}`, {
              type: imageType,
            })
          )
          idx += 1
        }
      }
      if (files.length === 0) {
        toast.error('No image found in clipboard. Copy a screenshot first.')
      }
      return files
    } catch {
      toast.error('Clipboard permission blocked. Click the paste box and press Ctrl+V instead.')
      return []
    }
  }

  const handlePasteCover = async () => {
    const files = await readImagesFromClipboardAPI()
    if (files.length > 0) {
      setProjectImageFile(files[0])
      toast.success('Cover screenshot pasted from clipboard!')
    }
  }

  const handlePasteGallery = async () => {
    const files = await readImagesFromClipboardAPI()
    if (files.length > 0) {
      setProjectGalleryFiles((prev) => [...prev, ...files])
      toast.success(`Added ${files.length} screenshot(s) to gallery!`)
    }
  }

  useEffect(() => {
    if (activeTab !== 'projects') return
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const files = extractImageFilesFromClipboard(e.clipboardData?.items)
      if (files.length === 0) return
      e.preventDefault()
      if (!projectImageFile && !projectForm.imageUrl.trim()) {
        setProjectImageFile(files[0])
        if (files.length > 1) {
          setProjectGalleryFiles((prev) => [...prev, ...files.slice(1)])
        }
        toast.success('Screenshot pasted as cover image!')
      } else {
        setProjectGalleryFiles((prev) => [...prev, ...files])
        toast.success(`Pasted ${files.length} screenshot(s) into gallery!`)
      }
    }
    window.addEventListener('paste', handleGlobalPaste)
    return () => window.removeEventListener('paste', handleGlobalPaste)
  }, [activeTab, projectImageFile, projectForm.imageUrl])

  const appendFormatToken = (
    field: 'description' | 'whatWeBuilt' | 'problem' | 'solution',
    token: string
  ) => {
    setProjectForm((prev) => ({
      ...prev,
      [field]: prev[field] ? `${prev[field]}${token}` : token.trimStart(),
    }))
  }

  // Experience Form State
  const [expForm, setExpForm] = useState({
    title: '',
    company: '',
    location: '',
    type: 'Onsite',
    period: '',
    description: '',
    technologies: '',
  })
  const [submittingExp, setSubmittingExp] = useState(false)
  const [editingExpId, setEditingExpId] = useState<string | null>(null)

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' })
      if (res.ok) {
        toast.success('Logged out successfully')
        router.push('/login')
      }
    } catch {
      toast.error('Failed to log out')
    }
  }

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault()
    const loadingToast = toast.loading('Updating personal info...')
    try {
      const res = await fetch('/api/personal-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(infoForm),
      })
      if (res.ok) {
        toast.success('Personal info updated successfully!', { id: loadingToast })
        await refreshData()
      } else {
        const d = await res.json()
        toast.error(d.error || 'Failed to update info', { id: loadingToast })
      }
    } catch {
      toast.error('An error occurred', { id: loadingToast })
    }
  }

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingProject(true)
    const loadingToast = toast.loading(editingProjectId ? 'Updating project...' : 'Adding project...')

    try {
      const fd = new FormData()
      if (editingProjectId) {
        fd.append('_id', editingProjectId)
      }
      fd.append('title', projectForm.title)
      fd.append('subtitle', projectForm.subtitle)
      fd.append('client', projectForm.client)
      fd.append('description', projectForm.description)
      fd.append('whatWeBuilt', projectForm.whatWeBuilt)
      fd.append('problem', projectForm.problem)
      fd.append('solution', projectForm.solution)
      fd.append('liveUrl', projectForm.liveUrl)
      fd.append('githubUrl', projectForm.githubUrl)
      fd.append('featured', String(projectForm.featured))
      fd.append('category', projectForm.category)
      fd.append('difficultyLevel', projectForm.difficultyLevel)
      fd.append('technologies', projectForm.technologies)
      fd.append('features', projectForm.features)
      fd.append('galleryUrls', projectForm.galleryUrls)

      if (projectImageFile) {
        fd.append('imageFile', projectImageFile)
      } else if (projectForm.imageUrl) {
        fd.append('imageUrl', projectForm.imageUrl)
      } else {
        toast.error('Please upload an image file or enter a fallback image URL.', { id: loadingToast })
        setSubmittingProject(false)
        return
      }

      projectGalleryFiles.forEach((file) => {
        fd.append('galleryFiles', file)
      })

      const res = await fetch('/api/projects', {
        method: 'POST',
        body: fd,
      })

      if (res.ok) {
        toast.success(editingProjectId ? 'Project updated successfully!' : 'Project added successfully!', { id: loadingToast })
        setProjectForm({
          title: '',
          subtitle: '',
          client: '',
          description: '',
          whatWeBuilt: '',
          problem: '',
          solution: '',
          imageUrl: '',
          galleryUrls: '',
          technologies: '',
          features: '',
          liveUrl: '',
          githubUrl: '',
          featured: false,
          category: 'Personal',
          difficultyLevel: 'Intermediate',
        })
        setProjectImageFile(null)
        setProjectGalleryFiles([])
        setEditingProjectId(null)
        const fileInput = document.getElementById('projectImageFileInput') as HTMLInputElement
        if (fileInput) fileInput.value = ''
        const galleryInput = document.getElementById('projectGalleryFilesInput') as HTMLInputElement
        if (galleryInput) galleryInput.value = ''
        await refreshData()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to save project', { id: loadingToast })
      }
    } catch (err: any) {
      toast.error('Error: ' + err.message, { id: loadingToast })
    } finally {
      setSubmittingProject(false)
    }
  }

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return
    const loadingToast = toast.loading('Deleting project...')
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        toast.success('Project deleted successfully!', { id: loadingToast })
        await refreshData()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to delete project', { id: loadingToast })
      }
    } catch {
      toast.error('An error occurred', { id: loadingToast })
    }
  }

  const handleMoveProject = async (index: number, direction: 'up' | 'down') => {
    const newProjects = [...projects]
    const targetIndex = direction === 'up' ? index - 1 : index + 1

    if (targetIndex < 0 || targetIndex >= projects.length) return

    const temp = newProjects[index]
    newProjects[index] = newProjects[targetIndex]
    newProjects[targetIndex] = temp

    const ids = newProjects.map((p) => p._id || p.id)
    const loadingToast = toast.loading('Reordering projects...')
    try {
      const res = await fetch('/api/projects/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      if (res.ok) {
        toast.success('Order updated successfully!', { id: loadingToast })
        await refreshData()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to reorder projects', { id: loadingToast })
      }
    } catch {
      toast.error('An error occurred during reordering', { id: loadingToast })
    }
  }

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittingExp(true)
    const loadingToast = toast.loading(editingExpId ? 'Updating experience...' : 'Adding experience...')

    try {
      const descriptionPoints = expForm.description
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean)
      const techTags = expForm.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

      const res = await fetch('/api/experiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _id: editingExpId || undefined,
          title: expForm.title,
          company: expForm.company,
          location: expForm.location,
          type: expForm.type,
          period: expForm.period,
          description: descriptionPoints,
          technologies: techTags,
        }),
      })

      if (res.ok) {
        toast.success(editingExpId ? 'Experience updated successfully!' : 'Experience added successfully!', { id: loadingToast })
        setExpForm({
          title: '',
          company: '',
          location: '',
          type: 'Onsite',
          period: '',
          description: '',
          technologies: '',
        })
        setEditingExpId(null)
        await refreshData()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to save experience', { id: loadingToast })
      }
    } catch (err: any) {
      toast.error('Error: ' + err.message, { id: loadingToast })
    } finally {
      setSubmittingExp(false)
    }
  }

  const handleDeleteExperience = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experience?')) return
    const loadingToast = toast.loading('Deleting experience...')
    try {
      const res = await fetch(`/api/experiences/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        toast.success('Experience deleted successfully!', { id: loadingToast })
        await refreshData()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to delete experience', { id: loadingToast })
      }
    } catch {
      toast.error('An error occurred', { id: loadingToast })
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-text-primary gap-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-text-secondary tracking-wider animate-pulse">
          Validating Security Session...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-text-primary pt-28 pb-16 relative overflow-hidden">
      {/* Background ambient glows */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-10 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-10 w-[500px] h-[500px] bg-accent-purple/5 rounded-full blur-[150px]" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12 pb-6 border-b border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass text-xs text-accent-cyan mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Dynamic Admin
            </span>
            <h1 className="text-3xl md:text-4xl font-display font-bold">
              Portfolio <span className="gradient-text">Dashboard</span>
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass text-sm font-semibold hover:bg-white/10 hover:text-white transition-all text-text-secondary border border-white/5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>

        {/* Dashboard Grid */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Navigation Sidebar */}
          <div className="space-y-3 lg:col-span-1">
            <button
              onClick={() => setActiveTab('info')}
              className={`w-full text-left px-5 py-4 rounded-2xl flex items-center gap-3 transition-all duration-300 font-semibold border ${
                activeTab === 'info'
                  ? 'glass border-primary/50 text-primary shadow-lg shadow-primary/5'
                  : 'border-transparent text-text-secondary hover:bg-white/5 hover:text-white'
              }`}
            >
              <User className="w-5 h-5" />
              Personal Info
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`w-full text-left px-5 py-4 rounded-2xl flex items-center gap-3 transition-all duration-300 font-semibold border ${
                activeTab === 'projects'
                  ? 'glass border-primary/50 text-primary shadow-lg shadow-primary/5'
                  : 'border-transparent text-text-secondary hover:bg-white/5 hover:text-white'
              }`}
            >
              <FolderGit2 className="w-5 h-5" />
              Projects
            </button>
            <button
              onClick={() => setActiveTab('experiences')}
              className={`w-full text-left px-5 py-4 rounded-2xl flex items-center gap-3 transition-all duration-300 font-semibold border ${
                activeTab === 'experiences'
                  ? 'glass border-primary/50 text-primary shadow-lg shadow-primary/5'
                  : 'border-transparent text-text-secondary hover:bg-white/5 hover:text-white'
              }`}
            >
              <Briefcase className="w-5 h-5" />
              Experiences
            </button>
          </div>

          {/* Form Content Console */}
          <div className="lg:col-span-3">
            {/* PERSONAL INFO TAB */}
            {activeTab === 'info' && (
              <div className="glass p-6 md:p-8 rounded-3xl border border-white/10 space-y-6">
                <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
                  <User className="w-6 h-6 text-primary" />
                  Personal Information
                </h2>
                <form onSubmit={handleSaveInfo} className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={infoForm.name}
                      onChange={(e) => setInfoForm({ ...infoForm, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      Title
                    </label>
                    <input
                      type="text"
                      required
                      value={infoForm.title}
                      onChange={(e) => setInfoForm({ ...infoForm, title: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={infoForm.email}
                      onChange={(e) => setInfoForm({ ...infoForm, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      value={infoForm.phone}
                      onChange={(e) => setInfoForm({ ...infoForm, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      Location
                    </label>
                    <input
                      type="text"
                      required
                      value={infoForm.location}
                      onChange={(e) => setInfoForm({ ...infoForm, location: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      Resume Link
                    </label>
                    <input
                      type="url"
                      required
                      value={infoForm.resume}
                      onChange={(e) => setInfoForm({ ...infoForm, resume: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      required
                      value={infoForm.linkedin}
                      onChange={(e) => setInfoForm({ ...infoForm, linkedin: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      GitHub Profile URL
                    </label>
                    <input
                      type="url"
                      required
                      value={infoForm.github}
                      onChange={(e) => setInfoForm({ ...infoForm, github: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                      Portfolio Web URL
                    </label>
                    <input
                      type="url"
                      required
                      value={infoForm.portfolio}
                      onChange={(e) => setInfoForm({ ...infoForm, portfolio: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                  <div className="md:col-span-2 pt-4">
                    <button
                      type="submit"
                      className="w-full md:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-accent-cyan text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 shadow-md shadow-primary/10 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Save Information
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* PROJECTS TAB */}
            {activeTab === 'projects' && (
              <div className="space-y-8">
                {/* Form to Add Project */}
                <div id="projectForm" className="glass p-6 md:p-8 rounded-3xl border border-white/10 space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
                    <FolderGit2 className="w-6 h-6 text-primary" />
                    {editingProjectId ? 'Edit Project' : 'Add New Project'}
                  </h2>
                  <form onSubmit={handleAddProject} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Project Title
                        </label>
                        <input
                          type="text"
                          required
                          value={projectForm.title}
                          onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                          placeholder="e.g. The Codeway"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Subtitle / Tagline
                        </label>
                        <input
                          type="text"
                          required
                          value={projectForm.subtitle}
                          onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                          placeholder="e.g. Interactive Coding Platform"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                        Client / Label (Optional - shown above title on card)
                      </label>
                      <input
                        type="text"
                        value={projectForm.client}
                        onChange={(e) => setProjectForm({ ...projectForm, client: e.target.value })}
                        placeholder="e.g. DIGIMART 360 (leave empty to show subtitle)"
                        className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Project Description (Supports **bold**, *italic*, `code`, and - bullets)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => appendFormatToken('description', ' **bold text**')}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-text-secondary hover:text-white cursor-pointer"
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() => appendFormatToken('description', ' *italic text*')}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] italic text-text-secondary hover:text-white cursor-pointer"
                          >
                            I
                          </button>
                          <button
                            type="button"
                            onClick={() => appendFormatToken('description', '\n- Key highlight')}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-text-secondary hover:text-white cursor-pointer"
                          >
                            • List
                          </button>
                        </div>
                      </div>
                      <textarea
                        required
                        value={projectForm.description}
                        onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                        placeholder="Detailed project summary using **bold** and *italic*..."
                        rows={4}
                        className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm resize-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          What We Built (Optional dedicated section, supports **bold** / *italic*)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => appendFormatToken('whatWeBuilt', ' **bold text**')}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-text-secondary hover:text-white cursor-pointer"
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() => appendFormatToken('whatWeBuilt', ' *italic text*')}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] italic text-text-secondary hover:text-white cursor-pointer"
                          >
                            I
                          </button>
                          <button
                            type="button"
                            onClick={() => appendFormatToken('whatWeBuilt', '\n- Built module')}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-text-secondary hover:text-white cursor-pointer"
                          >
                            • List
                          </button>
                        </div>
                      </div>
                      <textarea
                        value={projectForm.whatWeBuilt}
                        onChange={(e) => setProjectForm({ ...projectForm, whatWeBuilt: e.target.value })}
                        placeholder="Describe architecture, modules, and what was built..."
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm resize-none"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          The Problem (Optional Case Study Tab)
                        </label>
                        <textarea
                          value={projectForm.problem}
                          onChange={(e) => setProjectForm({ ...projectForm, problem: e.target.value })}
                          placeholder="What challenge did this project solve? (**bold** / *italic* supported)"
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm resize-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Our Solution (Optional Case Study Tab)
                        </label>
                        <textarea
                          value={projectForm.solution}
                          onChange={(e) => setProjectForm({ ...projectForm, solution: e.target.value })}
                          placeholder="How did your solution solve it? (**bold** / *italic* supported)"
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm resize-none"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Project Category
                        </label>
                        <select
                          value={projectForm.category}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              category: e.target.value as any,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        >
                          <option value="Work Project">Work Project</option>
                          <option value="Company Project">Work Project (Legacy Label)</option>
                          <option value="Freelance">Freelance Project</option>
                          <option value="Personal">Personal Project</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Difficulty Level
                        </label>
                        <select
                          value={projectForm.difficultyLevel}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              difficultyLevel: e.target.value as any,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Live Demo URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={projectForm.liveUrl}
                          onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                          placeholder="e.g. https://example.com"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          GitHub Repository URL
                        </label>
                        <input
                          type="url"
                          required
                          value={projectForm.githubUrl}
                          onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                          placeholder="e.g. https://github.com/..."
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Technologies (comma-separated)
                        </label>
                        <input
                          type="text"
                          required
                          value={projectForm.technologies}
                          onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                          placeholder="React.js, Node.js, MongoDB, Tailwind"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Key Features (comma-separated)
                        </label>
                        <input
                          type="text"
                          required
                          value={projectForm.features}
                          onChange={(e) => setProjectForm({ ...projectForm, features: e.target.value })}
                          placeholder="Role-based Dashboards, JWT Auth, Payment Gateway"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                    </div>

                    {/* Image Select Block */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Project Cover Image (Upload, Drag &amp; Drop, or Ctrl+V Paste Screenshot)
                        </label>
                        <button
                          type="button"
                          onClick={handlePasteCover}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 hover:bg-primary/25 border border-primary/40 text-xs font-semibold text-primary cursor-pointer transition-colors"
                        >
                          <ClipboardPaste className="w-3.5 h-3.5" />
                          Paste Screenshot from Clipboard
                        </button>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        {/* File Upload + Paste + Drag & Drop */}
                        <div
                          tabIndex={0}
                          onPaste={(e) => {
                            const files = extractImageFilesFromClipboard(e.clipboardData?.items)
                            if (files.length > 0) {
                              e.preventDefault()
                              e.stopPropagation()
                              setProjectImageFile(files[0])
                              toast.success('Cover screenshot pasted!')
                            }
                          }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault()
                            const file = e.dataTransfer.files?.[0]
                            if (file && file.type.startsWith('image/')) {
                              setProjectImageFile(file)
                              toast.success('Cover screenshot dropped!')
                            }
                          }}
                          className="p-4 rounded-xl border border-dashed border-white/20 hover:border-primary/60 focus:border-primary focus:outline-none bg-background-secondary/30 hover:bg-background-secondary/50 transition-all flex flex-col items-center justify-center gap-2 relative min-h-[120px]"
                        >
                          {coverPreviewUrl || projectForm.imageUrl ? (
                            <div className="relative w-full h-32 rounded-lg overflow-hidden border border-white/10">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={coverPreviewUrl || projectForm.imageUrl}
                                alt="Cover preview"
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setProjectImageFile(null)
                                  setProjectForm((prev) => ({ ...prev, imageUrl: '' }))
                                  const fileInput = document.getElementById('projectImageFileInput') as HTMLInputElement
                                  if (fileInput) fileInput.value = ''
                                }}
                                aria-label="Remove cover image"
                                className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-black/75 hover:bg-red-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-7 h-7 text-primary" />
                              <span className="text-xs font-medium text-text-secondary text-center">
                                Click to upload, drag &amp; drop, or press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white text-[10px]">Ctrl+V</kbd>
                              </span>
                            </>
                          )}
                          {!coverPreviewUrl && !projectForm.imageUrl && (
                            <input
                              type="file"
                              id="projectImageFileInput"
                              accept="image/*"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  setProjectImageFile(e.target.files[0])
                                }
                              }}
                              className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                          )}
                        </div>

                        {/* Direct URL Fallback */}
                        <div className="flex items-center">
                          <div className="w-full space-y-2">
                            <span className="text-[10px] font-bold text-text-muted uppercase block">
                              Or Provide Image URL Directly
                            </span>
                            <input
                              type="text"
                              value={projectForm.imageUrl}
                              onChange={(e) => {
                                setProjectForm({ ...projectForm, imageUrl: e.target.value })
                                if (e.target.value) setProjectImageFile(null)
                              }}
                              placeholder="https://example.com/image.png"
                              className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Gallery Images (Optional) */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Additional Gallery Screenshots (Paste Multiple via Ctrl+V or Upload)
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handlePasteGallery}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-cyan/15 hover:bg-accent-cyan/25 border border-accent-cyan/40 text-xs font-semibold text-accent-cyan cursor-pointer transition-colors"
                          >
                            <ClipboardPaste className="w-3.5 h-3.5" />
                            Paste Screenshot to Gallery
                          </button>
                          {projectGalleryFiles.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setProjectGalleryFiles([])}
                              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 border border-white/10 text-xs text-text-secondary hover:text-red-300 cursor-pointer transition-colors"
                            >
                              Clear ({projectGalleryFiles.length})
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div
                          tabIndex={0}
                          onPaste={(e) => {
                            const files = extractImageFilesFromClipboard(e.clipboardData?.items)
                            if (files.length > 0) {
                              e.preventDefault()
                              e.stopPropagation()
                              setProjectGalleryFiles((prev) => [...prev, ...files])
                              toast.success(`Added ${files.length} screenshot(s) to gallery!`)
                            }
                          }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault()
                            const dropped = Array.from(e.dataTransfer.files || []).filter((f) =>
                              f.type.startsWith('image/')
                            )
                            if (dropped.length > 0) {
                              setProjectGalleryFiles((prev) => [...prev, ...dropped])
                              toast.success(`Added ${dropped.length} screenshot(s) to gallery!`)
                            }
                          }}
                          className="p-4 rounded-xl border border-dashed border-white/20 hover:border-accent-cyan/60 focus:border-accent-cyan focus:outline-none bg-background-secondary/30 hover:bg-background-secondary/50 transition-all flex flex-col items-center justify-center gap-2 relative min-h-[96px]"
                        >
                          <Upload className="w-6 h-6 text-accent-cyan" />
                          <span className="text-xs font-medium text-text-secondary text-center">
                            {projectGalleryFiles.length > 0
                              ? `${projectGalleryFiles.length} screenshot(s) queued — click, drop, or Ctrl+V to add more`
                              : 'Click to upload multiple, drag & drop, or press Ctrl+V'}
                          </span>
                          <input
                            type="file"
                            id="projectGalleryFilesInput"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                              if (e.target.files) {
                                setProjectGalleryFiles((prev) => [...prev, ...Array.from(e.target.files!)])
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold text-text-muted uppercase block">
                            And/Or Gallery Image URLs (comma or newline separated)
                          </span>
                          <textarea
                            value={projectForm.galleryUrls}
                            onChange={(e) => setProjectForm({ ...projectForm, galleryUrls: e.target.value })}
                            placeholder="https://example.com/shot1.png, https://example.com/shot2.png"
                            rows={3}
                            className="w-full px-4 py-2.5 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm resize-none"
                          />
                        </div>
                      </div>

                      {galleryPreviewUrls.length > 0 && (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-1">
                          {galleryPreviewUrls.map((item, idx) => (
                            <div
                              key={`${item.name}-${idx}`}
                              className="relative aspect-[16/10] rounded-lg overflow-hidden border border-white/15 bg-black/40 group"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.url}
                                alt={`Gallery screenshot ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setProjectGalleryFiles((prev) => prev.filter((_, i) => i !== idx))
                                }
                                aria-label={`Remove screenshot ${idx + 1}`}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/80 hover:bg-red-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="featuredProj"
                        checked={projectForm.featured}
                        onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
                        className="w-4 h-4 text-primary bg-background-secondary rounded border-white/10 focus:ring-primary focus:ring-offset-background"
                      />
                      <label htmlFor="featuredProj" className="text-sm font-semibold text-text-secondary cursor-pointer">
                        Feature this project on home page banner
                      </label>
                    </div>

                    <div className="pt-2 flex items-center gap-4">
                      <button
                        type="submit"
                        disabled={submittingProject}
                        className="w-full md:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-accent-cyan text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 shadow-md shadow-primary/10 cursor-pointer disabled:opacity-50"
                      >
                        {editingProjectId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {submittingProject ? 'Saving...' : editingProjectId ? 'Update Project' : 'Add Project'}
                      </button>
                      {editingProjectId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProjectId(null)
                            setProjectForm({
                              title: '',
                              subtitle: '',
                              client: '',
                              description: '',
                              whatWeBuilt: '',
                              problem: '',
                              solution: '',
                              imageUrl: '',
                              galleryUrls: '',
                              technologies: '',
                              features: '',
                              liveUrl: '',
                              githubUrl: '',
                              featured: false,
                              category: 'Personal',
                              difficultyLevel: 'Intermediate',
                            })
                            setProjectImageFile(null)
                            setProjectGalleryFiles([])
                          }}
                          className="px-6 py-3 rounded-xl glass border border-white/10 text-text-secondary hover:text-white text-sm font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Existing Projects Management List */}
                <div className="glass p-6 md:p-8 rounded-3xl border border-white/10 space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2 border-b border-white/10 pb-4">
                    <FolderGit2 className="w-6 h-6 text-primary" />
                    Manage Current Projects
                  </h2>
                  <div className="divide-y divide-white/5 space-y-4">
                    {projects.map((proj, index) => (
                      <div key={proj._id || proj.id} className="flex items-center justify-between gap-4 pt-4 first:pt-0">
                        <div className="flex items-center gap-4 min-w-0">
                          {/* Mini Preview */}
                          <div className="w-16 h-10 rounded bg-background-tertiary border border-white/5 overflow-hidden flex-shrink-0 relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={proj.image}
                              alt={proj.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // Fallback image if render error (e.g. invalid url)
                                (e.target as HTMLImageElement).src = 'https://placehold.co/100x60?text=Preview'
                              }}
                            />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-semibold text-text-primary text-sm truncate">{proj.title}</h4>
                            <p className="text-xs text-text-secondary truncate flex items-center gap-2">
                              <span>{proj.category}</span>
                              <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                              <span>{proj.difficultyLevel}</span>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProjectId(proj._id!)
                              setProjectForm({
                                title: proj.title,
                                subtitle: proj.subtitle,
                                client: proj.client || '',
                                description: proj.description,
                                whatWeBuilt: proj.whatWeBuilt || '',
                                problem: proj.problem || '',
                                solution: proj.solution || '',
                                imageUrl: proj.image,
                                galleryUrls: (proj.images || []).join(', '),
                                technologies: proj.technologies.join(', '),
                                features: proj.features.join(', '),
                                liveUrl: proj.liveUrl || '',
                                githubUrl: proj.githubUrl,
                                featured: proj.featured,
                                category: proj.category,
                                difficultyLevel: proj.difficultyLevel,
                              })
                              setProjectGalleryFiles([])
                              const formElement = document.getElementById('projectForm')
                              if (formElement) {
                                formElement.scrollIntoView({ behavior: 'smooth' })
                              }
                            }}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-text-secondary hover:text-white transition-colors cursor-pointer border border-white/5"
                            title="Edit Project"
                          >
                            <Pencil className="w-4.5 h-4.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => handleMoveProject(index, 'up')}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-text-secondary hover:text-white transition-colors cursor-pointer border border-white/5 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move Up"
                          >
                            <ChevronUp className="w-4.5 h-4.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === projects.length - 1}
                            onClick={() => handleMoveProject(index, 'down')}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-text-secondary hover:text-white transition-colors cursor-pointer border border-white/5 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move Down"
                          >
                            <ChevronDown className="w-4.5 h-4.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj._id!)}
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors cursor-pointer border border-red-500/10"
                            title="Delete Project"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* EXPERIENCES TAB */}
            {activeTab === 'experiences' && (
              <div className="space-y-8">
                {/* Form to Add Experience */}
                <div className="glass p-6 md:p-8 rounded-3xl border border-white/10 space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
                    <Briefcase className="w-6 h-6 text-primary" />
                    {editingExpId ? 'Update Work Experience' : 'Add Work Experience'}
                  </h2>
                  <form id="experienceForm" onSubmit={handleAddExperience} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Job / Role Title
                        </label>
                        <input
                          type="text"
                          required
                          value={expForm.title}
                          onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                          placeholder="e.g. Software Engineer Intern"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Company / Organization
                        </label>
                        <input
                          type="text"
                          required
                          value={expForm.company}
                          onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                          placeholder="e.g. Technopedia Soft"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Location City
                        </label>
                        <input
                          type="text"
                          required
                          value={expForm.location}
                          onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                          placeholder="e.g. Noida / Remote"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Work Type
                        </label>
                        <select
                          value={expForm.type}
                          onChange={(e) => setExpForm({ ...expForm, type: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        >
                          <option value="Onsite">Onsite</option>
                          <option value="Remote">Remote</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                          Time Period
                        </label>
                        <input
                          type="text"
                          required
                          value={expForm.period}
                          onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                          placeholder="e.g. Jan 2026 - Feb 2026"
                          className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block flex items-center justify-between">
                        <span>Description Bullet Points (One per line)</span>
                        <span className="text-[10px] text-text-muted lowercase normal-case">
                          Press Enter to create a new point
                        </span>
                      </label>
                      <textarea
                        required
                        value={expForm.description}
                        onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                        placeholder="Built scalable APIs using Node.js...&#10;Reduced load times by 40%..."
                        rows={5}
                        className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm resize-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider block">
                        Technologies Used (comma-separated)
                      </label>
                      <input
                        type="text"
                        required
                        value={expForm.technologies}
                        onChange={(e) => setExpForm({ ...expForm, technologies: e.target.value })}
                        placeholder="Next.js, Node.js, MongoDB, Docker"
                        className="w-full px-4 py-3 rounded-xl bg-background-secondary/50 border border-white/10 text-text-primary focus:outline-none focus:border-primary text-sm"
                      />
                    </div>

                    <div className="pt-2 flex items-center gap-4">
                      <button
                        type="submit"
                        disabled={submittingExp}
                        className="w-full md:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-accent-cyan text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 shadow-md shadow-primary/10 cursor-pointer disabled:opacity-50"
                      >
                        {editingExpId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {submittingExp ? 'Saving...' : editingExpId ? 'Update Experience' : 'Add Experience'}
                      </button>
                      {editingExpId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingExpId(null)
                            setExpForm({
                              title: '',
                              company: '',
                              location: '',
                              type: 'Onsite',
                              period: '',
                              description: '',
                              technologies: '',
                            })
                          }}
                          className="px-6 py-3 rounded-xl glass border border-white/10 text-text-secondary hover:text-white text-sm font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Manage Experiences List */}
                <div className="glass p-6 md:p-8 rounded-3xl border border-white/10 space-y-6">
                  <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2 border-b border-white/10 pb-4">
                    <Briefcase className="w-6 h-6 text-primary" />
                    Manage Current Experience History
                  </h2>
                  <div className="divide-y divide-white/5 space-y-4">
                    {experiences.map((exp) => (
                      <div key={exp._id || exp.id} className="flex items-center justify-between gap-4 pt-4 first:pt-0">
                        <div className="min-w-0">
                          <h4 className="font-semibold text-text-primary text-sm truncate">{exp.title}</h4>
                          <p className="text-xs text-text-secondary truncate">
                            {exp.company} &bull; {exp.period}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExpId(exp._id!)
                              setExpForm({
                                title: exp.title,
                                company: exp.company,
                                location: exp.location,
                                type: exp.type,
                                period: exp.period,
                                description: exp.description.join('\n'),
                                technologies: exp.technologies.join(', '),
                              })
                              const formElement = document.getElementById('experienceForm')
                              if (formElement) {
                                formElement.scrollIntoView({ behavior: 'smooth' })
                              }
                            }}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-text-secondary hover:text-white transition-colors cursor-pointer border border-white/5"
                            title="Edit Experience"
                          >
                            <Pencil className="w-4.5 h-4.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteExperience(exp._id!)}
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors cursor-pointer border border-red-500/10"
                            title="Delete Experience"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
