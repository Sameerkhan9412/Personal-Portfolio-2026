import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import PersonalInfo from '@/models/PersonalInfo'
import { isAuthenticated } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    if (!(await isAuthenticated())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await dbConnect()
    const data = await req.json()

    let info = await PersonalInfo.findOne()
    if (info) {
      info = await PersonalInfo.findByIdAndUpdate(info._id, data, { new: true })
    } else {
      info = await PersonalInfo.create(data)
    }

    return NextResponse.json({ success: true, personalInfo: info })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
