import mongoose, { Schema, Document } from 'mongoose'

export interface IPersonalInfo extends Document {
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

const PersonalInfoSchema = new Schema<IPersonalInfo>({
  name: { type: String, required: true },
  title: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  location: { type: String, required: true },
  linkedin: { type: String, required: true },
  github: { type: String, required: true },
  portfolio: { type: String, required: true },
  resume: { type: String, required: true },
})

export default mongoose.models.PersonalInfo || mongoose.model<IPersonalInfo>('PersonalInfo', PersonalInfoSchema)
