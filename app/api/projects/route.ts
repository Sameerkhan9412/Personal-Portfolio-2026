import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Project from '@/models/Project'
import { isAuthenticated } from '@/lib/auth'
import { uploadToCloudinary } from '@/lib/cloudinary'

export async function POST(req: NextRequest) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await dbConnect()
    const formData = await req.formData()

    const title = formData.get('title') as string
    const subtitle = formData.get('subtitle') as string
    const client = (formData.get('client') as string) || ''
    const description = formData.get('description') as string
    const whatWeBuilt = (formData.get('whatWeBuilt') as string) || ''
    const problem = (formData.get('problem') as string) || ''
    const solution = (formData.get('solution') as string) || ''
    const liveUrl = formData.get('liveUrl') as string
    const githubUrl = formData.get('githubUrl') as string
    const featured = formData.get('featured') === 'true'
    const category = formData.get('category') as any
    const difficultyLevel = formData.get('difficultyLevel') as any

    const technologiesRaw = formData.get('technologies') as string
    const featuresRaw = formData.get('features') as string
    const galleryUrlsRaw = (formData.get('galleryUrls') as string) || ''

    const technologies = technologiesRaw
      ? technologiesRaw
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : []
    const features = featuresRaw
      ? featuresRaw
          .split(',')
          .map((f) => f.trim())
          .filter(Boolean)
      : []

    let imageUrl = (formData.get('imageUrl') as string) || ''
    const imageFile = formData.get('imageFile') as File | null

    if (imageFile && imageFile.size > 0) {
      const arrayBuffer = await imageFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)

      const uploadResult = await uploadToCloudinary(buffer, 'portfolio/projects')
      imageUrl = uploadResult.secure_url
    }

    if (!imageUrl) {
      return NextResponse.json({ error: 'Project image is required' }, { status: 400 })
    }

    const parsedGalleryUrls = galleryUrlsRaw
      ? galleryUrlsRaw
          .split(/[\n,]/)
          .map((url) => url.trim())
          .filter(Boolean)
      : []

    const galleryFiles = formData.getAll('galleryFiles') as File[]
    const uploadedGalleryUrls: string[] = []
    for (const file of galleryFiles) {
      if (file && file.size > 0) {
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)
        const uploadResult = await uploadToCloudinary(buffer, 'portfolio/projects')
        uploadedGalleryUrls.push(uploadResult.secure_url)
      }
    }

    const images = Array.from(new Set([...parsedGalleryUrls, ...uploadedGalleryUrls]))

    const projectData = {
      title,
      subtitle,
      client,
      description,
      whatWeBuilt,
      problem,
      solution,
      image: imageUrl,
      images,
      technologies,
      features,
      liveUrl,
      githubUrl,
      featured,
      category,
      difficultyLevel,
    }

    const projectId = formData.get('_id') as string

    let project
    if (projectId) {
      project = await Project.findByIdAndUpdate(projectId, projectData, { new: true })
    } else {
      const maxOrderProject = await Project.findOne().sort({ order: -1 })
      const nextOrder = maxOrderProject ? maxOrderProject.order + 1 : 0
      project = await Project.create({ ...projectData, order: nextOrder })
    }

    return NextResponse.json({ success: true, project })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
export async function GET() {
  try {
    await dbConnect()
    const projects = await Project.find().sort({ order: 1, createdAt: -1 })
    return NextResponse.json(projects)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
