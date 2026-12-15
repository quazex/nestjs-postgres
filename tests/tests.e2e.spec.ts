import { faker } from '@faker-js/faker'
import { describe, expect } from 'vitest'
import { test, TTestingDocument } from './testing'

describe('Postgres > E2E', () => {
  test('Check connection', async({ postgres }) => {
    const isHealth = await postgres.service.ping()
    expect(isHealth).toBe(true)
  })

  test('Check write/read operations', async({ postgres }) => {
    const document: TTestingDocument = {
      id: faker.string.uuid(),
      visits: faker.number.int({ min: 1_000, max: 10_000 }),
      list: [10, 1],
      updated_at: new Date().toISOString(),
    }

    await postgres.service.write(document)
    const reply = await postgres.service.read(document.id)

    expect(reply).toBeDefined()
    expect(reply?.visits).toBe(document.visits)
  })
})
