import { Faker, faker } from '@faker-js/faker'
import { Injectable, Module, ValueProvider } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { afterEach, beforeEach, describe, expect, test, vi, type Mock } from 'vitest'
import { PostgresOptions, PostgresProviders, PostgresTokens } from '../source'
import { PostgresOptionsFactory } from '../source/postgres.interfaces'
import { PostgresModule } from '../source/postgres.module'
import type { Sql } from 'postgres'

describe('Postgres > Unit', () => {
  // Клиент подменяется шпионом, а не vi.mock('postgres'): при isolate: false мок модуля протёк бы в другие файлы
  beforeEach(() => {
    vi.spyOn(PostgresProviders, 'getClient').mockReturnValue({
      provide: PostgresTokens.CLIENT,
      useFactory: () => ({
        end: vi.fn(),
      }) as unknown as Sql,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('forRoot()', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        PostgresModule.forRoot({
          host: faker.internet.domainName(),
          port: faker.internet.port(),
          user: faker.person.firstName(),
          password: faker.internet.password(),
          database: faker.string.alpha({ casing: 'lower' }),
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(PostgresModule)
    expect(oModule).toBeDefined()

    await tFixture.close()
  })

  test('forRootAsync with useFactory()', async() => {
    const configToken = faker.word.adjective()
    const provider: ValueProvider<Faker> = {
      provide: configToken,
      useValue: faker,
    }

    @Module({
      providers: [provider],
      exports: [provider],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        PostgresModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (f: Faker) => ({
            client: 'pg',
            connection: {
              host: f.internet.domainName(),
              port: f.internet.port(),
              user: f.person.firstName(),
              password: f.internet.password(),
              database: f.string.alpha({ casing: 'lower' }),
            },
          }),
          inject: [configToken],
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(PostgresModule)
    expect(oModule).toBeInstanceOf(PostgresModule)

    await tFixture.close()
  })

  test('forRootAsync with useExisting()', async() => {
    @Injectable()
    class PostgresConfig implements PostgresOptionsFactory {
      public createPostgresOptions(): PostgresOptions {
        return {
          host: faker.internet.domainName(),
          port: faker.internet.port(),
          user: faker.person.firstName(),
          password: faker.internet.password(),
          database: faker.string.alpha({ casing: 'lower' }),
        }
      }
    }

    @Module({
      providers: [PostgresConfig],
      exports: [PostgresConfig],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        PostgresModule.forRootAsync({
          imports: [ConfigModule],
          useExisting: PostgresConfig,
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(PostgresModule)
    expect(oModule).toBeInstanceOf(PostgresModule)

    await tFixture.close()
  })

  test('Closes client after HTTP server on shutdown', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        PostgresModule.forRoot({
          host: faker.internet.domainName(),
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    // В dispose() Nest останавливает HTTP сервер и микросервисы
    const dispose = vi.spyOn(tFixture as unknown as { dispose: () => Promise<void> }, 'dispose')
    const client = tFixture.get<{ end: Mock }>(PostgresTokens.CLIENT)

    await tFixture.close()

    expect(client.end).toHaveBeenCalledOnce()
    expect(client.end).toHaveBeenCalledAfter(dispose)
  })
})
