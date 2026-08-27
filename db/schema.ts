import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const deliveries = sqliteTable('deliveries', {
  id: integer('id').primaryKey(),
  orderCode: text('order_code').notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  address: text('address').notNull(),
  establishment: text('establishment').notNull(),
  driverName: text('driver_name').notNull(),
  status: text('status', { enum: ['READY', 'IN_TRANSIT', 'ARRIVING', 'ARRIVED', 'DELIVERED'] }).notNull(),
  etaMinutes: integer('eta_minutes').notNull(),
  distanceKm: real('distance_km').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => [index('idx_deliveries_status_updated').on(table.status, table.updatedAt)]);
