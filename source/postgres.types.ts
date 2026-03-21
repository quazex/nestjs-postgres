import { Options, PostgresType } from 'postgres'

export type PostgresOptions = Options<Record<string, PostgresType>>
