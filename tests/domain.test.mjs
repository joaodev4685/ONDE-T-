import assert from 'node:assert/strict';
import test from 'node:test';
import { createWhatsAppUrl, haversineKm, nextStatus, normalizePhone } from '../lib/domain.mjs';

test('normaliza telefone brasileiro para E.164 sem o sinal de mais', () => {
  assert.equal(normalizePhone('(11) 99999-8888'), '5511999998888');
  assert.equal(normalizePhone('+55 11 99999-8888'), '5511999998888');
  assert.throws(() => normalizePhone('123'));
});

test('gera URL wa.me com mensagem codificada', () => {
  const url = createWhatsAppUrl('(11) 99999-8888', 'Seu pedido está chegando!');
  assert.equal(url, 'https://wa.me/5511999998888?text=Seu%20pedido%20est%C3%A1%20chegando!');
});

test('máquina de estados só avança e é idempotente no final', () => {
  assert.equal(nextStatus('READY'), 'IN_TRANSIT');
  assert.equal(nextStatus('ARRIVED'), 'DELIVERED');
  assert.equal(nextStatus('DELIVERED'), 'DELIVERED');
  assert.throws(() => nextStatus('CANCELLED'));
});

test('distância geográfica permanece coerente', () => {
  const distance = haversineKm({ lat: -23.5617, lng: -46.6559 }, { lat: -23.5505, lng: -46.6333 });
  assert.ok(distance > 2 && distance < 3);
});
