import { Inject } from '@nestjs/common'
import { PostgresTokens } from './postgres.tokens'

export const InjectPostgres = (): ReturnType<typeof Inject> => (
  Inject(PostgresTokens.CLIENT)
)
