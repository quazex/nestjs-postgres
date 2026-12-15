import { test as base } from 'vitest'
import { TestingPostgresApplication } from './testing.application'
import type { TTestingFixtures } from './tests.types'

export const test = base.extend<{ $worker: TTestingFixtures }>({
  postgres: [
    async ({}, use) => {
      const application = new TestingPostgresApplication()
      await application.init()
      await use(application)
      await application.close()
    },
    {
      scope: 'worker',
    },
  ],
})
