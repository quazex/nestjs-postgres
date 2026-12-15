import { Injectable, OnApplicationBootstrap } from '@nestjs/common'
import { InjectPostgres } from '../../source/postgres.decorators'
import { TTestingDocument, TTestingCount } from './tests.types'
import type { Helper, Sql } from 'postgres'

@Injectable()
export class TestingPostgresService implements OnApplicationBootstrap {
  private readonly table: Helper<string>

  constructor(@InjectPostgres() private readonly client: Sql) {
    this.table = client('testing_table')
  }

  public async onApplicationBootstrap(): Promise<void> {
    await this.client`CREATE TABLE ${this.table} (id UUID PRIMARY KEY, visits INT, list INT[], updated_at TIMESTAMPTZ)`
  }

  public async write(document: TTestingDocument): Promise<number> {
    const values = this.client(document)
    const result = await this.client`INSERT INTO ${this.table} ${values}`
    return result.count
  }

  public async read(id: string): Promise<TTestingDocument | undefined> {
    const result = await this.client<TTestingDocument[]>`SELECT * FROM ${this.table} WHERE id = ${id}`
    return result.at(0)
  }

  public async ping(): Promise<boolean> {
    const ping = await this.client<TTestingCount[]>`SELECT 1 AS count`
    return ping.at(0)?.count === 1
  }
}
