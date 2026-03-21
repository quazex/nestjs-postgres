import { FactoryProvider, Provider, ValueProvider } from '@nestjs/common'
import postgres, { Sql } from 'postgres'
import { TPostgresAsyncOptions, TPostgresOptionsFactory } from './postgres.interfaces'
import { PostgresTokens } from './postgres.tokens'
import { TPostgresOptions } from './postgres.types'

export class PostgresProviders {
  public static getOptions(options: TPostgresOptions): ValueProvider<TPostgresOptions> {
    return {
      provide: PostgresTokens.OPTIONS,
      useValue: options,
    }
  }

  public static getAsyncOptions(options: TPostgresAsyncOptions): Provider<TPostgresOptions> {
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
        useFactory: async(factory: TPostgresOptionsFactory): Promise<TPostgresOptions> => {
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
      useFactory: (config: TPostgresOptions) => postgres(config),
      inject: [
        PostgresTokens.OPTIONS,
      ],
    }
  }
}
