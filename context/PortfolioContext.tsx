'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  personalInfo as defaultPersonalInfo,
  experiences as defaultExperiences,
  projects as defaultProjects,
} from '@/lib/data'

interface PersonalInfoData {
  name: string
  title: string
  email: string
  phone: string
  location: string
  linkedin: string
  github: string
  portfolio: string
  resume: string
}

interface ExperienceData {
  _id?: string
  id?: number
  title: string
  company: string
  location: string
  type: string
  period: string
  description: string[]
  technologies: string[]
}

export interface ProjectData {
  _id?: string
  id?: number
  title: string
  subtitle: string
  client?: string
  description: string
  whatWeBuilt?: string
  problem?: string
  solution?: string
  image: string
  images?: string[]
  technologies: string[]
  features: string[]
  liveUrl?: string
  githubUrl: string
  featured: boolean
  category: 'Company Project' | 'Work Project' | 'Freelance' | 'Personal'
  difficultyLevel: 'Beginner' | 'Intermediate' | 'Advanced'
}

interface PortfolioContextType {
  personalInfo: PersonalInfoData
  experiences: ExperienceData[]
  projects: ProjectData[]
  loading: boolean
  refreshData: () => Promise<void>
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined)

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [personalInfo, setPersonalInfo] = useState<PersonalInfoData>(defaultPersonalInfo)

  const transformedDefaultProjects = defaultProjects.map((p) => ({
    ...p,
    image: p.image && typeof p.image === 'object' && 'src' in p.image ? (p.image as any).src : String(p.image),
    category: (p as any).category || 'Personal',
    difficultyLevel: (p as any).difficultyLevel || 'Advanced',
  })) as unknown as ProjectData[]

  const [experiences, setExperiences] = useState<ExperienceData[]>(defaultExperiences)
  const [projects, setProjects] = useState<ProjectData[]>(transformedDefaultProjects)
  const [loading, setLoading] = useState(true)

  const refreshData = async () => {
    try {
      const res = await fetch('/api/portfolio-data')
      if (res.ok) {
        const data = await res.json()
        if (data.personalInfo) setPersonalInfo(data.personalInfo)
        if (data.experiences) setExperiences(data.experiences)
        if (data.projects) setProjects(data.projects)
      }
    } catch (err) {
      console.error('Failed to fetch portfolio data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshData()
  }, [])

  return (
    <PortfolioContext.Provider value={{ personalInfo, experiences, projects, loading, refreshData }}>
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  const context = useContext(PortfolioContext)
  if (context === undefined) {
    throw new Error('usePortfolio must be used within a PortfolioProvider')
  }
  return context
}
