export const portfolioCategories = ['Vehículos', 'Rotulación comercial', 'Textil', 'Impresión', 'Diseño gráfico'] as const
export type PortfolioCategory = typeof portfolioCategories[number]

export type PortfolioProject = {
  id: string
  title: string
  category: PortfolioCategory
  image: string
  imageAlt: string
  description: string
  publicationApproved: boolean
}

// Add entries only after the owner has cleared the image and accompanying copy.
export const portfolioProjects: readonly PortfolioProject[] = []
