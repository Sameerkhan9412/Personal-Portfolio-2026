// components/sections/Projects.tsx
'use client'

import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { ExternalLink, Github, Sparkles } from 'lucide-react'
import { usePortfolio, type ProjectData } from '@/context/PortfolioContext'
import ProjectModal from './ProjectModal'

export default function Projects() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: true, margin: '-100px' })
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null)
  const { projects } = usePortfolio()

  return (
    <section id="projects" className="py-24 lg:py-32 relative overflow-hidden bg-background-secondary/30">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent-purple/5 rounded-full blur-[120px]" />
      </div>

      <div ref={containerRef} className="container mx-auto px-4 md:px-6 relative">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <motion.span
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-accent-green mb-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
          >
            <Sparkles className="w-4 h-4" />
            Featured Projects
          </motion.span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6">
            <span className="text-text-primary">Things I&apos;ve </span>
            <span className="gradient-text">Built</span>
          </h2>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            A selection of projects that showcase my skills and passion for development
          </p>
        </motion.div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {projects.map((project, index) => (
            <motion.button
              type="button"
              key={project._id || project.id}
              onClick={() => setSelectedProject(project)}
              data-cursor="pointer"
              className="group relative flex flex-col text-left rounded-2xl bg-[#0d121f]/90 backdrop-blur-xl border border-white/10 hover:border-accent-cyan/40 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-cyan-500/10 cursor-pointer"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: Math.min(index * 0.1, 0.5) }}
            >
              {/* Card Image Header */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#070b14]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d121f]/80 via-transparent to-transparent" />

                {/* Top-Left Category Badge */}
                <span className="absolute top-3.5 left-3.5 z-10 px-3 py-1 rounded-full bg-[#1d6ef2] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider shadow-lg">
                  {project.category}, {project.difficultyLevel}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-6 flex flex-col flex-1 w-full">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2 line-clamp-1">
                  {project.client ? `CLIENT: ${project.client}` : project.subtitle}
                </p>

                <h3 className="text-lg sm:text-xl font-display font-bold text-white group-hover:text-accent-cyan transition-colors duration-300 leading-snug mb-5 line-clamp-2">
                  {project.title}
                </h3>

                {/* Divider & Tech Stack */}
                <div className="border-t border-white/10 mt-auto pt-4 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-text-secondary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* View More */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <a
            href="https://github.com/sameerkhan9412"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-primary/50 text-primary font-medium hover:bg-primary hover:text-white transition-all"
          >
            <Github className="w-5 h-5" />
            View More on GitHub
            <ExternalLink className="w-4 h-4" />
          </a>
        </motion.div>
      </div>

      {/* Case Study Detail Modal */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  )
}
