import { Faker, faker } from '@faker-js/faker'
import { describe, expect, jest, test } from '@jest/globals'
import { Injectable, Module, ValueProvider } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { TPostgresOptions } from '../source'
import { TPostgresOptionsFactory } from '../source/postgres.interfaces'
import { PostgresModule } from '../source/postgres.module'

jest.mock('postgres', () => jest.fn().mockReturnValue({
  end: jest.fn(),
}))

describe('Postgres > Unit', () => {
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
    class PostgresConfig implements TPostgresOptionsFactory {
      public createPostgresOptions(): TPostgresOptions {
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
})
