import { faker } from '@faker-js/faker'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { TestingPostgresFactory } from './tests.factory'
import { TTestingDocument } from './tests.types'

describe('Postgres > E2E', () => {
  const tModule = new TestingPostgresFactory()

  beforeAll(tModule.init.bind(tModule))
  afterAll(tModule.close.bind(tModule))

  test('Check connection', async() => {
    const isHealth = await tModule.service.ping()
    expect(isHealth).toBe(true)
  })

  test('Check write/read operations', async() => {
    const document: TTestingDocument = {
      id: faker.string.uuid(),
      visits: faker.number.int({ min: 1_000, max: 10_000 }),
      list: [10, 1],
      updated_at: new Date().toISOString(),
    }

    await tModule.service.write(document)
    const reply = await tModule.service.read(document.id)

    expect(reply).toBeDefined()
    expect(reply?.visits).toBe(document.visits)
  })
})
