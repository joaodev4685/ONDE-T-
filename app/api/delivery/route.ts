import { NextResponse } from 'next/server';
import { getCurrentDelivery, PersistedDelivery, saveDelivery } from '@/db/deliveries';

export const dynamic = 'force-dynamic';
const allowedStatuses = new Set(['READY', 'IN_TRANSIT', 'ARRIVING', 'ARRIVED', 'DELIVERED']);

export async function GET() {
  try { return NextResponse.json(await getCurrentDelivery(), { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return NextResponse.json({ message: 'Não foi possível carregar a entrega agora.' }, { status: 503 }); }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as PersistedDelivery;
    if (!Number.isFinite(body.id) || !allowedStatuses.has(body.status) || !body.customerName?.trim() ||
      !/^\d{10,15}$/.test(body.customerPhone) || !body.address?.trim()) {
      return NextResponse.json({ message: 'Confira os dados da entrega.' }, { status: 400 });
    }
    const delivery: PersistedDelivery = {
      ...body, orderCode: String(body.orderCode).slice(0, 24), customerName: body.customerName.trim().slice(0, 100),
      customerPhone: body.customerPhone.replace(/\D/g, '').slice(0, 15), address: body.address.trim().slice(0, 240),
      establishment: String(body.establishment).trim().slice(0, 120), driverName: String(body.driverName).trim().slice(0, 100),
      etaMinutes: Math.max(0, Math.min(180, Number(body.etaMinutes))), distanceKm: Math.max(0, Math.min(500, Number(body.distanceKm))),
      updatedAt: new Date().toISOString(),
    };
    return NextResponse.json(await saveDelivery(delivery), { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ message: 'Não foi possível salvar a entrega.' }, { status: 503 }); }
}
