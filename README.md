# Onde Tá

PWA de rastreamento de entregas em tempo real para estabelecimentos locais. O produto conecta entregador, cliente e gestor em uma operação simples: o entregador inicia, o cliente acompanha e o gestor observa.

## Experiências entregues

- **Entregador:** criação de entrega, status operacional, avanço de rota e link de aviso via WhatsApp.
- **Cliente:** mapa ao vivo, ETA, linha do tempo, permissão contextual de localização e contato com o entregador.
- **Gestor:** indicadores, desempenho semanal, mapa operacional e lista de entregas recentes.
- **PWA:** manifest, instalação standalone e service worker que preserva apenas o shell público; respostas privadas de `/api` nunca são cacheadas.

## Arquitetura

- Vinext/React 19 + TypeScript
- Tailwind CSS como base, com sistema visual próprio em CSS
- Cloudflare D1 para persistência estruturada
- Drizzle ORM para schema e migrations
- Sites para build e publicação Cloudflare Workers-compatible
- BroadcastChannel para sincronização imediata entre abas, com D1 como fonte durável

## Executar localmente

```bash
pnpm install
pnpm run dev
```

Abra `http://localhost:3000`. Use o seletor superior para alternar entre Entregador, Cliente e Gestor. Para testar simultaneamente, abra três janelas com `?view=driver`, `?view=customer` e `?view=manager`.

## Qualidade

```bash
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
```

## Banco e migrations

O binding lógico D1 é `DB` em `.openai/hosting.json`. O schema está em `db/schema.ts` e a aplicação também cria as tabelas idempotentemente no primeiro acesso para uma ativação segura. Gere novas migrations com `pnpm run db:generate`.

## Mapas e localização

Esta primeira versão publica um mapa vetorial leve, sem depender de token externo, e simula visualmente o avanço conforme o status da entrega. `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` está reservado para o próximo passo de navegação viária real. A localização do cliente é solicitada somente depois de uma explicação contextual.

No navegador móvel, rastreamento em segundo plano sofre limitações do sistema operacional. Para operação contínua, mantenha o PWA em primeiro plano; um aplicativo nativo ou integração específica será necessário para garantia total em background.

## Segurança e privacidade

- A implantação inicial é privada e exige acesso autorizado.
- A API valida telefone, status, tamanho e limites numéricos no servidor.
- Localização e respostas da API não entram no cache do service worker.
- Nunca adicione chaves reais ao Git; use variáveis do ambiente publicado.

## Próximos passos de produção

Mapbox Directions real, tokens públicos assinados por entrega, autenticação de papéis, trilha GPS com realtime server-side e convites de entregador. A interface e a máquina operacional atuais já deixam esses pontos isolados para evolução sem redesenho do produto.
