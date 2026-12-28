import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Experience from '@/models/Experience'
import { isAuthenticated } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await dbConnect()
    const data = await req.json()

    let experience
    if (data._id) {
      experience = await Experience.findByIdAndUpdate(data._id, data, { new: true })
    } else {
      experience = await Experience.create(data)
    }

    return NextResponse.json({ success: true, experience })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
