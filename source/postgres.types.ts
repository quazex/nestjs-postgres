import { Options, PostgresType } from 'postgres'

export type TPostgresOptions = Options<Record<string, PostgresType>>
