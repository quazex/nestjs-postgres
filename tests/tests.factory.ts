import { Test, TestingModule } from '@nestjs/testing'
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql'
import { PostgresModule } from '../source/postgres.module'
import { TestingPostgresService } from './tests.service'

export class TestingPostgresFactory {
  private _testing: TestingModule
  private _container: StartedPostgreSqlContainer

  public async init(): Promise<void> {
    const tContainer = new PostgreSqlContainer('postgres:18.3')
    this._container = await tContainer.withReuse().start()

    const tModule = Test.createTestingModule({
      imports: [
        PostgresModule.forRoot({
          host: this._container.getHost(),
          port: this._container.getPort(),
          user: this._container.getUsername(),
          password: this._container.getPassword(),
          database: this._container.getDatabase(),
          connect_timeout: 1_000,
          idle_timeout: 1_000,
        }),
      ],
      providers: [
        TestingPostgresService,
      ],
    })

    this._testing = await tModule.compile()
    this._testing = await this._testing.init()

    this._testing.enableShutdownHooks()
  }

  public async close(): Promise<void> {
    await this._testing.close()
    await this._container.stop()
  }

  public get service(): TestingPostgresService {
    return this._testing.get(TestingPostgresService)
  }
}
