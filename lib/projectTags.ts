export type ProjectCategory = 'Company Project' | 'Work Project' | 'Freelance' | 'Personal'

export function getProjectTagMeta(category?: string) {
  switch (category) {
    case 'Company Project':
    case 'Work Project':
      return {
        label: 'Work Project',
        badgeClass: 'bg-blue-600/90 text-white border-blue-400/30',
        pillClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
      }
    case 'Freelance':
      return {
        label: 'Freelance Project',
        badgeClass: 'bg-emerald-600/90 text-white border-emerald-400/30',
        pillClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      }
    case 'Personal':
    default:
      return {
        label: 'Personal Project',
        badgeClass: 'bg-purple-600/90 text-white border-purple-400/30',
        pillClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
      }
  }
}

export function normalizeCategoryGroup(category?: string): 'work' | 'freelance' | 'personal' {
  if (category === 'Company Project' || category === 'Work Project') return 'work'
  if (category === 'Freelance') return 'freelance'
  return 'personal'
}
