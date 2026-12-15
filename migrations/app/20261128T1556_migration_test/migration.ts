#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/18fee1116632a68f8d7066e9e1546d2cc3990f4c552ece7a078f0a43f9a9975e/contract';
import startContract from '../../snapshots/18fee1116632a68f8d7066e9e1546d2cc3990f4c552ece7a078f0a43f9a9975e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f2f875e25a2df83fe3e0f0b06e28918d3a10308235b12b0936b0a5dfba8bf4bb/contract';
import endContract from '../../snapshots/f2f875e25a2df83fe3e0f0b06e28918d3a10308235b12b0936b0a5dfba8bf4bb/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('active', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
