import type { TestingPostgresApplication } from './testing.application'

export interface TTestingCount {
  count: number
}

export interface TTestingDocument {
  id: string
  visits: number
  list: number[]
  updated_at: string
}

/**
 * Фикстуры на весь прогон: создаются по первому запросу на воркер и закрываются после всех файлов
 */
export interface TTestingFixtures {
  postgres: TestingPostgresApplication
}
