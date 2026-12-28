// components/sections/Projects.tsx
'use client'

import { useMemo, useRef } from 'react'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import { ArrowRight, ExternalLink, Github, Sparkles } from 'lucide-react'
import { usePortfolio } from '@/context/PortfolioContext'
import ProjectCard from '@/components/ProjectCard'

const HOMEPAGE_PROJECT_LIMIT = 3

export default function Projects() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: true, margin: '-100px' })
  const { projects } = usePortfolio()

  const displayedProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured)
    const rest = projects.filter((p) => !p.featured)
    return [...featured, ...rest].slice(0, HOMEPAGE_PROJECT_LIMIT)
  }, [projects])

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
          {displayedProjects.map((project, index) => (
            <ProjectCard
              key={project._id || project.id}
              project={project}
              index={index}
              animateInView={isInView}
            />
          ))}
        </div>

        {/* Show More / GitHub CTAs */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-4 mt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-primary to-accent-cyan text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
          >
            Show More Projects
            <ArrowRight className="w-4 h-4" />
          </Link>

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
    </section>
  )
}
