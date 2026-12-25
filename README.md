# NestJS Postgres Module

Core features:

- Based on [postgres library for NodeJS](https://github.com/porsager/postgres);
- Covered with unit and e2e tests;
- Basic module without unnecessary boilerplate.

## Installation

```sh
npm install @quazex/nestjs-postgres postgres
```

## Usage

### Importing the Module

```typescript
import { Module } from '@nestjs/common';
import { PostgresModule } from '@quazex/nestjs-postgres';

@Module({
  imports: [
    PostgresModule.forRoot({
      host: 'localhost',
      port: 5432,
      user: 'test',
      password: 'test',
      database: 'test',
    }),
  ],
})
export class AppModule {}
```

### Injecting the Client

```typescript
import { Injectable } from '@nestjs/common';
import { InjectPostgres } from '@quazex/nestjs-postgres';
import type { Sql } from 'postgres';

@Injectable()
export class DatabaseService {
  constructor(@InjectPostgres() private readonly sql: Sql) {}

  async insert(document: object) {
    await this.sql`INSERT INTO table ${this.sql(document)}`;
  }

  async select(id: string) {
    const [row] = await this.sql`SELECT * FROM table WHERE id = ${id}`;
    return row;
  }
}
```

### Async Configuration

```typescript
import { Module } from '@nestjs/common';
import { PostgresModule } from '@quazex/nestjs-postgres';

@Module({
  imports: [
    PostgresModule.forRootAsync({
      useFactory: (config: SomeConfigProvider) => ({
        host: config.PG_HOST,
        port: config.PG_PORT,
        user: config.PG_USER,
        password: config.PG_PASSWORD,
        database: config.PG_DATABASE,
      }),
      inject: [
        SomeConfigProvider,
      ],
    }),
  ],
})
export class AppModule {}
```

### Connection and graceful shutdown

The module closes the client on shutdown, after the HTTP server has stopped, so you don't need to close it yourself. Enable shutdown hooks to run this on process signals such as `SIGTERM`. You can read more about lifecycle hooks on the NestJS [documentation page](https://docs.nestjs.com/fundamentals/lifecycle-events#application-shutdown).

```typescript
// main.ts
const app = await NestFactory.create(AppModule);

app.enableShutdownHooks();

await app.listen(process.env.PORT ?? 3000);
```

## License

MIT
