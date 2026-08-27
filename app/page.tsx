'use client';

import {
  ArrowRight, BarChart3, Bell, Bike, Check, CheckCircle2, ChevronRight,
  CircleUserRound, Clock3, Home as HomeIcon, LayoutDashboard, List, LocateFixed, Map,
  MapPin, MessageCircle, Navigation, Package, Phone, Plus,
  Search, Settings, ShieldCheck, Store, TrendingUp,
  UsersRound, Wifi, X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';

type Mode = 'driver' | 'customer' | 'manager';
type DeliveryStatus = 'READY' | 'IN_TRANSIT' | 'ARRIVING' | 'ARRIVED' | 'DELIVERED';

type Delivery = {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  address: string;
  establishment: string;
  driverName: string;
  status: DeliveryStatus;
  etaMinutes: number;
  distanceKm: number;
  updatedAt: string;
};

const seedDelivery: Delivery = {
  id: 1845,
  orderCode: '#1845',
  customerName: 'Ana Paula',
  customerPhone: '5511999998888',
  address: 'Rua Augusta, 1234 — Consolação, São Paulo',
  establishment: 'Restaurante Sabor Caseiro',
  driverName: 'Rafael Oliveira',
  status: 'READY',
  etaMinutes: 12,
  distanceKm: 2.1,
  updatedAt: new Date().toISOString(),
};

const statusMeta: Record<DeliveryStatus, { label: string; eta: number; progress: number }> = {
  READY: { label: 'Pronto para iniciar', eta: 12, progress: 8 },
  IN_TRANSIT: { label: 'A caminho', eta: 8, progress: 43 },
  ARRIVING: { label: 'Está chegando', eta: 3, progress: 76 },
  ARRIVED: { label: 'Chegou', eta: 1, progress: 94 },
  DELIVERED: { label: 'Entregue', eta: 0, progress: 100 },
};

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand ${compact ? 'brand-compact' : ''}`}>
      <span className="brand-mark"><i /></span>
      <span className="brand-type"><strong>Onde Tá</strong>{!compact && <small>Chegou. Simples assim.</small>}</span>
    </span>
  );
}

function StatusBadge({ status }: { status: DeliveryStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><i />{statusMeta[status].label}</span>;
}

function AppHeader({ mode, setMode }: { mode: Mode; setMode: (mode: Mode) => void }) {
  const modes: { id: Mode; label: string; Icon: typeof Bike }[] = [
    { id: 'driver', label: 'Entregador', Icon: Bike },
    { id: 'customer', label: 'Cliente', Icon: MapPin },
    { id: 'manager', label: 'Gestor', Icon: BarChart3 },
  ];
  return (
    <header className="topbar">
      <button className="brand-button" onClick={() => setMode('driver')} aria-label="Onde Tá — início"><Brand /></button>
      <nav className="view-switcher" aria-label="Escolha uma experiência">
        {modes.map(({ id, label, Icon }) => <button key={id} className={mode === id ? 'selected' : ''} onClick={() => setMode(id)}><Icon size={15} />{label}</button>)}
      </nav>
      <div className="header-actions"><button className="icon-button" aria-label="Notificações"><Bell size={18} /><i /></button><button className="avatar" aria-label="Perfil de Rafael">RO</button></div>
    </header>
  );
}

function DriverView({ delivery, onStatus, onNew, baseUrl }: { delivery: Delivery; onStatus: (s: DeliveryStatus) => void; onNew: () => void; baseUrl: string }) {
  const meta = statusMeta[delivery.status];
  const whatsApp = useMemo(() => {
    const phone = delivery.customerPhone.replace(/\D/g, '');
    const message = encodeURIComponent(`Olá, ${delivery.customerName}! Seu pedido do ${delivery.establishment} está a caminho. Acompanhe em tempo real pelo Onde Tá: ${baseUrl}/?view=customer`);
    return `https://wa.me/${phone}?text=${message}`;
  }, [baseUrl, delivery]);

  const nextAction = () => {
    if (delivery.status === 'READY') onStatus('IN_TRANSIT');
    else if (delivery.status === 'IN_TRANSIT') onStatus('ARRIVING');
    else if (delivery.status === 'ARRIVING') onStatus('ARRIVED');
    else if (delivery.status === 'ARRIVED') onStatus('DELIVERED');
  };

  return (
    <section className="driver-stage page-stage">
      <div className="driver-copy">
        <span className="eyebrow"><b /> OPERAÇÃO EM TEMPO REAL</span>
        <h1>Entregas simples.<br /><em>Do jeito certo.</em></h1>
        <p>Três ações, nenhuma confusão. Inicie a rota, avise o cliente e finalize quando chegar.</p>
        <div className="promise-row"><span>01 <b>INICIAR</b></span><span>02 <b>AVISAR</b></span><span>03 <b>ENTREGUE</b></span></div>
        <button className="text-cta" onClick={onNew}><Plus size={17} /> Criar nova entrega</button>
      </div>

      <div className="phone-frame" aria-label="Aplicativo do entregador">
        <div className="phone-island" />
        <div className="phone-screen">
          <div className="mobile-head"><div><small>Olá, Rafael</small><h2>Pronto para rodar?</h2></div><button className="bell" aria-label="Notificações"><Bell size={18} /></button></div>
          <div className="availability"><span><i />Você está disponível</span><b className="toggle on"><i /></b></div>
          <div className="metrics"><article><small>Entregas hoje</small><strong>8</strong><span>+2 esta semana</span></article><article><small>Taxa de sucesso</small><strong>98%</strong><span>Excelente</span></article></div>
          <section className="active-delivery">
            <div className="section-label"><span>{delivery.status === 'DELIVERED' ? 'ÚLTIMA ENTREGA' : 'ENTREGA ATIVA'}</span><StatusBadge status={delivery.status} /></div>
            <h3>Pedido {delivery.orderCode}</h3><p>{delivery.establishment}</p>
            <div className="destination"><MapPin size={18} /><div><small>DESTINO</small><strong>{delivery.address.split('—')[0]}</strong></div><b>{delivery.distanceKm.toFixed(1)} km</b></div>
            <div className="route-line"><span style={{ width: `${meta.progress}%` }} /><i /><i /><i /><i /></div>
            {delivery.status !== 'DELIVERED' ? <button className="primary-action" onClick={nextAction}>{delivery.status === 'READY' ? 'Iniciar rota' : delivery.status === 'ARRIVED' ? 'Marcar como entregue' : 'Avançar entrega'}<ArrowRight size={17} /></button> : <button className="success-action" onClick={onNew}><CheckCircle2 size={17} /> Entrega concluída</button>}
            <a className="secondary-action" href={whatsApp} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Avisar cliente no WhatsApp</a>
          </section>
          <nav className="bottom-nav"><button className="nav-active"><HomeIcon />Início</button><button><List />Entregas</button><button><CircleUserRound />Perfil</button></nav>
        </div>
      </div>
    </section>
  );
}

function MapCanvas({ delivery, manager = false }: { delivery: Delivery; manager?: boolean }) {
  const progress = statusMeta[delivery.status].progress;
  return (
    <div className={`map-canvas ${manager ? 'manager-map' : ''}`}>
      <div className="map-grid" /><div className="park park-one" /><div className="park park-two" />
      <div className="road road-one" /><div className="road road-two" /><div className="road road-three" />
      <svg className="route-path" viewBox="0 0 420 520" preserveAspectRatio="none" aria-hidden="true"><path d="M80 430 C130 390 120 315 210 295 S290 215 320 95" /></svg>
      <div className="origin-dot"><Store size={15} /></div>
      <div className="driver-marker" style={{ offsetDistance: `${Math.max(8, progress)}%` }}><Bike size={manager ? 17 : 22} /></div>
      <div className="destination-marker"><MapPin size={manager ? 22 : 30} fill="currentColor" /></div>
      {!manager && <button className="recenter" aria-label="Centralizar mapa"><LocateFixed size={18} /></button>}
    </div>
  );
}

function CustomerView({ delivery, onStatus }: { delivery: Delivery; onStatus: (s: DeliveryStatus) => void }) {
  const [locationAllowed, setLocationAllowed] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const meta = statusMeta[delivery.status];
  const requestLocation = () => {
    if (!navigator.geolocation) { setLocationMessage('Seu aparelho não oferece localização. O rastreio da entrega continua funcionando.'); return; }
    navigator.geolocation.getCurrentPosition(
      () => { setLocationAllowed(true); setLocationMessage('Localização ativada. O ETA ficou mais preciso.'); },
      () => setLocationMessage('Tudo bem. Você ainda pode acompanhar o entregador pelo endereço informado.'),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };
  return (
    <section className="customer-stage page-stage">
      <div className="tracking-phone">
        <div className="tracking-top"><button aria-label="Voltar"><ChevronRight size={20} /></button><div><b>Pedido {delivery.orderCode}</b><StatusBadge status={delivery.status} /></div><button aria-label="Compartilhar"><Navigation size={18} /></button></div>
        <MapCanvas delivery={delivery} />
        <div className="eta-float"><small>{delivery.status === 'DELIVERED' ? 'Finalizado' : 'Chega em'}</small><strong>{meta.eta ? `${meta.eta} min` : 'Entregue'}</strong></div>
        <div className="tracking-sheet">
          <div className="sheet-handle" />
          <div className="driver-row"><span className="portrait">RO</span><div><strong>{delivery.driverName}</strong><small>Entregador parceiro</small></div><b>★ 4,9</b></div>
          <h2>{delivery.status === 'DELIVERED' ? 'Pedido entregue!' : delivery.status === 'ARRIVED' ? 'Seu entregador chegou.' : 'Sua entrega está a caminho!'}</h2>
          <p>{delivery.status === 'DELIVERED' ? 'Esperamos que tudo tenha chegado perfeito.' : 'Acompanhe cada movimento em tempo real.'}</p>
          <div className="timeline">
            {(['IN_TRANSIT','ARRIVING','ARRIVED','DELIVERED'] as DeliveryStatus[]).map((s, i) => {
              const current = ['READY','IN_TRANSIT','ARRIVING','ARRIVED','DELIVERED'].indexOf(delivery.status);
              const reached = current > i;
              return <span key={s} className={reached ? 'reached' : delivery.status === s ? 'current' : ''}><i>{reached ? <Check size={12} /> : ''}</i><small>{['Saiu','Chegando','Chegou','Entregue'][i]}</small></span>;
            })}
          </div>
          {!locationAllowed && delivery.status !== 'DELIVERED' && <div className="permission-card"><LocateFixed size={22} /><div><b>ETA mais preciso</b><p>Use sua localização apenas durante esta entrega.</p></div><button onClick={requestLocation}>Ativar</button></div>}
          {locationMessage && <p className="location-message" role="status">{locationMessage}</p>}
          <div className="contact-row"><button><MessageCircle size={17} /> Mensagem</button><a href="tel:+5511999998888"><Phone size={17} /> Ligar</a></div>
          {delivery.status === 'IN_TRANSIT' && <button className="demo-progress" onClick={() => onStatus('ARRIVING')}>Simular aproximação <ArrowRight size={15} /></button>}
        </div>
      </div>
      <div className="customer-copy"><span className="eyebrow"><Wifi size={14} /> ACOMPANHAMENTO AO VIVO</span><h1>Confiança que<br /><em>você vê.</em></h1><p>Sem login, sem aplicativo e sem mistério. O cliente abre o link e sabe exatamente onde o pedido está.</p><div className="trust-list"><span><ShieldCheck /> Link seguro e temporário</span><span><Clock3 /> ETA atualizado em tempo real</span><span><MapPin /> Localização com contexto e consentimento</span></div></div>
    </section>
  );
}

function ManagerView({ delivery, onExit }: { delivery: Delivery; onExit: () => void }) {
  return (
    <section className="manager-stage page-stage">
      <aside className="sidebar"><button className="sidebar-brand-button" onClick={onExit} aria-label="Onde Tá — voltar ao app do entregador"><Brand compact /></button><nav><button className="active"><LayoutDashboard />Visão geral</button><button><Map />Mapa ao vivo</button><button><Package />Entregas</button><button><UsersRound />Entregadores</button><button><Settings />Configurações</button></nav><div className="sidebar-profile"><span>SC</span><div><b>Sabor Caseiro</b><small>Plano Onde Tá Plus</small></div><ChevronRight size={16} /></div></aside>
      <main className="dashboard">
        <header className="dashboard-head"><div><span className="eyebrow">GESTÃO INTELIGENTE</span><h1>Bom dia, Mariana.</h1><p>A operação está fluindo bem hoje.</p></div><div><label><Search size={17} /><input aria-label="Buscar" placeholder="Buscar pedido..." /></label><button className="icon-button"><Bell size={18} /></button><button className="manager-avatar">MS</button></div></header>
        <div className="live-strip"><span><i /> Operação ao vivo</span><p><b>3 entregadores</b> estão em rota neste momento.</p><button>Ver mapa <ArrowRight size={15} /></button></div>
        <div className="kpi-grid"><article><div><small>Entregas hoje</small><strong>12</strong><span className="positive"><TrendingUp size={13} /> 18%</span></div><Package /></article><article><div><small>Taxa de conclusão</small><strong>96%</strong><span className="positive"><TrendingUp size={13} /> 4%</span></div><CheckCircle2 /></article><article><div><small>Tempo médio</small><strong>23 <em>min</em></strong><span>−2 min esta semana</span></div><Clock3 /></article><article><div><small>Entregadores ativos</small><strong>3</strong><span>de 5 cadastrados</span></div><Bike /></article></div>
        <div className="dashboard-grid"><section className="chart-card"><div className="card-head"><div><h2>Desempenho diário</h2><p>Entregas concluídas nos últimos 7 dias</p></div><button>Esta semana <ChevronRight size={14} /></button></div><div className="chart"><div className="y-labels"><span>45</span><span>30</span><span>15</span><span>0</span></div><div className="bars">{[48,64,73,92,79,69,58].map((h,i)=><span key={i}><i style={{height:`${h}%`}} /><small>{['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][i]}</small></span>)}</div></div></section><section className="map-card"><div className="card-head"><div><h2>Mapa ao vivo</h2><p>3 entregas em movimento</p></div><StatusBadge status={delivery.status} /></div><MapCanvas delivery={delivery} manager /></section></div>
        <section className="deliveries-card"><div className="card-head"><div><h2>Entregas recentes</h2><p>Acompanhamento automático da operação</p></div><button>Ver todas <ArrowRight size={14} /></button></div><div className="delivery-table"><div className="table-head"><span>Pedido</span><span>Cliente</span><span>Entregador</span><span>Status</span><span>Previsão</span></div><div className="table-row"><span><b>{delivery.orderCode}</b><small>Hoje, 14:32</small></span><span>{delivery.customerName}</span><span className="person"><i>RO</i>{delivery.driverName}</span><StatusBadge status={delivery.status} /><span><b>{statusMeta[delivery.status].eta ? `${statusMeta[delivery.status].eta} min` : 'Finalizada'}</b></span></div><div className="table-row"><span><b>#1844</b><small>Hoje, 14:08</small></span><span>João Santos</span><span className="person"><i>CL</i>Carla Lima</span><StatusBadge status="DELIVERED" /><span><b>22 min</b></span></div></div></section>
      </main>
    </section>
  );
}

function NewDeliveryModal({ close, create }: { close: () => void; create: (d: Partial<Delivery>) => void }) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    create({ customerName: String(data.get('name')), customerPhone: String(data.get('phone')).replace(/\D/g,''), address: String(data.get('address')), orderCode: `#${Math.floor(1850 + Math.random()*50)}`, status:'READY', etaMinutes:12, distanceKm:2.4 });
  };
  return <div className="modal-backdrop" onMouseDown={close}><form className="delivery-modal" onSubmit={submit} onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><div><span className="modal-icon"><Plus /></span><div><small>NOVA ENTREGA</small><h2>Para onde vamos?</h2></div></div><button type="button" onClick={close}><X /></button></div><label>Nome do cliente<input name="name" defaultValue="Ana Paula" required /></label><label>WhatsApp<input name="phone" defaultValue="(11) 99999-8888" required inputMode="tel" /></label><label>Endereço de entrega<textarea name="address" defaultValue="Rua Augusta, 1234 — Consolação, São Paulo" required /></label><div className="privacy-note"><ShieldCheck size={18} /><p><b>Dados protegidos.</b> Usamos estas informações somente durante a entrega.</p></div><button className="modal-submit" type="submit">Criar entrega <ArrowRight size={17} /></button></form></div>;
}

export default function Home() {
  const [mode, setMode] = useState<Mode>('driver');
  const [delivery, setDelivery] = useState<Delivery>(seedDelivery);
  const [runtimeUrl, setRuntimeUrl] = useState(appUrl);
  const [modal, setModal] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get('view');
    const modeTimer = window.setTimeout(() => {
      if (query === 'customer' || query === 'manager') setMode(query);
    }, 0);
    const originTimer = window.setTimeout(() => setRuntimeUrl(window.location.origin), 0);
    fetch('/api/delivery').then(r => r.ok ? r.json() : Promise.reject()).then(data => setDelivery(data as Delivery)).catch(() => undefined);
    const channel = new BroadcastChannel('onde-ta-delivery');
    channel.onmessage = event => setDelivery(event.data);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    return () => { window.clearTimeout(modeTimer); window.clearTimeout(originTimer); channel.close(); };
  }, []);

  const persist = useCallback(async (next: Delivery) => {
    setDelivery(next); setNotice('Atualizado em tempo real');
    const channel = new BroadcastChannel('onde-ta-delivery'); channel.postMessage(next); channel.close();
    try { const response = await fetch('/api/delivery', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(next) }); if (response.ok) setDelivery(await response.json()); } catch { setNotice('Sem conexão — alteração salva neste aparelho'); }
    window.setTimeout(() => setNotice(''), 2200);
  }, []);

  const updateStatus = (status: DeliveryStatus) => persist({ ...delivery, status, etaMinutes: statusMeta[status].eta, updatedAt:new Date().toISOString() });
  const createDelivery = (partial: Partial<Delivery>) => { persist({ ...seedDelivery, ...partial, id:Date.now(), updatedAt:new Date().toISOString() }); setModal(false); };

  return <main className={`app-shell mode-${mode}`}><AppHeader mode={mode} setMode={setMode}/>{mode==='driver'&&<DriverView delivery={delivery} onStatus={updateStatus} onNew={()=>setModal(true)} baseUrl={runtimeUrl}/>} {mode==='customer'&&<CustomerView delivery={delivery} onStatus={updateStatus}/>} {mode==='manager'&&<ManagerView delivery={delivery} onExit={()=>setMode('driver')}/>} {modal&&<NewDeliveryModal close={()=>setModal(false)} create={createDelivery}/>} {notice&&<div className="toast" role="status"><Wifi size={16}/>{notice}</div>}<div className="mobile-mode-nav">{([['driver',Bike,'Entregador'],['customer',MapPin,'Cliente'],['manager',BarChart3,'Gestor']] as const).map(([id,Icon,label])=><button key={id} className={mode===id?'active':''} onClick={()=>setMode(id)}><Icon/>{label}</button>)}</div></main>;
}
