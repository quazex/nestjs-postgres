import { DynamicModule, Global, Module, OnApplicationShutdown } from '@nestjs/common'
import { Sql } from 'postgres'
import { InjectPostgres } from './postgres.decorators'
import { TPostgresAsyncOptions } from './postgres.interfaces'
import { PostgresProviders } from './postgres.providers'
import { TPostgresOptions } from './postgres.types'

export class PostgresModule implements OnApplicationShutdown {
  constructor(@InjectPostgres() private readonly client: Sql) {}

  public async onApplicationShutdown(): Promise<void> {
    await this.client.end()
  }

  public static forRoot(options: TPostgresOptions): DynamicModule {
    const optionsProvider = PostgresProviders.getOptions(options)
    const clientProvider = PostgresProviders.getClient()

    const dynamicModule: DynamicModule = {
      module: PostgresModule,
      global: true,
      providers: [
        optionsProvider,
        clientProvider,
      ],
      exports: [
        clientProvider,
      ],
    }
    return dynamicModule
  }


  public static forRootAsync(asyncOptions: TPostgresAsyncOptions): DynamicModule {
    const optionsProvider = PostgresProviders.getAsyncOptions(asyncOptions)
    const clientProvider = PostgresProviders.getClient()

    const dynamicModule: DynamicModule = {
      module: PostgresModule,
      global: true,
      imports: asyncOptions.imports,
      providers: [
        optionsProvider,
        clientProvider,
      ],
      exports: [
        clientProvider,
      ],
    }

    return dynamicModule
  }
}
