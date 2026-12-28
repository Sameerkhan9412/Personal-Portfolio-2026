import { NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import PersonalInfo from '@/models/PersonalInfo'
import Experience from '@/models/Experience'
import Project from '@/models/Project'

export async function GET() {
  try {
    await dbConnect()

    // 1. Personal Info
    let info = await PersonalInfo.findOne()
    if (!info) {
      info = await PersonalInfo.create({
        name: 'Sameer',
        title: 'Full Stack Developer',
        email: 'sameerkhan.cse1@gmail.com',
        phone: '+919412803911',
        location: 'Noida, Uttar Pradesh, India',
        linkedin: 'https://www.linkedin.com/in/sameerkhn/',
        github: 'https://github.com/sameerkhan9412',
        portfolio: 'https://portfoliobysameer.vercel.app',
        resume: 'https://drive.google.com/file/d/1_Ky8_5W-IkpzoDCGfBNu1sVPCalUOtab/view?usp=sharing',
      })
    }

    // 2. Experiences
    let experiences = await Experience.find().sort({ createdAt: 1 })
    if (experiences.length === 0) {
      const defaultExps = [
        {
          title: 'Software Engineer Intern',
          company: 'Technopedia Soft',
          location: 'Greater Noida',
          type: 'Onsite',
          period: 'Jan 2026 - Feb 2026',
          description: [
            'Built a scalable healthcare platform with Next.js frontend and Node.js backend supporting appointment scheduling and e-pharmacy services.',
            'Architected secure backend modules including authentication, authorization, and protected APIs.',
            'Engineered a doctor wallet module with commission calculation, transaction history, and controlled payout management.',
            'Integrated secure payment workflows and optimized database queries for high-performance transaction handling.',
            'Collaborated directly with clients to gather requirements and translate business workflows into scalable technical solutions.',
          ],
          technologies: ['Next.js', 'Node.js', 'MongoDB', 'JWT', 'Payment Gateway'],
        },
        {
          title: 'Junior Software Engineer Intern',
          company: 'Sofyrus Technologies',
          location: 'Aligarh',
          type: 'Onsite',
          period: 'Sep 2025 - Dec 2025',
          description: [
            'Contributed to 3 production-level projects, including migrating a healthcare admin dashboard from ToolJet to React.js.',
            'Developed and optimized features using React.js, Next.js, Node.js, and TypeScript.',
            'Hands-on experience in API integration, Docker, debugging, and CI/CD pipelines.',
            'Collaborated with stakeholders and cross-functional teams using Swagger and GitHub.',
          ],
          technologies: ['React.js', 'Next.js', 'TypeScript', 'Docker', 'CI/CD', '.NET'],
        },
        {
          title: 'Full Stack Web Developer Intern',
          company: 'Digiworld 360 Solutions',
          location: 'Aligarh',
          type: 'Onsite',
          period: 'Jan 2025 - June 2025',
          description: [
            'Developed and maintained MERN stack applications for multiple client-based projects.',
            'Built scalable frontend interfaces using React.js and robust backend APIs with Node.js, Express.js, and MongoDB.',
            'Collaborated with clients and internal teams to deliver features and deploy production-ready solutions.',
          ],
          technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST API'],
        },
      ]
      experiences = await Experience.insertMany(defaultExps)
    }

    // 3. Projects
    let projects = await Project.find().sort({ order: 1, createdAt: 1 })
    if (projects.length === 0) {
      const defaultProjs = [
        {
          title: 'The Codeway',
          subtitle: 'Interactive Coding & Practice Platform',
          description:
            'Full-stack interactive coding platform built with **React.js**, **Node.js**, and **Judge0 API**, featuring *real-time code execution*, AI-based interview simulation, DSA Visualizer, coding contests, and a doubt forum.',
          whatWeBuilt:
            'Designed and engineered an end-to-end competitive programming and learning platform supporting **multi-language code execution**, *interactive DSA visualizations*, live coding contests with leaderboards, and AI-assisted interview & doubt resolution.',
          image: '/projects/codeway.png',
          technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Redis', 'Judge0 API', 'OpenAI API'],
          features: [
            'Real-time code execution with Judge0',
            'AI-based interview simulation',
            'DSA Visualizer for learning',
            'Coding contests & leaderboards',
            'Doubt forum with AI assistance',
            'Role-based dashboards',
            'Multi-language support',
            'Payment gateway integration',
          ],
          liveUrl: 'https://the-codeway.vercel.app/',
          githubUrl: 'https://github.com/Sameerkhan9412/The-Codeway',
          featured: true,
          category: 'Personal',
          difficultyLevel: 'Advanced',
          order: 0,
        },
        {
          title: 'The StudyByte',
          subtitle: 'Full Stack Online EdTech Platform',
          description:
            'Scalable EdTech platform with **role-based dashboards** for instructors and students, **Razorpay** checkout integration, and *JWT + OTP authentication*, tested across 100+ mock users.',
          whatWeBuilt:
            'Built a complete online learning marketplace with **instructor course creation**, *student progress tracking*, Razorpay payment workflows, earnings analytics, and automated transactional email notifications.',
          image: '/projects/studybyte.png',
          technologies: ['React', 'Redux Toolkit', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Razorpay'],
          features: [
            'Role-based dashboards',
            'OTP verification & JWT auth',
            'Email-based password reset',
            'Course management system',
            'Earnings tracking',
            'Razorpay payment integration',
            'Automated email notifications',
            'Progress tracking',
          ],
          liveUrl: 'https://studybyte.vercel.app/',
          githubUrl: 'https://github.com/Sameerkhan9412/StudyByte',
          featured: true,
          category: 'Personal',
          difficultyLevel: 'Advanced',
          order: 1,
        },
        {
          title: 'Video Streaming Platform',
          subtitle: 'YouTube-like Web Application',
          description:
            'Responsive video streaming web app powered by **React.js** and **Redux Toolkit**, featuring *debounced real-time search suggestions* and search caching that reduced API calls by **60%**.',
          whatWeBuilt:
            'Engineered a high-performance video browsing experience with **debounced & cached search**, *live chat simulation*, dark/light theme support, voice search, and responsive video recommendations.',
          image: '/projects/samtube.png',
          technologies: ['React.js', 'Redux Toolkit', 'TailwindCSS', 'Node.js', 'YouTube APIs'],
          features: [
            'Real-time search suggestions',
            '60% reduced API calls',
            'Search caching & debouncing',
            'Static live chat',
            'Video download feature',
            'Dark/Light theme toggle',
            'Voice search',
            'Video recommendations',
          ],
          liveUrl: 'https://samtube-youtube-clone.vercel.app/',
          githubUrl: 'https://github.com/Sameerkhan9412/Youtube-Clone-Using-React',
          featured: true,
          category: 'Personal',
          difficultyLevel: 'Intermediate',
          order: 2,
        },
      ]
      projects = await Project.insertMany(defaultProjs)
    }

    return NextResponse.json({
      personalInfo: info,
      experiences,
      projects,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
