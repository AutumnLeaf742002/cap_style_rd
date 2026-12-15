#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6a4c384830b97d6c732f40462aef26342fff55eedac3fe5cecb0f5ede93c5280/contract';
import endContract from '../../snapshots/6a4c384830b97d6c732f40462aef26342fff55eedac3fe5cecb0f5ede93c5280/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f2f875e25a2df83fe3e0f0b06e28918d3a10308235b12b0936b0a5dfba8bf4bb/contract';
import startContract from '../../snapshots/f2f875e25a2df83fe3e0f0b06e28918d3a10308235b12b0936b0a5dfba8bf4bb/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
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
      ...this.renameTable({ schema: 'public', table: 'User', to: 'usuarios' }),
      this.dropConstraint({ schema: 'public', table: 'usuarios', constraint: 'User_email_key' }),
      this.dropColumn({ schema: 'public', table: 'usuarios', column: 'active' }),
      this.dropColumn({ schema: 'public', table: 'usuarios', column: 'createdAt' }),
      this.dropColumn({ schema: 'public', table: 'usuarios', column: 'id' }),
      this.dropColumn({ schema: 'public', table: 'usuarios', column: 'name' }),
      this.dropColumn({ schema: 'public', table: 'usuarios', column: 'password' }),
      this.dropColumn({ schema: 'public', table: 'usuarios', column: 'updatedAt' }),
      this.dropColumn({ schema: 'public', table: 'usuarios', column: 'email' }),
      this.createTable({
        schema: 'public',
        table: 'auditoria_sistema',
        columns: [
          col('accion', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('agente_usuario', 'character varying(300)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 300 } },
          }),
          col('datos_anteriores', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('datos_nuevos', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('direccion_ip', 'inet', { codecRef: { codecId: 'pg/inet@1' } }),
          col('entidad', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('id_auditoria', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_registro', 'character varying(50)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('id_usuario', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('registrado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id_auditoria'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'categorias',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descripcion', 'character varying(250)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 250 } },
          }),
          col('id_categoria', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_categoria_padre', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('nombre', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('orden_visual', 'int2', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int2@1' },
          }),
          col('slug', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
        ],
        constraints: [primaryKey(['id_categoria'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'cotizaciones',
        columns: [
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('codigo_cotizacion', 'character varying(24)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 24 } },
          }),
          col('costo_entrega', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('creado_por', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('descuento', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('estado_cotizacion', 'character varying(20)', {
            notNull: true,
            default: lit('borrador'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('id_cotizacion', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_usuario', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('impuesto', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('observaciones', 'character varying(600)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 600 } },
          }),
          col('subtotal', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('total', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('valida_hasta', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
        ],
        constraints: [primaryKey(['id_cotizacion'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'detalles_cotizacion',
        columns: [
          col('cantidad', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descuento_linea', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('dias_produccion_estimados', 'int2', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int2@1' },
          }),
          col('id_cotizacion', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_detalle_cotizacion', 'BIGSERIAL', {
            notNull: true,
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('id_diseno', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('id_variante', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('precio_unitario_base', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('precio_unitario_personalizacion', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('subtotal_linea', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id_detalle_cotizacion'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'detalles_pedido',
        columns: [
          col('cantidad', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descuento_linea', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('especificacion_snapshot', 'jsonb', {
            notNull: true,
            default: lit({}),
            codecRef: { codecId: 'pg/jsonb@1' },
          }),
          col('id_detalle_pedido', 'BIGSERIAL', {
            notNull: true,
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('id_diseno', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('id_pedido', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_variante', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('nombre_producto_snapshot', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('precio_unitario_base', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('precio_unitario_personalizacion', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('sku_snapshot', 'character varying(50)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('total_linea', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('variante_snapshot', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
        ],
        constraints: [primaryKey(['id_detalle_pedido'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'direcciones',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('alias', 'character varying(40)', {
            notNull: true,
            default: lit('Principal'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('calle_numero', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
          col('codigo_postal', 'character varying(10)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 10 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('destinatario', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('es_principal', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id_direccion', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_usuario', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('municipio', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('provincia', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('referencia', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('sector', 'character varying(80)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('telefono_entrega', 'character varying(20)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
        ],
        constraints: [primaryKey(['id_direccion'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'disenos_personalizados',
        columns: [
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('aprobado_en', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('aprobado_por', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('color_texto', 'character(7)', {
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 7 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('estado_diseno', 'character varying(25)', {
            notNull: true,
            default: lit('borrador'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 25 } },
          }),
          col('fuente_texto', 'character varying(60)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('id_diseno', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_opcion', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_usuario', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_variante', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('nombre_diseno', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('notas_cliente', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('notas_revision', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('tamano_arte_bytes', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('texto_personalizado', 'character varying(120)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('tipo_mime_arte', 'character varying(50)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('url_arte', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('url_vista_previa', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
        ],
        constraints: [primaryKey(['id_diseno'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'entregas',
        columns: [
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('codigo_rastreo', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('costo_entrega', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('destinatario', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('direccion_snapshot', 'jsonb', {
            notNull: true,
            default: lit({}),
            codecRef: { codecId: 'pg/jsonb@1' },
          }),
          col('empresa_mensajeria', 'character varying(100)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('estado_entrega', 'character varying(20)', {
            notNull: true,
            default: lit('pendiente'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('fecha_despacho', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('fecha_entrega', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('fecha_estimada', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id_entrega', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_pedido', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('notas', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('telefono_entrega', 'character varying(20)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('tipo_entrega', 'character varying(25)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 25 } },
          }),
        ],
        constraints: [primaryKey(['id_entrega'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'historial_estados_pedido',
        columns: [
          col('cambiado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('cambiado_por', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('comentario', 'character varying(400)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 400 } },
          }),
          col('estado_anterior', 'character varying(30)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 30 } },
          }),
          col('estado_nuevo', 'character varying(30)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 30 } },
          }),
          col('id_historial', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_pedido', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('visible_cliente', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        ],
        constraints: [primaryKey(['id_historial'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'imagenes_producto',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('es_principal', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id_imagen', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_producto', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_variante', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('orden_visual', 'int2', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int2@1' },
          }),
          col('texto_alternativo', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
          col('url_archivo', 'character varying(500)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
        ],
        constraints: [primaryKey(['id_imagen'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventarios',
        columns: [
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('cantidad_fisica', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('cantidad_reservada', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('id_inventario', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_variante', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('stock_minimo', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('ubicacion', 'character varying(80)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
        ],
        constraints: [primaryKey(['id_inventario'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'movimientos_inventario',
        columns: [
          col('cantidad', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id_inventario', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_movimiento', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_referencia', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('motivo', 'character varying(250)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 250 } },
          }),
          col('realizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('realizado_por', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('saldo_fisico_resultante', 'int4', {
            notNull: true,
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('tipo_movimiento', 'character varying(20)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('tipo_referencia', 'character varying(30)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 30 } },
          }),
        ],
        constraints: [primaryKey(['id_movimiento'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'notificaciones',
        columns: [
          col('asunto', 'character varying(150)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('canal', 'character varying(20)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('contenido', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('enviado_en', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('estado_envio', 'character varying(20)', {
            notNull: true,
            default: lit('pendiente'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('id_notificacion', 'BIGSERIAL', {
            notNull: true,
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('id_pedido', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('id_usuario', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('intentos', 'int2', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int2@1' },
          }),
          col('leido_en', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('mensaje_error', 'character varying(300)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 300 } },
          }),
          col('programado_en', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('tipo_evento', 'character varying(40)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
        ],
        constraints: [primaryKey(['id_notificacion'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'opciones_personalizacion_producto',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('cantidad_maxima', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('cantidad_minima', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id_opcion', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_producto', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_tecnica', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_zona', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('precio_unitario', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id_opcion'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'pagos',
        columns: [
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('clave_idempotencia', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('codigo_respuesta', 'character varying(50)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('confirmado_en', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('estado_pago', 'character varying(20)', {
            notNull: true,
            default: lit('iniciado'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('id_pago', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_pedido', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('metodo_pago', 'character varying(30)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 30 } },
          }),
          col('moneda', 'character(3)', {
            notNull: true,
            default: lit('DOP'),
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 3 } },
          }),
          col('monto', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('motivo_fallo', 'character varying(250)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 250 } },
          }),
          col('proveedor', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('referencia_proveedor', 'character varying(120)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('solicitado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id_pago'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'pedidos',
        columns: [
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('codigo_pedido', 'character varying(24)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 24 } },
          }),
          col('costo_entrega', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descuento', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('estado_pedido', 'character varying(30)', {
            notNull: true,
            default: lit('recibido'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 30 } },
          }),
          col('id_cotizacion', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('id_direccion', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_pedido', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_usuario', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('impuesto', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('moneda', 'character(3)', {
            notNull: true,
            default: lit('DOP'),
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 3 } },
          }),
          col('notas_cliente', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('notas_internas', 'character varying(800)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 800 } },
          }),
          col('subtotal', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('total', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id_pedido'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'productos',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('costo_referencia', 'numeric(12,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descripcion', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('estado_producto', 'character varying(20)', {
            notNull: true,
            default: lit('borrador'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('id_categoria', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_producto', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('marca', 'character varying(80)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('material', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('nombre', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('precio_base', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('sku_base', 'character varying(40)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
        ],
        constraints: [primaryKey(['id_producto'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'roles',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descripcion', 'character varying(150)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 150 } },
          }),
          col('id_rol', 'SMALLSERIAL', { notNull: true, codecRef: { codecId: 'pg/int2@1' } }),
          col('nombre_rol', 'character varying(30)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 30 } },
          }),
        ],
        constraints: [primaryKey(['id_rol'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'tecnicas_personalizacion',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descripcion', 'character varying(250)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 250 } },
          }),
          col('dias_adicionales', 'int2', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int2@1' },
          }),
          col('id_tecnica', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('nombre', 'character varying(70)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 70 } },
          }),
          col('precio_base', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('requiere_revision_manual', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        ],
        constraints: [primaryKey(['id_tecnica'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'variantes_producto',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('color_hex', 'character(7)', {
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 7 } },
          }),
          col('color_nombre', 'character varying(50)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id_producto', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('id_variante', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('peso_gramos', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('precio_adicional', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('sku_variante', 'character varying(50)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 50 } },
          }),
          col('talla', 'character varying(20)', {
            notNull: true,
            default: lit('Ajustable'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
          }),
          col('tipo_ajuste', 'character varying(40)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
        ],
        constraints: [primaryKey(['id_variante'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'zonas_personalizacion',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('alto_maximo', 'numeric(6,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 6, scale: 2 } },
          }),
          col('ancho_maximo', 'numeric(6,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 6, scale: 2 } },
          }),
          col('creado_en', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('descripcion', 'character varying(200)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('id_zona', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('nombre', 'character varying(60)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 60 } },
          }),
          col('precio_adicional', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('unidad_medida', 'character varying(10)', {
            notNull: true,
            default: lit('cm'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 10 } },
          }),
        ],
        constraints: [primaryKey(['id_zona'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('actualizado_en', 'timestamptz(6)', {
          notNull: true,
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('correo_verificado', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('creado_en', 'timestamptz(6)', {
          notNull: true,
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('estado_cuenta', 'character varying(20)', {
          notNull: true,
          default: lit('pendiente'),
          codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('id_usuario', 'BIGSERIAL', {
          notNull: true,
          codecRef: { codecId: 'pg/int8@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('telefono', 'character varying(20)', {
          codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 20 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'usuarios',
        column: col('ultimo_acceso', 'timestamptz(6)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
        }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'usuarios',
        column: 'apellidos',
        type: 'character varying(60)',
        temporaryDefault: sql`''`,
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'usuarios',
        column: 'correo',
        type: 'character varying(120)',
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'usuarios',
        column: 'hash_contrasena',
        type: 'character varying(255)',
        temporaryDefault: sql`''`,
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'usuarios',
        column: 'id_rol',
        type: 'int2',
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'usuarios',
        column: 'nombres',
        type: 'character varying(60)',
        temporaryDefault: sql`''`,
      }),
      this.addPrimaryKey({
        schema: 'public',
        table: 'usuarios',
        constraint: 'usuarios_pkey',
        columns: ['id_usuario'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'categorias',
        constraint: 'categorias_nombre_key',
        columns: ['nombre'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'categorias',
        constraint: 'categorias_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'cotizaciones',
        constraint: 'cotizaciones_codigo_cotizacion_key',
        columns: ['codigo_cotizacion'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'entregas',
        constraint: 'entregas_codigo_rastreo_key',
        columns: ['codigo_rastreo'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventarios',
        constraint: 'inventarios_id_variante_key',
        columns: ['id_variante'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'pagos',
        constraint: 'pagos_referencia_proveedor_key',
        columns: ['referencia_proveedor'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'pagos',
        constraint: 'pagos_clave_idempotencia_key',
        columns: ['clave_idempotencia'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'pedidos',
        constraint: 'pedidos_codigo_pedido_key',
        columns: ['codigo_pedido'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'pedidos',
        constraint: 'pedidos_id_cotizacion_key',
        columns: ['id_cotizacion'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'productos',
        constraint: 'productos_sku_base_key',
        columns: ['sku_base'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'roles',
        constraint: 'roles_nombre_rol_key',
        columns: ['nombre_rol'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'tecnicas_personalizacion',
        constraint: 'tecnicas_personalizacion_nombre_key',
        columns: ['nombre'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'usuarios',
        constraint: 'usuarios_correo_key',
        columns: ['correo'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'variantes_producto',
        constraint: 'variantes_producto_sku_variante_key',
        columns: ['sku_variante'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'zonas_personalizacion',
        constraint: 'zonas_personalizacion_nombre_key',
        columns: ['nombre'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'auditoria_sistema',
        index: 'auditoria_sistema_id_usuario_idx_00d592a0',
        columns: ['id_usuario'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'categorias',
        index: 'categorias_id_categoria_padre_idx_64021064',
        columns: ['id_categoria_padre'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'cotizaciones',
        index: 'cotizaciones_creado_por_idx_c3810b44',
        columns: ['creado_por'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'cotizaciones',
        index: 'cotizaciones_id_usuario_idx_00d592a0',
        columns: ['id_usuario'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalles_cotizacion',
        index: 'detalles_cotizacion_id_cotizacion_idx_49595cf0',
        columns: ['id_cotizacion'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalles_cotizacion',
        index: 'detalles_cotizacion_id_diseno_idx_c18f3484',
        columns: ['id_diseno'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalles_cotizacion',
        index: 'detalles_cotizacion_id_variante_idx_3c1ffeee',
        columns: ['id_variante'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalles_pedido',
        index: 'detalles_pedido_id_diseno_idx_c18f3484',
        columns: ['id_diseno'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalles_pedido',
        index: 'detalles_pedido_id_pedido_idx_cc7d7b26',
        columns: ['id_pedido'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalles_pedido',
        index: 'detalles_pedido_id_variante_idx_3c1ffeee',
        columns: ['id_variante'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'direcciones',
        index: 'direcciones_id_usuario_idx_00d592a0',
        columns: ['id_usuario'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'disenos_personalizados',
        index: 'disenos_personalizados_aprobado_por_idx_2ae673d0',
        columns: ['aprobado_por'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'disenos_personalizados',
        index: 'disenos_personalizados_id_opcion_idx_3bafcb24',
        columns: ['id_opcion'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'disenos_personalizados',
        index: 'disenos_personalizados_id_usuario_idx_00d592a0',
        columns: ['id_usuario'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'disenos_personalizados',
        index: 'disenos_personalizados_id_variante_idx_3c1ffeee',
        columns: ['id_variante'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'entregas',
        index: 'entregas_id_pedido_idx_cc7d7b26',
        columns: ['id_pedido'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'historial_estados_pedido',
        index: 'historial_estados_pedido_cambiado_por_idx_f545cd93',
        columns: ['cambiado_por'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'historial_estados_pedido',
        index: 'historial_estados_pedido_id_pedido_idx_cc7d7b26',
        columns: ['id_pedido'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'imagenes_producto',
        index: 'imagenes_producto_id_producto_idx_f4d96d2e',
        columns: ['id_producto'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'imagenes_producto',
        index: 'imagenes_producto_id_variante_idx_3c1ffeee',
        columns: ['id_variante'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'movimientos_inventario',
        index: 'movimientos_inventario_id_inventario_idx_589e76b3',
        columns: ['id_inventario'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'movimientos_inventario',
        index: 'movimientos_inventario_realizado_por_idx_f05d97f0',
        columns: ['realizado_por'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'notificaciones',
        index: 'notificaciones_id_pedido_idx_cc7d7b26',
        columns: ['id_pedido'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'notificaciones',
        index: 'notificaciones_id_usuario_idx_00d592a0',
        columns: ['id_usuario'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'opciones_personalizacion_producto',
        index: 'opciones_personalizacion_producto_id_producto_idx_f4d96d2e',
        columns: ['id_producto'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'opciones_personalizacion_producto',
        index: 'opciones_personalizacion_producto_id_tecnica_idx_b67689f3',
        columns: ['id_tecnica'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'opciones_personalizacion_producto',
        index: 'opciones_personalizacion_producto_id_zona_idx_0ae7300a',
        columns: ['id_zona'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pagos',
        index: 'pagos_id_pedido_idx_cc7d7b26',
        columns: ['id_pedido'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pedidos',
        index: 'pedidos_id_direccion_idx_71d93866',
        columns: ['id_direccion'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pedidos',
        index: 'pedidos_id_usuario_idx_00d592a0',
        columns: ['id_usuario'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'productos',
        index: 'productos_id_categoria_idx_dc879264',
        columns: ['id_categoria'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'usuarios',
        index: 'usuarios_id_rol_idx_72bcd994',
        columns: ['id_rol'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'variantes_producto',
        index: 'variantes_producto_id_producto_idx_f4d96d2e',
        columns: ['id_producto'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'auditoria_sistema',
        foreignKey: {
          name: 'auditoria_sistema_id_usuario_fkey',
          columns: ['id_usuario'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'categorias',
        foreignKey: {
          name: 'categorias_id_categoria_padre_fkey',
          columns: ['id_categoria_padre'],
          references: { schema: 'public', table: 'categorias', columns: ['id_categoria'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'cotizaciones',
        foreignKey: {
          name: 'cotizaciones_id_usuario_fkey',
          columns: ['id_usuario'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'cotizaciones',
        foreignKey: {
          name: 'cotizaciones_creado_por_fkey',
          columns: ['creado_por'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalles_cotizacion',
        foreignKey: {
          name: 'detalles_cotizacion_id_cotizacion_fkey',
          columns: ['id_cotizacion'],
          references: { schema: 'public', table: 'cotizaciones', columns: ['id_cotizacion'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalles_cotizacion',
        foreignKey: {
          name: 'detalles_cotizacion_id_variante_fkey',
          columns: ['id_variante'],
          references: { schema: 'public', table: 'variantes_producto', columns: ['id_variante'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalles_cotizacion',
        foreignKey: {
          name: 'detalles_cotizacion_id_diseno_fkey',
          columns: ['id_diseno'],
          references: { schema: 'public', table: 'disenos_personalizados', columns: ['id_diseno'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalles_pedido',
        foreignKey: {
          name: 'detalles_pedido_id_pedido_fkey',
          columns: ['id_pedido'],
          references: { schema: 'public', table: 'pedidos', columns: ['id_pedido'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalles_pedido',
        foreignKey: {
          name: 'detalles_pedido_id_variante_fkey',
          columns: ['id_variante'],
          references: { schema: 'public', table: 'variantes_producto', columns: ['id_variante'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalles_pedido',
        foreignKey: {
          name: 'detalles_pedido_id_diseno_fkey',
          columns: ['id_diseno'],
          references: { schema: 'public', table: 'disenos_personalizados', columns: ['id_diseno'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'direcciones',
        foreignKey: {
          name: 'direcciones_id_usuario_fkey',
          columns: ['id_usuario'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'disenos_personalizados',
        foreignKey: {
          name: 'disenos_personalizados_id_usuario_fkey',
          columns: ['id_usuario'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'disenos_personalizados',
        foreignKey: {
          name: 'disenos_personalizados_id_variante_fkey',
          columns: ['id_variante'],
          references: { schema: 'public', table: 'variantes_producto', columns: ['id_variante'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'disenos_personalizados',
        foreignKey: {
          name: 'disenos_personalizados_id_opcion_fkey',
          columns: ['id_opcion'],
          references: {
            schema: 'public',
            table: 'opciones_personalizacion_producto',
            columns: ['id_opcion'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'disenos_personalizados',
        foreignKey: {
          name: 'disenos_personalizados_aprobado_por_fkey',
          columns: ['aprobado_por'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'entregas',
        foreignKey: {
          name: 'entregas_id_pedido_fkey',
          columns: ['id_pedido'],
          references: { schema: 'public', table: 'pedidos', columns: ['id_pedido'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'historial_estados_pedido',
        foreignKey: {
          name: 'historial_estados_pedido_id_pedido_fkey',
          columns: ['id_pedido'],
          references: { schema: 'public', table: 'pedidos', columns: ['id_pedido'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'historial_estados_pedido',
        foreignKey: {
          name: 'historial_estados_pedido_cambiado_por_fkey',
          columns: ['cambiado_por'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'imagenes_producto',
        foreignKey: {
          name: 'imagenes_producto_id_producto_fkey',
          columns: ['id_producto'],
          references: { schema: 'public', table: 'productos', columns: ['id_producto'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'imagenes_producto',
        foreignKey: {
          name: 'imagenes_producto_id_variante_fkey',
          columns: ['id_variante'],
          references: { schema: 'public', table: 'variantes_producto', columns: ['id_variante'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventarios',
        foreignKey: {
          name: 'inventarios_id_variante_fkey',
          columns: ['id_variante'],
          references: { schema: 'public', table: 'variantes_producto', columns: ['id_variante'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'movimientos_inventario',
        foreignKey: {
          name: 'movimientos_inventario_id_inventario_fkey',
          columns: ['id_inventario'],
          references: { schema: 'public', table: 'inventarios', columns: ['id_inventario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'movimientos_inventario',
        foreignKey: {
          name: 'movimientos_inventario_realizado_por_fkey',
          columns: ['realizado_por'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'notificaciones',
        foreignKey: {
          name: 'notificaciones_id_usuario_fkey',
          columns: ['id_usuario'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'notificaciones',
        foreignKey: {
          name: 'notificaciones_id_pedido_fkey',
          columns: ['id_pedido'],
          references: { schema: 'public', table: 'pedidos', columns: ['id_pedido'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'opciones_personalizacion_producto',
        foreignKey: {
          name: 'opciones_personalizacion_producto_id_producto_fkey',
          columns: ['id_producto'],
          references: { schema: 'public', table: 'productos', columns: ['id_producto'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'opciones_personalizacion_producto',
        foreignKey: {
          name: 'opciones_personalizacion_producto_id_tecnica_fkey',
          columns: ['id_tecnica'],
          references: {
            schema: 'public',
            table: 'tecnicas_personalizacion',
            columns: ['id_tecnica'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'opciones_personalizacion_producto',
        foreignKey: {
          name: 'opciones_personalizacion_producto_id_zona_fkey',
          columns: ['id_zona'],
          references: { schema: 'public', table: 'zonas_personalizacion', columns: ['id_zona'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pagos',
        foreignKey: {
          name: 'pagos_id_pedido_fkey',
          columns: ['id_pedido'],
          references: { schema: 'public', table: 'pedidos', columns: ['id_pedido'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pedidos',
        foreignKey: {
          name: 'pedidos_id_usuario_fkey',
          columns: ['id_usuario'],
          references: { schema: 'public', table: 'usuarios', columns: ['id_usuario'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pedidos',
        foreignKey: {
          name: 'pedidos_id_direccion_fkey',
          columns: ['id_direccion'],
          references: { schema: 'public', table: 'direcciones', columns: ['id_direccion'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pedidos',
        foreignKey: {
          name: 'pedidos_id_cotizacion_fkey',
          columns: ['id_cotizacion'],
          references: { schema: 'public', table: 'cotizaciones', columns: ['id_cotizacion'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'productos',
        foreignKey: {
          name: 'productos_id_categoria_fkey',
          columns: ['id_categoria'],
          references: { schema: 'public', table: 'categorias', columns: ['id_categoria'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'usuarios',
        foreignKey: {
          name: 'usuarios_id_rol_fkey',
          columns: ['id_rol'],
          references: { schema: 'public', table: 'roles', columns: ['id_rol'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'variantes_producto',
        foreignKey: {
          name: 'variantes_producto_id_producto_fkey',
          columns: ['id_producto'],
          references: { schema: 'public', table: 'productos', columns: ['id_producto'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
