import { Test, TestingModule } from '@nestjs/testing'
import { PostgresModule } from '../../source/postgres.module'
import { TestingPostgresService } from './testing.service'

/**
 * Тестовое приложение с модулем Postgres: подключается к контейнеру из global setup
 */
export class TestingPostgresApplication {
  #instance: TestingModule

  public async init(): Promise<void> {
    const postgresURI = new URL(process.env.POSTGRES_URI as string)

    const tModule = Test.createTestingModule({
      imports: [
        PostgresModule.forRoot({
          host: postgresURI.hostname,
          port: Number(postgresURI.port),
          user: decodeURIComponent(postgresURI.username),
          password: decodeURIComponent(postgresURI.password),
          database: postgresURI.pathname.slice(1),
          connect_timeout: 1_000,
          idle_timeout: 1_000,
        }),
      ],
      providers: [
        TestingPostgresService,
      ],
    })

    this.#instance = await tModule.compile()
    this.#instance.enableShutdownHooks()

    await this.#instance.init()
  }

  public get instance(): TestingModule {
    return this.#instance
  }

  public get service(): TestingPostgresService {
    return this.#instance.get(TestingPostgresService)
  }

  public async close(): Promise<void> {
    await this.#instance.close()
  }
}
