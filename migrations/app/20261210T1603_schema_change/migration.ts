#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/98fa6bd57c043ad6b355a6b76b5f67fead4733c94f58c38a6f59210651f2e395/contract';
import endContract from '../../snapshots/98fa6bd57c043ad6b355a6b76b5f67fead4733c94f58c38a6f59210651f2e395/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract';
import startContract from '../../snapshots/de0326a8209b6a1a2663b6c532079b8e86f21dae6728979fa9cb63826a867b5e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({ schema: 'public', table: 'User', constraint: 'User_email_key' }),
      this.dropTable({ schema: 'public', table: 'Post' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'name' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'updatedAt' }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'email' }),
      this.createTable({
        schema: 'public',
        table: 'Fill',
        columns: [
          col('buyOrderId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('price', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('qty', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('sellOrderId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('stockId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Order',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('filledQty', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('price', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('qty', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('side', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('OPEN'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('stockId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Order_side_check_bd9cf7b6', sql`"side" IN ('BUY', 'SELL')`),
          checkExpression(
            'Order_status_check_1e573ef9',
            sql`"status" IN ('OPEN', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED')`,
          ),
          checkExpression('Order_type_check_a1c692a0', sql`"type" IN ('LIMIT', 'MARKET')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Stock',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('symbol', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.setNotNull({ schema: 'public', table: 'User', column: 'username' }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'password',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'Stock',
        constraint: 'Stock_symbol_key',
        columns: ['symbol'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_username_key',
        columns: ['username'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Fill',
        index: 'Fill_buyOrderId_idx_b2ba754f',
        columns: ['buyOrderId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Fill',
        index: 'Fill_sellOrderId_idx_324f0b17',
        columns: ['sellOrderId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Fill',
        index: 'Fill_stockId_idx_601a9afb',
        columns: ['stockId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Order',
        index: 'Order_stockId_idx_601a9afb',
        columns: ['stockId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Order',
        index: 'Order_stockId_status_idx_cfe077b4',
        columns: ['stockId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Order',
        index: 'Order_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Fill',
        foreignKey: {
          name: 'Fill_buyOrderId_fkey',
          columns: ['buyOrderId'],
          references: { schema: 'public', table: 'Order', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Fill',
        foreignKey: {
          name: 'Fill_sellOrderId_fkey',
          columns: ['sellOrderId'],
          references: { schema: 'public', table: 'Order', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Fill',
        foreignKey: {
          name: 'Fill_stockId_fkey',
          columns: ['stockId'],
          references: { schema: 'public', table: 'Stock', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Order',
        foreignKey: {
          name: 'Order_stockId_fkey',
          columns: ['stockId'],
          references: { schema: 'public', table: 'Stock', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Order',
        foreignKey: {
          name: 'Order_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
