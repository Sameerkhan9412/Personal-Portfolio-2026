'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, ExternalLink, Github, CheckCircle2 } from 'lucide-react'
import type { ProjectData } from '@/context/PortfolioContext'
import { cn } from '@/lib/utils'

interface ProjectModalProps {
  project: ProjectData | null
  onClose: () => void
}

type TabKey = 'built' | 'problem' | 'solution' | 'features'

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [activeTab, setActiveTab] = useState<TabKey>('built')

  const galleryImages = useMemo(() => {
    if (!project) return []
    return Array.from(new Set([project.image, ...(project.images || [])].filter(Boolean)))
  }, [project])

  const tabs = useMemo(() => {
    if (!project) return []
    const list: { key: TabKey; label: string }[] = [{ key: 'built', label: 'What I Built' }]
    if (project.problem?.trim()) {
      list.push({ key: 'problem', label: 'The Problem' })
    }
    if (project.solution?.trim()) {
      list.push({ key: 'solution', label: 'The Solution' })
    }
    if (project.features?.length) {
      list.push({ key: 'features', label: 'Key Features' })
    }
    return list
  }, [project])

  useEffect(() => {
    setActiveImageIdx(0)
    setActiveTab('built')
  }, [project])

  useEffect(() => {
    if (!project) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)
      } else if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [project, galleryImages.length, onClose])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            data-lenis-prevent
            className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0a0f1c] border border-white/10 shadow-2xl shadow-black/80"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-white/10 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-widest text-accent-cyan mb-1.5">
                  {project.category}, {project.difficultyLevel} / CASE STUDY
                </p>
                <h3
                  id="project-modal-title"
                  className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-white leading-tight"
                >
                  {project.title}
                </h3>
                {(project.client || project.subtitle) && (
                  <p className="text-xs sm:text-sm text-text-secondary mt-1">
                    {project.client ? `Client: ${project.client}` : project.subtitle}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-text-secondary hover:text-white transition-colors flex-shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Image Carousel + Thumbnails */}
              <div className="lg:col-span-6 space-y-4">
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-black/50 border border-white/10 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={galleryImages[activeImageIdx] || project.image}
                    alt={`${project.title} preview ${activeImageIdx + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {galleryImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
                        }
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 flex items-center justify-center text-white transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 flex items-center justify-center text-white transition-all cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm border border-white/10 text-xs font-medium text-white">
                    {activeImageIdx + 1} / {galleryImages.length}
                  </span>
                </div>

                {/* Thumbnail Strip */}
                {galleryImages.length > 0 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-2 gallery-scrollbar">
                    {galleryImages.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`View screenshot ${idx + 1}`}
                        className={cn(
                          'relative flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden transition-all cursor-pointer bg-black/40',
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
                )}
              </div>

              {/* Right Column: Tabs + Details + Tech + Actions */}
              <div className="lg:col-span-6 flex flex-col">
                {/* Tab Bar */}
                <div className="flex items-center gap-6 border-b border-white/10 mb-5 overflow-x-auto no-scrollbar">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        'pb-3 text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer',
                        activeTab === tab.key
                          ? 'text-white font-semibold border-accent-cyan'
                          : 'text-text-secondary hover:text-white font-medium border-transparent'
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="min-h-[140px] mb-6 text-sm sm:text-[15px] text-text-secondary leading-relaxed">
                  {activeTab === 'built' && (
                    <p className="whitespace-pre-line">{project.description}</p>
                  )}

                  {activeTab === 'problem' && project.problem && (
                    <p className="whitespace-pre-line">{project.problem}</p>
                  )}

                  {activeTab === 'solution' && project.solution && (
                    <p className="whitespace-pre-line">{project.solution}</p>
                  )}

                  {activeTab === 'features' && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {project.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-text-secondary">
                          <CheckCircle2 className="w-4 h-4 text-accent-cyan flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Technologies Leveraged */}
                <div className="mb-7">
                  <h4 className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-3">
                    Technologies Leveraged
                  </h4>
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 mt-auto">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-cyan-500/20"
                    >
                      Launch Project Link
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/15 hover:border-accent-cyan/40 text-accent-cyan font-semibold text-sm transition-all',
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
