'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { ProjectData } from '@/context/PortfolioContext'
import { getProjectTagMeta } from '@/lib/projectTags'
import { cn } from '@/lib/utils'

interface ProjectCardProps {
  project: ProjectData
  index?: number
  animateInView?: boolean
}

function stripFormatting(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export default function ProjectCard({ project, index = 0, animateInView = true }: ProjectCardProps) {
  const projectId = project._id || String(project.id)
  const tagMeta = getProjectTagMeta(project.category)
  const shortDesc = stripFormatting(project.description || project.subtitle)

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={animateInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: Math.min(index * 0.08, 0.45) }}
      className="h-full"
    >
      <Link
        href={`/projects/${projectId}`}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="pointer"
        className="group relative flex flex-col h-full text-left rounded-2xl bg-[#0d121f]/90 backdrop-blur-xl border border-white/10 hover:border-accent-cyan/40 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-cyan-500/10"
      >
        {/* Card Image Header */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#070b14]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d121f]/85 via-transparent to-transparent" />

          {/* Top-Left Category Tag */}
          <span
            className={cn(
              'absolute top-3.5 left-3.5 z-10 px-3 py-1 rounded-full border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider shadow-lg backdrop-blur-sm',
              tagMeta.badgeClass
            )}
          >
            {tagMeta.label}
          </span>

          {/* Top-Right Open Indicator */}
          <span className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-black/50 border border-white/15 flex items-center justify-center text-white/80 group-hover:text-accent-cyan group-hover:border-accent-cyan/50 transition-colors">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>

        {/* Card Body */}
        <div className="p-6 flex flex-col flex-1 w-full">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-1.5 line-clamp-1">
            {project.client ? `CLIENT: ${project.client}` : project.subtitle}
          </p>

          <h3 className="text-lg sm:text-xl font-display font-bold text-white group-hover:text-accent-cyan transition-colors duration-300 leading-snug mb-2.5 line-clamp-2">
            {project.title}
          </h3>

          <p className="text-sm text-text-secondary leading-relaxed line-clamp-2 mb-5">
            {shortDesc}
          </p>

          {/* Divider & Tech Stack */}
          <div className="border-t border-white/10 mt-auto pt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 6).map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-text-secondary"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 6 && (
              <span className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-text-muted">
                +{project.technologies.length - 6}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
