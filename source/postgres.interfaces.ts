import { InjectionToken, ModuleMetadata, OptionalFactoryDependency, Type } from '@nestjs/common'
import { PostgresOptions } from './postgres.types'

export interface PostgresOptionsFactory {
  createPostgresOptions(): Promise<PostgresOptions> | PostgresOptions
}

export interface PostgresAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: Array<InjectionToken | OptionalFactoryDependency>
  useExisting?: Type<PostgresOptionsFactory>
  useFactory?: (...args: any[]) => Promise<PostgresOptions> | PostgresOptions
}
