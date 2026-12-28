import mongoose, { Schema, Document } from 'mongoose'

export interface IExperience extends Document {
  title: string
  company: string
  location: string
  type: string
  period: string
  description: string[]
  technologies: string[]
  createdAt: Date
}

const ExperienceSchema = new Schema<IExperience>({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, required: true },
  period: { type: String, required: true },
  description: { type: [String], required: true },
  technologies: { type: [String], required: true },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.models.Experience || mongoose.model<IExperience>('Experience', ExperienceSchema)
