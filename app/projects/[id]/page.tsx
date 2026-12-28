'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Maximize2,
  X,
  CheckCircle2,
  Layers,
  Sparkles,
  Wrench,
  AlertCircle,
  Lightbulb,
} from 'lucide-react'
import { usePortfolio, type ProjectData } from '@/context/PortfolioContext'
import RichText from '@/components/RichText'
import { getProjectTagMeta } from '@/lib/projectTags'
import { cn } from '@/lib/utils'

type DetailTab = 'built' | 'problem' | 'solution' | 'features'

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>()
  const projectId = params?.id
  const { projects, loading } = usePortfolio()

  const [fetchedProject, setFetchedProject] = useState<ProjectData | null>(null)
  const [fetchError, setFetchError] = useState(false)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [activeTab, setActiveTab] = useState<DetailTab>('built')
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false)

  const contextProject = useMemo(() => {
    if (!projectId) return null
    return projects.find((p) => p._id === projectId || String(p.id) === projectId) || null
  }, [projects, projectId])

  useEffect(() => {
    if (contextProject || !projectId) return
    let active = true
    const loadProject = async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}`)
        if (res.ok) {
          const data = await res.json()
          if (active) setFetchedProject(data)
        } else if (!loading && active) {
          setFetchError(true)
        }
      } catch {
        if (!loading && active) setFetchError(true)
      }
    }
    loadProject()
    return () => {
      active = false
    }
  }, [contextProject, projectId, loading])

  const project = contextProject || fetchedProject

  const galleryImages = useMemo(() => {
    if (!project) return []
    return Array.from(new Set([project.image, ...(project.images || [])].filter(Boolean)))
  }, [project])

  const tabs = useMemo(() => {
    if (!project) return []
    const list: { key: DetailTab; label: string; icon: any }[] = [
      { key: 'built', label: 'What We Built', icon: Wrench },
    ]
    if (project.problem?.trim()) {
      list.push({ key: 'problem', label: 'The Problem', icon: AlertCircle })
    }
    if (project.solution?.trim()) {
      list.push({ key: 'solution', label: 'Our Solution', icon: Lightbulb })
    }
    if (project.features?.length) {
      list.push({ key: 'features', label: 'Key Features', icon: Sparkles })
    }
    return list
  }, [project])

  useEffect(() => {
    setActiveImageIdx(0)
    setActiveTab('built')
  }, [project?._id, project?.id])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreenOpen) {
        setIsFullscreenOpen(false)
      } else if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)
      } else if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isFullscreenOpen, galleryImages.length])

  useEffect(() => {
    if (!isFullscreenOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isFullscreenOpen])

  if (!project && (loading || !fetchError)) {
    return (
      <div className="min-h-screen bg-background text-text-primary flex flex-col items-center justify-center gap-4 pt-20">
        <div className="w-10 h-10 border-4 border-accent-cyan border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-text-secondary">Loading project details...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background text-text-primary flex flex-col items-center justify-center gap-4 px-4 text-center pt-20">
        <h1 className="text-3xl font-display font-bold">Project Not Found</h1>
        <p className="text-text-secondary max-w-md">
          The project you are looking for does not exist or may have been removed.
        </p>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-primary to-accent-cyan text-white font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse All Projects
        </Link>
      </div>
    )
  }

  const tagMeta = getProjectTagMeta(project.category)
  const activeImage = galleryImages[activeImageIdx] || project.image

  return (
    <div className="min-h-screen bg-background text-text-primary pt-28 pb-24 relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-10 left-10 w-[450px] h-[450px] bg-accent-cyan/5 rounded-full blur-[140px]" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-6xl">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 text-sm text-text-secondary hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Projects
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider', tagMeta.pillClass)}>
              {tagMeta.label}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-accent-purple">
              {project.difficultyLevel}
            </span>
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="mb-10">
          {project.client && (
            <p className="text-xs font-bold uppercase tracking-widest text-accent-cyan mb-2">
              CLIENT: {project.client}
            </p>
          )}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white leading-tight mb-3">
            {project.title}
          </h1>
          <p className="text-base sm:text-lg text-text-secondary max-w-3xl">
            {project.subtitle}
          </p>
        </div>

        {/* Main 2-Column Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-12">
          {/* Left Column: Image Slider + Full Screenshot Button */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#070b14] border border-white/10 shadow-2xl group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage}
                alt={`${project.title} screenshot ${activeImageIdx + 1}`}
                className="w-full h-full object-cover"
              />

              {/* Full Screenshot Button */}
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(true)}
                className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/75 hover:bg-black/90 backdrop-blur-md border border-white/15 hover:border-accent-cyan/60 text-xs font-semibold text-white transition-all cursor-pointer shadow-lg"
              >
                <Maximize2 className="w-3.5 h-3.5 text-accent-cyan" />
                Full Screenshot
              </button>

              {/* Slider Prev / Next Controls */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                    }
                    aria-label="Previous screenshot"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)}
                    aria-label="Next screenshot"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Counter Badge */}
              <span className="absolute bottom-3.5 right-3.5 px-3 py-1 rounded-md bg-black/75 backdrop-blur-sm border border-white/10 text-xs font-medium text-white">
                {activeImageIdx + 1} / {galleryImages.length}
              </span>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex gap-2.5 overflow-x-auto pb-2 gallery-scrollbar flex-1">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`Select screenshot ${idx + 1}`}
                    className={cn(
                      'relative flex-shrink-0 w-24 h-16 rounded-xl overflow-hidden transition-all cursor-pointer bg-black/40',
                      idx === activeImageIdx
                        ? 'border-2 border-accent-cyan ring-2 ring-accent-cyan/25 opacity-100'
                        : 'border border-white/10 opacity-60 hover:opacity-100'
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={`${project.title} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Overview, Tech Stack & Links */}
          <div className="lg:col-span-5 flex flex-col gap-6 p-6 sm:p-7 rounded-2xl bg-[#0d121f]/90 border border-white/10">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-accent-cyan mb-3">
                Project Overview
              </h2>
              <RichText content={project.description} className="text-sm sm:text-[15px]" />
            </div>

            {/* Tech Stack Used */}
            <div className="border-t border-white/10 pt-5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-accent-cyan" />
                Tech Stack Used
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 rounded-md bg-white/[0.06] border border-white/10 text-xs font-medium text-text-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Links */}
            <div className="border-t border-white/10 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-cyan-500/20"
                >
                  Live Project
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 hover:border-accent-cyan/40 text-accent-cyan font-semibold text-sm transition-all',
                    !project.liveUrl && 'sm:col-span-2'
                  )}
                >
                  <Github className="w-4 h-4" />
                  Source Code
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Case Study Tabs: What We Built, Problem, Solution, Key Features */}
        <div className="rounded-2xl bg-[#0d121f]/90 border border-white/10 p-6 sm:p-8">
          <div className="flex items-center gap-6 border-b border-white/10 mb-6 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'pb-3.5 text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2',
                    activeTab === tab.key
                      ? 'text-white font-semibold border-accent-cyan'
                      : 'text-text-secondary hover:text-white font-medium border-transparent'
                  )}
                >
                  <Icon className="w-4 h-4 text-accent-cyan" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="text-sm sm:text-base leading-relaxed">
            {activeTab === 'built' && (
              <RichText content={project.whatWeBuilt?.trim() ? project.whatWeBuilt : project.description} />
            )}

            {activeTab === 'problem' && project.problem && <RichText content={project.problem} />}

            {activeTab === 'solution' && project.solution && <RichText content={project.solution} />}

            {activeTab === 'features' && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {project.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/5 text-text-secondary"
                  >
                    <CheckCircle2 className="w-4 h-4 text-accent-cyan flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Full Screenshot Lightbox Modal */}
      {isFullscreenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screenshot preview"
          className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setIsFullscreenOpen(false)}
        >
          <div
            className="w-full max-w-7xl flex items-center justify-between gap-4 mb-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-sm text-text-secondary">
              <span className="text-white font-semibold">{project.title}</span> — Screenshot {activeImageIdx + 1} of{' '}
              {galleryImages.length}
            </div>
            <div className="flex items-center gap-3">
              <a
                href={activeImage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
              >
                Open Raw Image
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(false)}
                aria-label="Close full screenshot"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 w-full max-w-7xl flex items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt={`${project.title} full screenshot ${activeImageIdx + 1}`}
              className="max-w-full max-h-[82vh] w-auto h-auto object-contain rounded-xl border border-white/10 shadow-2xl"
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                  }
                  aria-label="Previous full screenshot"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)}
                  aria-label="Next full screenshot"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
