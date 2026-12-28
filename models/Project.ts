import mongoose, { Schema, Document } from 'mongoose'

export interface IProject extends Document {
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
  order: number
  createdAt: Date
}

const ProjectSchema = new Schema<IProject>({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  client: { type: String },
  description: { type: String, required: true },
  whatWeBuilt: { type: String },
  problem: { type: String },
  solution: { type: String },
  image: { type: String, required: true },
  images: { type: [String], default: [] },
  technologies: { type: [String], required: true },
  features: { type: [String], required: true },
  liveUrl: { type: String },
  githubUrl: { type: String, required: true },
  featured: { type: Boolean, default: false },
  category: {
    type: String,
    enum: ['Company Project', 'Work Project', 'Freelance', 'Personal'],
    required: true,
  },
  difficultyLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true,
  },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema)
