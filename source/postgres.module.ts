import { DynamicModule, Global, Module, OnApplicationShutdown } from '@nestjs/common'
import { InjectPostgres } from './postgres.decorators'
import { PostgresAsyncOptions } from './postgres.interfaces'
import { PostgresProviders } from './postgres.providers'
import { PostgresOptions } from './postgres.types'
import type { Sql } from 'postgres'

export class PostgresModule implements OnApplicationShutdown {
  constructor(@InjectPostgres() private readonly client: Sql) {}

  public async onApplicationShutdown(): Promise<void> {
    await this.client.end()
  }

  public static forRoot(options: PostgresOptions): DynamicModule {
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


  public static forRootAsync(asyncOptions: PostgresAsyncOptions): DynamicModule {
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
