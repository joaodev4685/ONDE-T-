import { env } from 'cloudflare:workers';

export type PersistedDelivery = {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  address: string;
  establishment: string;
  driverName: string;
  status: 'READY' | 'IN_TRANSIT' | 'ARRIVING' | 'ARRIVED' | 'DELIVERED';
  etaMinutes: number;
  distanceKm: number;
  updatedAt: string;
};

const seed: PersistedDelivery = {
  id: 1845, orderCode: '#1845', customerName: 'Ana Paula', customerPhone: '5511999998888',
  address: 'Rua Augusta, 1234 — Consolação, São Paulo', establishment: 'Restaurante Sabor Caseiro',
  driverName: 'Rafael Oliveira', status: 'READY', etaMinutes: 12, distanceKm: 2.1, updatedAt: new Date().toISOString(),
};

async function ensureDatabase() {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY,
      order_code TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      address TEXT NOT NULL,
      establishment TEXT NOT NULL,
      driver_name TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('READY','IN_TRANSIT','ARRIVING','ARRIVED','DELIVERED')),
      eta_minutes INTEGER NOT NULL,
      distance_km REAL NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_deliveries_status_updated ON deliveries(status, updated_at)'),
  ]);
}

function mapRow(row: Record<string, unknown>): PersistedDelivery {
  return {
    id: Number(row.id), orderCode: String(row.order_code), customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone), address: String(row.address), establishment: String(row.establishment),
    driverName: String(row.driver_name), status: String(row.status) as PersistedDelivery['status'],
    etaMinutes: Number(row.eta_minutes), distanceKm: Number(row.distance_km), updatedAt: String(row.updated_at),
  };
}

export async function getCurrentDelivery() {
  await ensureDatabase();
  const row = await env.DB.prepare('SELECT * FROM deliveries ORDER BY updated_at DESC LIMIT 1').first<Record<string, unknown>>();
  if (row) return mapRow(row);
  await saveDelivery(seed);
  return seed;
}

export async function saveDelivery(delivery: PersistedDelivery) {
  await ensureDatabase();
  await env.DB.prepare(`INSERT INTO deliveries (
      id, order_code, customer_name, customer_phone, address, establishment, driver_name, status, eta_minutes, distance_km, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET order_code=excluded.order_code, customer_name=excluded.customer_name,
      customer_phone=excluded.customer_phone, address=excluded.address, establishment=excluded.establishment,
      driver_name=excluded.driver_name, status=excluded.status, eta_minutes=excluded.eta_minutes,
      distance_km=excluded.distance_km, updated_at=excluded.updated_at`)
    .bind(delivery.id, delivery.orderCode, delivery.customerName, delivery.customerPhone, delivery.address,
      delivery.establishment, delivery.driverName, delivery.status, delivery.etaMinutes, delivery.distanceKm, delivery.updatedAt)
    .run();
  await env.DB.prepare('PRAGMA optimize').run();
  return delivery;
}
