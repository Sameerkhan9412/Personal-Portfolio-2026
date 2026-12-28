'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, FolderGit2, Search, Sparkles } from 'lucide-react'
import { usePortfolio } from '@/context/PortfolioContext'
import ProjectCard from '@/components/ProjectCard'
import { normalizeCategoryGroup } from '@/lib/projectTags'
import { cn } from '@/lib/utils'

type FilterKey = 'all' | 'work' | 'freelance' | 'personal'

export default function ProjectsPage() {
  const { projects, loading } = usePortfolio()
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const counts = useMemo(() => {
    const map = { all: projects.length, work: 0, freelance: 0, personal: 0 }
    projects.forEach((p) => {
      const group = normalizeCategoryGroup(p.category)
      map[group] += 1
    })
    return map
  }, [projects])

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesFilter =
        activeFilter === 'all' || normalizeCategoryGroup(p.category) === activeFilter
      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      return matchesFilter && matchesSearch
    })
  }, [projects, activeFilter, searchQuery])

  const filterOptions: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: 'All Projects', count: counts.all },
    { key: 'work', label: 'Work Projects', count: counts.work },
    { key: 'freelance', label: 'Freelance Projects', count: counts.freelance },
    { key: 'personal', label: 'Personal Projects', count: counts.personal },
  ]

  return (
    <div className="min-h-screen bg-background text-text-primary pt-28 pb-24 relative overflow-hidden">
      {/* Ambient Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-20 left-0 w-[400px] h-[400px] bg-accent-cyan/5 rounded-full blur-[140px]" />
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
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-accent-green mb-4">
            <Sparkles className="w-4 h-4" />
            Complete Portfolio
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4">
            All <span className="gradient-text">Projects</span>
          </h1>
          <p className="text-text-secondary text-base md:text-lg">
            Explore all work, freelance, and personal projects. Click any project to view its full case study, screenshot slider, and architecture details in a new window.
          </p>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap items-center gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setActiveFilter(option.key)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer flex items-center gap-2',
                  activeFilter === option.key
                    ? 'bg-gradient-to-r from-primary to-accent-cyan text-white border-transparent shadow-lg shadow-primary/20'
                    : 'glass border-white/10 text-text-secondary hover:text-white hover:border-white/25'
                )}
              >
                <span>{option.label}</span>
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs',
                    activeFilter === option.key ? 'bg-white/20 text-white' : 'bg-white/5 text-text-muted'
                  )}
                >
                  {option.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or tech..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#0d121f]/90 border border-white/10 text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-accent-cyan"
            />
          </div>
        </div>

        {/* Grid */}
        {loading && projects.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 rounded-2xl bg-[#0d121f]/70 border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 rounded-2xl glass border border-white/10">
            <FolderGit2 className="w-12 h-12 text-text-muted mx-auto mb-3" />
            <h3 className="text-xl font-display font-semibold text-white mb-2">No matching projects</h3>
            <p className="text-sm text-text-secondary">
              Try clearing your search or selecting another project category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project._id || project.id}
                project={project}
                index={index}
                animateInView={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
