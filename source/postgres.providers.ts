import { FactoryProvider, Provider, ValueProvider } from '@nestjs/common'
import postgres, { type Sql } from 'postgres'
import { PostgresAsyncOptions, PostgresOptionsFactory } from './postgres.interfaces'
import { PostgresTokens } from './postgres.tokens'
import { PostgresOptions } from './postgres.types'

export class PostgresProviders {
  public static getOptions(options: PostgresOptions): ValueProvider<PostgresOptions> {
    return {
      provide: PostgresTokens.OPTIONS,
      useValue: options,
    }
  }

  public static getAsyncOptions(options: PostgresAsyncOptions): Provider<PostgresOptions> {
    if (options.useFactory) {
      return {
        provide: PostgresTokens.OPTIONS,
        useFactory: options.useFactory,
        inject: options.inject,
      }
    }
    if (options.useExisting) {
      return {
        provide: PostgresTokens.OPTIONS,
        useFactory: async(factory: PostgresOptionsFactory): Promise<PostgresOptions> => {
          const client = await factory.createPostgresOptions()
          return client
        },
        inject: [options.useExisting],
      }
    }
    throw new Error('Must provide useFactory or useClass')
  }

  public static getClient(): FactoryProvider<Sql> {
    return {
      provide: PostgresTokens.CLIENT,
      useFactory: (config: PostgresOptions) => postgres(config),
      inject: [
        PostgresTokens.OPTIONS,
      ],
    }
  }
}
