import { InjectionToken, ModuleMetadata, OptionalFactoryDependency, Type } from '@nestjs/common'
import { TPostgresOptions } from './postgres.types'

export interface TPostgresOptionsFactory {
  createPostgresOptions(): Promise<TPostgresOptions> | TPostgresOptions
}

export interface TPostgresAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  inject?: Array<InjectionToken | OptionalFactoryDependency>
  useExisting?: Type<TPostgresOptionsFactory>
  useFactory?: (...args: any[]) => Promise<TPostgresOptions> | TPostgresOptions
}
