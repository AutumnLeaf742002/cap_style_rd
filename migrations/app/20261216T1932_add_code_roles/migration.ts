#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4e0c6ef7294ce04ee70180b28030864646f58e6d6719d0390c3c38f346705778/contract';
import endContract from '../../snapshots/4e0c6ef7294ce04ee70180b28030864646f58e6d6719d0390c3c38f346705778/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/6a4c384830b97d6c732f40462aef26342fff55eedac3fe5cecb0f5ede93c5280/contract';
import startContract from '../../snapshots/6a4c384830b97d6c732f40462aef26342fff55eedac3fe5cecb0f5ede93c5280/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'roles',
        column: 'codigo',
        type: 'character varying(20)',
      }),
      this.addUnique({
        schema: 'public',
        table: 'roles',
        constraint: 'roles_codigo_key',
        columns: ['codigo'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
