'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, Building2, Calendar, MapPin } from 'lucide-react'
import { usePortfolio } from '@/context/PortfolioContext'

export default function ExperiencePage() {
  const { experiences, loading } = usePortfolio()

  return (
    <div className="min-h-screen bg-background text-text-primary pt-28 pb-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-accent-purple/5 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-text-secondary hover:text-white border border-white/10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-accent-cyan mb-4">
            <Building2 className="w-4 h-4" />
            Complete Work History
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
            Professional <span className="gradient-text">Experience</span>
          </h1>
          <p className="text-base md:text-lg text-text-secondary">
            Every role, internship, and engineering contribution across my software development journey
          </p>
        </div>

        {/* Timeline */}
        {loading && experiences.length === 0 ? (
          <div className="max-w-4xl mx-auto space-y-8">
            {[1, 2].map((i) => (
              <div key={i} className="h-56 rounded-2xl bg-[#0d121f]/70 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary via-accent-cyan to-accent-purple" />

            {experiences.map((exp, index) => {
              const expColor = (exp as any).color || 'from-primary to-accent-cyan'
              return (
                <motion.div
                  key={exp._id || exp.id}
                  className={`relative flex flex-col md:flex-row gap-8 mb-12 ${
                    index % 2 === 0 ? 'md:flex-row-reverse' : ''
                  }`}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: Math.min(index * 0.1, 0.4) }}
                >
                  <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-gradient-to-r from-primary to-accent-cyan ring-4 ring-background z-10" />

                  <div className={`md:w-[calc(50%-2rem)] ${index % 2 === 0 ? 'md:pr-8' : 'md:pl-8'} pl-16 md:pl-0`}>
                    <div className="group relative p-6 rounded-2xl glass border border-white/10 hover:border-primary/40 transition-all">
                      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${expColor} opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none`} />

                      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                        <div>
                          <h2 className="text-xl font-bold text-text-primary group-hover:text-primary transition-colors">
                            {exp.title}
                          </h2>
                          <p className={`text-lg font-medium bg-gradient-to-r ${expColor} bg-clip-text text-transparent`}>
                            {exp.company}
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full glass text-xs font-medium text-text-secondary">
                          {exp.type}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-text-muted">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {exp.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {exp.period}
                        </span>
                      </div>

                      <ul className="space-y-2 mb-4">
                        {exp.description.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-text-secondary text-sm">
                            <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${expColor} mt-2 flex-shrink-0`} />
                            {item}
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap gap-2">
                        {exp.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-3 py-1 rounded-full bg-background-tertiary text-xs font-medium text-text-secondary"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`hidden md:flex md:w-[calc(50%-2rem)] items-center ${
                      index % 2 === 0 ? 'justify-start pl-8' : 'justify-end pr-8'
                    }`}
                  >
                    <div className={`px-4 py-2 rounded-full bg-gradient-to-r ${expColor} text-white text-sm font-medium`}>
                      {exp.period}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
