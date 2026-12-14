/**
 * VPS MANAGER ANDROID — WEB NATIVE PORTFOLIO DEMO ENGINE
 * Autonomous mock bridge simulating native Android Capacitor plugins + Live VPS Telemetry:
 * - Invented host: vps-sentinel-demo (8 vCPUs ARM64, 16 GB RAM, 200 GB NVMe)
 * - Live fluctuating CPU/RAM/Load & background processes
 * - Real-time attacker IP detection & Kernel IPSET O(1) permanent banning
 */

(function () {
  'use strict';

  console.log('🛡️ Web Demo Mock Engine inicializado — Telemetria & Defesa ao Vivo Ativas');

  const ATTACKER_POOL = [
    { prefix: '185.220.101', country: 'DE', isp: 'AS205100 Tor Exit / Hetzner', port: 22, reason: 'SSH Brute-Force (root/admin)', cat: 'SSHD' },
    { prefix: '45.155.205', country: 'RU', isp: 'AS49870 VDSina / Moscow', port: 8080, reason: 'Sonda SYN / Exploit Scanner', cat: 'FIREWALL' },
    { prefix: '198.51.100', country: 'CN', isp: 'AS4134 ChinaNet Backbone', port: 443, reason: 'Varredura /.env & /wp-login.php', cat: 'FIREWALL' },
    { prefix: '203.0.113', country: 'US', isp: 'AS14061 DigitalOcean LLC', port: 5432, reason: 'Tentativa de conexão PostgreSQL externa', cat: 'FIREWALL' },
    { prefix: '103.145.12', country: 'SG', isp: 'AS138915 CloudIE Networks', port: 6379, reason: 'Redis Unauth RCE Probe', cat: 'OSINT' },
    { prefix: '91.240.118', country: 'NL', isp: 'AS9009 M247 Europe SRL', port: 22, reason: 'Dicionário SSH (142 falhas/min)', cat: 'SSHD' },
    { prefix: '162.247.74', country: 'FR', isp: 'AS16276 OVH SAS', port: 3306, reason: 'Portscan agressivo L4 SYN', cat: 'FIREWALL' },
    { prefix: '43.134.88', country: 'HK', isp: 'AS132203 Tencent Cloud', port: 5678, reason: 'Enumeração API n8n não autorizada', cat: 'CERT' }
  ];

  const BASE_CONTAINERS = [
    { id: 'a1b2c3d4e5f6', name: 'n8n-agents-core', image: 'n8nio/n8n:latest', status: 'Up 14 days (healthy)', running: true, ports: '127.0.0.1:5678->5678/tcp' },
    { id: 'b2c3d4e5f6a1', name: 'redis-sentinel', image: 'redis:7-alpine', status: 'Up 62 days (healthy)', running: true, ports: '127.0.0.1:6379->6379/tcp' },
    { id: 'c3d4e5f6a1b2', name: 'postgres-audit', image: 'postgres:16-alpine', status: 'Up 62 days (healthy)', running: true, ports: '127.0.0.1:5432->5432/tcp' },
    { id: 'd4e5f6a1b2c3', name: 'caddy-ingress', image: 'caddy:2-alpine', status: 'Up 62 days (healthy)', running: true, ports: '0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp' },
    { id: 'e5f6a1b2c3d4', name: 'sentinel-vps-api', image: 'agencyx/sentinel-api:latest', status: 'Up 21 days (healthy)', running: true, ports: '100.64.0.42:5059->5059/tcp' },
    { id: 'f6a1b2c3d4e5', name: 'osint-cert-api', image: 'agencyx/osint-hunter:latest', status: 'Up 21 days (healthy)', running: true, ports: '100.64.0.42:5060->5060/tcp' },
    { id: '0a1b2c3d4e5f', name: 'fail2ban-ipset', image: 'crazymax/fail2ban:latest', status: 'Up 62 days (healthy)', running: true, ports: 'host-net (ipset O(1))' },
    { id: '1b2c3d4e5f6a', name: 'discord-security-bridge', image: 'agencyx/discord-bridge:latest', status: 'Up 18 days (healthy)', running: true, ports: '100.64.0.42:5061->5061/tcp' }
  ];

  const BASE_PROCESSES = [
    { pid: 1120, user: 'node', command: 'n8n-agents-core (worker-pool)', baseCpu: 6.8, baseMem: 11.4, state: 'R (running)' },
    { pid: 1450, user: 'root', command: 'sentinel-vps-api :5059', baseCpu: 2.9, baseMem: 4.2, state: 'S (sleeping)' },
    { pid: 1502, user: 'osint', command: 'python3 osint_cert_hunter.py', baseCpu: 4.1, baseMem: 5.8, state: 'R (running)' },
    { pid: 912, user: 'postgres', command: 'postgres: audit_wal_writer', baseCpu: 2.2, baseMem: 8.6, state: 'S (sleeping)' },
    { pid: 788, user: 'root', command: 'fail2ban-server --ipset-sync', baseCpu: 1.7, baseMem: 2.1, state: 'R (running)' },
    { pid: 604, user: 'caddy', command: 'caddy run --config Caddyfile', baseCpu: 1.3, baseMem: 1.9, state: 'S (sleeping)' },
    { pid: 840, user: 'redis', command: 'redis-server 127.0.0.1:6379', baseCpu: 0.9, baseMem: 2.4, state: 'S (sleeping)' },
    { pid: 512, user: 'root', command: 'dockerd --iptables=true', baseCpu: 1.4, baseMem: 3.1, state: 'S (sleeping)' }
  ];

  const simState = {
    seq: 104,
    cpuPercent: 18.4,
    load1: 0.42,
    load5: 0.36,
    load15: 0.29,
    ramUsedGb: 6.42,
    ramTotalGb: 16.0,
    swapUsedGb: 0.38,
    swapTotalGb: 4.0,
    diskUsedGb: 77.7,
    diskTotalGb: 200.0,
    permanentBans: 5618,
    fail2banTotal: 5618,
    iptablesDrops: 14892,
    osintCatalogTotal: 4829,
    certAutosTotal: 84,
    processes: [],
    recentBans: [],
    realtimeEvents: [],
    catalogItems: [],
    logs: []
  };

  function randDelta(range) {
    return (Math.random() - 0.48) * range;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function createBanRecord(offsetMs = 0) {
    const tpl = ATTACKER_POOL[Math.floor(Math.random() * ATTACKER_POOL.length)];
    const octet = Math.floor(Math.random() * 230) + 12;
    const ip = `${tpl.prefix}.${octet}`;
    const ts = new Date(Date.now() - offsetMs).toISOString();
    const score = Math.floor(Math.random() * 14) + 86;

    return {
      ip,
      country: tpl.country,
      isp: tpl.isp,
      port: tpl.port,
      category: tpl.cat,
      reason: tpl.reason,
      threat_score: score,
      permanent: true,
      firewall_status: 'PERMANENT_DROP (ipset O(1))',
      target_ports: [tpl.port, 22, 443].filter((v, i, a) => a.indexOf(v) === i),
      total_hits: Math.floor(Math.random() * 65) + 8,
      timestamp: ts,
      occurrences: [
        {
          timestamp: ts,
          type: tpl.cat,
          details: `${tpl.reason} na porta TCP/${tpl.port} — banido em O(1) via ipset PERMANENT_BANS`
        }
      ]
    };
  }

  function tickTelemetry() {
    simState.cpuPercent = Number(clamp(simState.cpuPercent + randDelta(5.5), 11.2, 42.8).toFixed(1));
    simState.load1 = Number(clamp(simState.load1 + randDelta(0.14), 0.18, 1.35).toFixed(2));
    simState.load5 = Number(clamp(simState.load5 + randDelta(0.06), 0.16, 0.95).toFixed(2));
    simState.load15 = Number(clamp(simState.load15 + randDelta(0.03), 0.14, 0.78).toFixed(2));
    simState.ramUsedGb = Number(clamp(simState.ramUsedGb + randDelta(0.28), 5.6, 8.9).toFixed(2));
    simState.swapUsedGb = Number(clamp(simState.swapUsedGb + randDelta(0.04), 0.25, 0.72).toFixed(2));
    simState.iptablesDrops += Math.floor(Math.random() * 5) + 1;

    simState.processes = BASE_PROCESSES.map((p) => {
      const cpu = Number(clamp(p.baseCpu + randDelta(2.4), 0.3, 18.5).toFixed(1));
      const mem = Number(clamp(p.baseMem + randDelta(0.4), 0.8, 16.0).toFixed(1));
      return {
        pid: p.pid,
        user: p.user,
        command: p.command,
        cpu_percent: cpu,
        memory_percent: mem,
        state: cpu > 3.5 ? 'R (running)' : p.state
      };
    }).sort((a, b) => b.cpu_percent - a.cpu_percent);
  }

  function triggerLiveBanEvent() {
    const rec = createBanRecord(0);
    simState.seq += 1;
    simState.permanentBans += 1;
    simState.fail2banTotal += 1;
    simState.osintCatalogTotal += 1;
    simState.iptablesDrops += Math.floor(Math.random() * 12) + 3;
    if (rec.category === 'CERT') simState.certAutosTotal += 1;

    simState.recentBans.unshift(rec);
    simState.recentBans = simState.recentBans.slice(0, 20);

    simState.catalogItems.unshift(rec);
    simState.catalogItems = simState.catalogItems.slice(0, 120);

    const ev = {
      seq: simState.seq,
      ts: rec.timestamp,
      category: rec.category,
      title: `IP ${rec.ip} banido permanentemente`,
      details: `${rec.reason} (porta TCP/${rec.port} • ${rec.country} • ${rec.isp})`,
      ip: rec.ip,
      severity: 'CRITICAL'
    };
    simState.realtimeEvents.unshift(ev);
    simState.realtimeEvents = simState.realtimeEvents.slice(0, 50);

    simState.logs.unshift({
      id: `ban_${simState.seq}`,
      timestamp: rec.timestamp,
      source: 'IPSET-KERNEL',
      category: rec.category,
      severity: 'BLOCK',
      message: `[BAN PERPÉTUO #${simState.permanentBans}] ${rec.ip} (${rec.country}) bloqueado — ${rec.reason} na porta ${rec.port}/tcp`,
      ip: rec.ip
    });
    simState.logs = simState.logs.slice(0, 200);

    return ev;
  }

  // Seed initial demo bans & processes
  tickTelemetry();
  for (let i = 0; i < 10; i++) {
    const seeded = createBanRecord((10 - i) * 18000);
    simState.recentBans.unshift(seeded);
    simState.catalogItems.unshift(seeded);
    simState.logs.unshift({
      id: `seed_${i}`,
      timestamp: seeded.timestamp,
      source: 'FAIL2BAN',
      category: seeded.category,
      severity: 'BLOCK',
      message: `[IPSET DROP] ${seeded.ip} (${seeded.country} • ${seeded.isp}) — ${seeded.reason}`,
      ip: seeded.ip
    });
  }

  // Realistic Linux System Outputs for Terminal Console
  const TERMINAL_COMMANDS = {
    'help': `Comandos disponíveis no Terminal Root da VPS Demo:
  • uptime            Tempo de atividade e load average
  • free -m / -h      Uso detalhado de memória RAM e Swap
  • df -h /           Espaço em disco NVMe
  • ps aux            Processos ativos em segundo plano
  • docker ps         Status dos containers de produção
  • fail2ban-client   Status das jails e IPs banidos
  • iptables -L -n    Regras de firewall e estatísticas de DROP
  • ss -tulnp         Portas e sockets em escuta no host
  • clear             Limpar console do terminal`,

    'uptime': () => ` ${new Date().toTimeString().slice(0, 8)} up 62 days, 14:18,  1 user,  load average: ${simState.load1}, ${simState.load5}, ${simState.load15}`,

    'free -m': () => {
      const usedMb = Math.round(simState.ramUsedGb * 1024);
      const totalMb = Math.round(simState.ramTotalGb * 1024);
      const availMb = totalMb - usedMb;
      const swapUsedMb = Math.round(simState.swapUsedGb * 1024);
      return `               total        used        free      shared  buff/cache   available
Mem:           ${totalMb}        ${usedMb}        ${Math.max(512, availMb - 2100)}         248        2100        ${availMb}
Swap:           4096         ${swapUsedMb}        ${4096 - swapUsedMb}`;
    },

    'free -h': () => `               total        used        free      shared  buff/cache   available
Mem:           16.0Gi       ${simState.ramUsedGb}Gi       ${(16.0 - simState.ramUsedGb).toFixed(1)}Gi       248Mi       2.1Gi       ${(16.0 - simState.ramUsedGb + 1.8).toFixed(1)}Gi
Swap:          4.0Gi       ${Math.round(simState.swapUsedGb * 1024)}Mi       ${(4.0 - simState.swapUsedGb).toFixed(1)}Gi`,

    'df -h /': `Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1  200G   78G  122G  39% /`,

    'ps aux': () => {
      const header = 'USER       PID %CPU %MEM STAT COMMAND';
      const rows = simState.processes.map((p) =>
        `${p.user.padEnd(10)} ${String(p.pid).padStart(4)} ${String(p.cpu_percent).padStart(4)} ${String(p.memory_percent).padStart(4)} ${p.state.slice(0, 1).padEnd(4)} ${p.command}`
      );
      return [header, ...rows].join('\n');
    },

    'uname -a': `Linux vps-sentinel-demo 6.8.0-1017-oracle #19-Ubuntu SMP PREEMPT_DYNAMIC ARM64 aarch64 GNU/Linux`,

    'whoami': `root`,

    'docker ps': `CONTAINER ID   IMAGE                          COMMAND                  CREATED        STATUS                    PORTS                                      NAMES
a1b2c3d4e5f6   n8nio/n8n:latest               "tini -- /docker-ent…"   14 days ago    Up 14 days (healthy)      127.0.0.1:5678->5678/tcp                   n8n-agents-core
b2c3d4e5f6a1   redis:7-alpine                 "docker-entrypoint.s…"   62 days ago    Up 62 days (healthy)      127.0.0.1:6379->6379/tcp                   redis-sentinel
c3d4e5f6a1b2   postgres:16-alpine             "docker-entrypoint.s…"   62 days ago    Up 62 days (healthy)      127.0.0.1:5432->5432/tcp                   postgres-audit
d4e5f6a1b2c3   caddy:2-alpine                 "caddy run --config …"   62 days ago    Up 62 days (healthy)      0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp   caddy-ingress
e5f6a1b2c3d4   agencyx/sentinel-api:latest    "node /app/server.js"    21 days ago    Up 21 days (healthy)      100.64.0.42:5059->5059/tcp                 sentinel-vps-api
f6a1b2c3d4e5   agencyx/osint-hunter:latest    "python3 /app/main.py"   21 days ago    Up 21 days (healthy)      100.64.0.42:5060->5060/tcp                 osint-cert-api
0a1b2c3d4e5f   crazymax/fail2ban:latest       "/init"                  62 days ago    Up 62 days (healthy)                                                 fail2ban-ipset
1b2c3d4e5f6a   agencyx/discord-bridge:latest  "node /app/bridge.js"    18 days ago    Up 18 days (healthy)                                                 discord-security-bridge`,

    'fail2ban-client status': `Status
|- Number of jail:      4
\`- Jail list:          sshd, recidive, caddy-auth, portscan-drop`,

    'fail2ban-client status sshd': () => {
      const sampleIps = simState.recentBans.slice(0, 4).map((b) => b.ip).join(' ');
      return `Status for the jail: sshd
|- Filter
|  |- Currently failed: ${Math.floor(Math.random() * 5) + 2}
|  |- Total failed:     ${simState.iptablesDrops.toLocaleString('en-US')}
|  \`- File list:        /var/log/auth.log
\`- Actions
   |- Currently banned: ${simState.permanentBans.toLocaleString('en-US')} (Modo Permanente Bantime = -1)
   |- Total banned:     ${simState.fail2banTotal.toLocaleString('en-US')}
   \`- Banned IP list:   ${sampleIps} ... [${simState.permanentBans.toLocaleString('pt-BR')} IPs no IPSET]`;
    },

    'ss -tulnp': `Netid State  Recv-Q Send-Q    Local Address:Port    Peer Address:PortProcess
tcp   LISTEN 0      4096       127.0.0.1:5678            0.0.0.0:*    users:(("node",pid=1120,fd=19))
tcp   LISTEN 0      511        127.0.0.1:6379            0.0.0.0:*    users:(("redis-server",pid=840,fd=6))
tcp   LISTEN 0      244        127.0.0.1:5432            0.0.0.0:*    users:(("postgres",pid=912,fd=7))
tcp   LISTEN 0      4096     100.64.0.42:5059            0.0.0.0:*    users:(("node",pid=1450,fd=22))
tcp   LISTEN 0      4096     100.64.0.42:5060            0.0.0.0:*    users:(("python3",pid=1502,fd=4))
tcp   LISTEN 0      4096          0.0.0.0:443             0.0.0.0:*    users:(("caddy",pid=604,fd=8))
tcp   LISTEN 0      128           0.0.0.0:22              0.0.0.0:*    users:(("sshd",pid=710,fd=3))`
  };

  const AGENT_RESPONSES = {
    sentinel: (msg) => {
      const q = msg.toLowerCase();
      if (q.includes('cpu') || q.includes('load') || q.includes('recurso') || q.includes('process')) {
        return `📊 **Status de Telemetria CPU & Host:**
- **CPU:** 8 vCPUs ARM64 Neoverse N1 operando em **${simState.cpuPercent}%** de carga média.
- **Load Averages:** \`${simState.load1}, ${simState.load5}, ${simState.load15}\` (estabilidade total).
- **RAM:** ${simState.ramUsedGb} GB utilizados de ${simState.ramTotalGb.toFixed(1)} GB (${((simState.ramUsedGb / simState.ramTotalGb) * 100).toFixed(1)}%).
- **Swap:** ${Math.round(simState.swapUsedGb * 1024)} MB utilizados de 4.0 GB.`;
      }
      if (q.includes('docker') || q.includes('container')) {
        return `🐳 **Topologia Docker em Produção (8/8 Containers Ativos):**
- \`n8n-agents-core\`: **Up 14d (healthy)** — Porta 5678
- \`redis-sentinel\`: **Up 62d (healthy)** — Cache de sessões e rate-limit
- \`postgres-audit\`: **Up 62d (healthy)** — Dossiês e trilhas de auditoria
- \`sentinel-vps-api\`: **Up 21d (healthy)** — Porta 5059 (:5059)
- \`osint-cert-api\`: **Up 21d (healthy)** — Porta 5060 (:5060)
- \`caddy-ingress\`: **Up 62d (healthy)** — TLS 1.3 automático`;
      }
      return `🖥️ **Sentinel SRE Responde:**
Host \`vps-sentinel-demo\` (Tailscale \`100.64.0.42\`) operando a **${simState.cpuPercent}% CPU** e **${simState.ramUsedGb} GB RAM**. Todos os 8 containers e processos de monitoramento em segundo plano estão saudáveis.`;
    },

    guardian: (msg) => {
      const q = msg.toLowerCase();
      if (q.includes('firewall') || q.includes('iptables') || q.includes('ban')) {
        return `🛡️ **Status de Defesa de Perímetro (Zero-Trust Kernel):**
- **IPs Permanentemente Bloqueados:** \`${simState.permanentBans.toLocaleString('pt-BR')} IPs\` no IPSET do Kernel Linux.
- **Complexidade de Busca:** \`O(1)\` sem perda de pacotes ou degradação de CPU.
- **Pacotes Descartados:** ${simState.iptablesDrops.toLocaleString('pt-BR')} pacotes hostis dropados.
- **Último Ban:** \`${simState.recentBans[0]?.ip || '198.51.100.77'}\` (${simState.recentBans[0]?.reason || 'Sonda SSH'}).`;
      }
      return `🛡️ **Guardian Responde:**
Perímetro do Kernel Linux blindado com **${simState.permanentBans.toLocaleString('pt-BR')} IPs** em bloqueio perpétuo no IPSET. Nenhum tráfego hostil atinge a camada de aplicação.`;
    },

    osint: () => `🕵️ **Cyber OSINT Threat Hunter Responde:**
- **Catálogo Global de Invasores:** ${simState.osintCatalogTotal.toLocaleString('pt-BR')} nós hostis indexados.
- **Último Alvo Correlacionado:** \`${simState.recentBans[0]?.ip || '185.220.101.44'}\` (${simState.recentBans[0]?.isp || 'AS205100'}).
- **Enriquecimento Forense:** Consultas Shodan, RIPE NCC, ARIN e APNIC executadas em segundo plano.`,

    cert: () => `⚖️ **International CERT & RFC 2142 Gateway Responde:**
- **Autos Formais Registrados:** ${simState.certAutosTotal} notificações internacionais emitidas (\`AGX-CERT-2026-*\`).
- **Destinatários Notificados:** CISA / US-CERT, CNCERT, CERT.br, NCSC-UK e ISPs de trânsito.`
  };

  function buildOverviewPayload() {
    tickTelemetry();
    const freeGb = Number((simState.diskTotalGb - simState.diskUsedGb).toFixed(1));
    return {
      ok: true,
      timestamp: new Date().toLocaleString('pt-BR'),
      hostname: 'vps-sentinel-demo',
      ip_tailscale: '100.64.0.42',
      uptime: '62 dias, 14 horas',
      cpu: {
        percent: simState.cpuPercent,
        cores: 8,
        model: 'ARM64 Neoverse N1',
        load_avg_1_5_15m: [simState.load1, simState.load5, simState.load15]
      },
      memory: {
        total_gb: simState.ramTotalGb,
        used_gb: simState.ramUsedGb,
        available_gb: Number((simState.ramTotalGb - simState.ramUsedGb).toFixed(2)),
        percent: Number(((simState.ramUsedGb / simState.ramTotalGb) * 100).toFixed(1))
      },
      swap: {
        total_gb: simState.swapTotalGb,
        used_gb: simState.swapUsedGb,
        percent: Number(((simState.swapUsedGb / simState.swapTotalGb) * 100).toFixed(1))
      },
      disk: {
        total_gb: simState.diskTotalGb,
        used_gb: simState.diskUsedGb,
        free_gb: freeGb,
        percent: Number(((simState.diskUsedGb / simState.diskTotalGb) * 100).toFixed(1))
      },
      top_cpu_processes: simState.processes,
      containers: BASE_CONTAINERS
    };
  }

  function buildFirewallPayload() {
    const sampleDrops = simState.recentBans.slice(0, 8).map((b) =>
      `DROP all -- enp0s6 * ${b.ip}/32 0.0.0.0/0 /* ${b.reason} */`
    );
    return {
      ok: true,
      status: 'active',
      mode: 'PERMANENT_IPSET_O1',
      fail2ban_permanent: true,
      fail2ban_bantime: '-1',
      ipset_name: 'PERMANENT_BANS',
      permanent_ban_count: simState.permanentBans,
      total_banned_fail2ban: simState.fail2banTotal,
      total_iptables_drops: simState.iptablesDrops,
      whitelist_kernel_count: 22,
      active_iptables_drops: sampleDrops,
      recent_bans: simState.recentBans.slice(0, 8)
    };
  }

  // Mock Native Bridge implementation
  window.WebMockBridge = {
    getSimState() {
      return simState;
    },

    async getStatus() {
      return {
        ok: true,
        mode: 'portfolio-demo',
        isNative: false,
        isWebMock: true,
        uptime: '62 dias, 14 horas',
        ip: '100.64.0.42',
        hostname: 'vps-sentinel-demo',
        tailscale: 'mock-connected (100.64.0.0/10)',
        activeAgents: 4,
        iptablesBans: simState.permanentBans,
        timestamp: new Date().toISOString()
      };
    },

    async vpsRequest(args) {
      const { path, body } = args || {};
      const cleanPath = String(path || '').split('?')[0];

      if (cleanPath === '/api/vps/overview') {
        return buildOverviewPayload();
      }

      if (cleanPath === '/api/vps/containers') {
        return { ok: true, containers: BASE_CONTAINERS };
      }

      if (cleanPath === '/api/vps/firewall/status') {
        return buildFirewallPayload();
      }

      if (cleanPath === '/api/vps/events/realtime') {
        const ev = triggerLiveBanEvent();
        return {
          ok: true,
          latest_seq: simState.seq,
          permanent_ban_count: simState.permanentBans,
          events: [ev]
        };
      }

      if (cleanPath === '/api/vps/security/threats') {
        return {
          ok: true,
          recent_incidents: simState.recentBans.slice(0, 12).map((b) => ({
            timestamp: b.timestamp,
            category: b.category,
            title: `Ban perpétuo: ${b.ip}`,
            details: `${b.reason} (${b.country} • ${b.isp})`,
            ip: b.ip
          }))
        };
      }

      if (cleanPath === '/api/vps/security/whitelist') {
        return {
          ok: true,
          active_whitelisted_ips: ['100.64.0.0/10', '100.64.0.42', '127.0.0.1'],
          tailscale_nodes: {
            vps: { hostname: 'vps-sentinel-demo', tailscale_ips: ['100.64.0.42'], online: true, os: 'linux (ARM64)' },
            android: { hostname: 'galaxy-s24-ultra-knox', tailscale_ips: ['100.64.0.88'], online: true, os: 'android' },
            workstation: { hostname: 'admin-macbook-pro', tailscale_ips: ['100.64.0.15'], online: true, os: 'macos' }
          }
        };
      }

      if (cleanPath === '/api/osint/summary') {
        return {
          ok: true,
          total_catalog_ips: simState.osintCatalogTotal,
          total_countries: 42,
          shodan_attackers_with_cves: 1284
        };
      }

      if (cleanPath === '/api/osint/catalog' || cleanPath === '/api/vps/ips/occurrences') {
        return {
          ok: true,
          total_catalog_ips: simState.osintCatalogTotal,
          total_permanent_blocked: simState.permanentBans,
          items: simState.catalogItems
        };
      }

      if (cleanPath === '/api/osint/denuncias_log') {
        return {
          ok: true,
          total: simState.certAutosTotal,
          logs: simState.recentBans.slice(0, 6).map((b, idx) =>
            `[AGX-CERT-2026-${84 - idx}] Auto RFC 2142 enviado para ${b.isp} referente ao IP ${b.ip} (${b.reason})`
          )
        };
      }

      if (cleanPath === '/api/vps/logs/full') {
        if (path && path.includes('report=')) {
          return { ok: false, fallbackToEmbedded: true };
        }
        return {
          ok: true,
          logs: simState.logs,
          reports_list: [
            'relatorio_completo_livro1_sentinel.md',
            'relatorio_completo_livro2_guardian.md',
            'relatorio_completo_livro3_osint_cert.md'
          ]
        };
      }

      if (cleanPath === '/api/vps/system/exec') {
        const cmd = ((body && body.command) || '').trim();
        const entry = TERMINAL_COMMANDS[cmd];
        const output = (typeof entry === 'function' ? entry() : entry) ||
          (cmd.startsWith('fail2ban') ? TERMINAL_COMMANDS['fail2ban-client status sshd']() :
          (cmd.startsWith('docker') ? TERMINAL_COMMANDS['docker ps'] :
          (cmd.startsWith('ps') || cmd.startsWith('top') ? TERMINAL_COMMANDS['ps aux']() :
          (cmd.startsWith('iptables') ? `Chain INPUT (policy DROP ${simState.iptablesDrops} packets)\n pkts bytes target     prot opt in     out     source               destination\n ${simState.permanentBans}  248K DROP       0    --  enp0s6 *       0.0.0.0/0            0.0.0.0/0            match-set PERMANENT_BANS src` :
          `[DEMO ROOT SSH: OK]\nComando: ${cmd}\nRetorno: Executado com código de saída 0 no ambiente de demonstração.`))));

        return { ok: true, command: cmd, stdout: output, stderr: '', code: 0 };
      }

      if (cleanPath === '/api/vps/security/audit-deep') {
        return {
          ok: true,
          timestamp: new Date().toISOString(),
          score: 100,
          status: 'SECURE_PASS',
          checks: [
            { name: 'SSHD Root Password Auth', result: 'DISABLED (Keys Only)', status: 'PASS' },
            { name: 'Kernel IPSET Drop Filter', result: `ACTIVE (${simState.permanentBans.toLocaleString('pt-BR')} IPs)`, status: 'PASS' },
            { name: 'Fail2ban Recidive Jail', result: 'ACTIVE (Bantime = -1)', status: 'PASS' },
            { name: 'Tailscale ACL Zero-Trust', result: 'ENFORCED (100.64.0.0/10)', status: 'PASS' },
            { name: 'Samsung Knox Hardware Vault', result: 'VERIFIED', status: 'PASS' },
            { name: 'Daily Encrypted Cold Backup', result: 'VALIDATED SHA-256', status: 'PASS' }
          ]
        };
      }

      if (cleanPath === '/api/vps/repos/check') {
        return {
          ok: true,
          timestamp: new Date().toISOString(),
          repos: [
            { name: 'vps-manager-android', branch: 'main', clean: true, commits_ahead: 0 },
            { name: 'agencyx-core', branch: 'main', clean: true, commits_ahead: 0 },
            { name: 'osint-cert-hunter', branch: 'main', clean: true, commits_ahead: 0 },
            { name: 'sentinel-kernel-shield', branch: 'main', clean: true, commits_ahead: 0 }
          ]
        };
      }

      if (cleanPath === '/api/vps/firewall/block') {
        const target = (body && body.target) || `198.51.100.${Math.floor(Math.random() * 200 + 20)}`;
        simState.permanentBans += 1;
        simState.fail2banTotal += 1;
        const manualRec = {
          ip: target,
          country: 'XX',
          isp: 'Manual Block / Admin NOC',
          port: 22,
          category: 'FIREWALL',
          reason: (body && body.reason) || 'Bloqueio manual via painel NOC',
          threat_score: 100,
          permanent: true,
          firewall_status: 'PERMANENT_DROP (ipset O(1))',
          target_ports: [22, 80, 443],
          total_hits: 1,
          timestamp: new Date().toISOString(),
          occurrences: [{ timestamp: new Date().toISOString(), type: 'FIREWALL', details: 'Bloqueado manualmente pelo Admin' }]
        };
        simState.recentBans.unshift(manualRec);
        simState.catalogItems.unshift(manualRec);
        return {
          ok: true,
          message: `IP ${target} inserido com sucesso no ipset permanente do Kernel`,
          target,
          permanent_count: simState.permanentBans
        };
      }

      if (cleanPath === '/api/vps/firewall/mass-block') {
        const b1 = triggerLiveBanEvent();
        const b2 = triggerLiveBanEvent();
        const b3 = triggerLiveBanEvent();
        return {
          ok: true,
          blocked_count: 3,
          permanent_count: simState.permanentBans,
          message: `Varredura em massa: ${b1.ip}, ${b2.ip} e ${b3.ip} banidos no IPSET!`
        };
      }

      if (cleanPath === '/api/vps/firewall/unblock') {
        const target = (body && body.target) || '';
        simState.permanentBans = Math.max(0, simState.permanentBans - 1);
        simState.catalogItems = simState.catalogItems.filter((it) => it.ip !== target);
        return { ok: true, message: `IP ${target} removido do ipset`, target };
      }

      if (cleanPath === '/api/vps/reports/send') {
        return {
          ok: true,
          message: `Relatório SRE (${simState.permanentBans.toLocaleString('pt-BR')} bans • CPU ${simState.cpuPercent}%) enviado ao Discord!`
        };
      }

      return { ok: true, simulated: true, path: cleanPath };
    },

    async fetchDiscordMessages({ channelId, limit = 25 }) {
      return { ok: true, channelId, limit };
    },

    async sendDiscordMessage({ content }) {
      return { ok: true, message_id: 'mock_msg_' + Date.now(), timestamp: new Date().toISOString(), content };
    },

    async callN8nAgent({ agentId, message }) {
      let responderKey = 'sentinel';
      if (agentId === 'fKMt8yAiVhdy6b1G') {
        responderKey = message.toLowerCase().includes('cert') ? 'cert' : 'osint';
      } else if (message.toLowerCase().includes('backup') || message.toLowerCase().includes('firewall') || message.toLowerCase().includes('ban')) {
        responderKey = 'guardian';
      }
      const fn = AGENT_RESPONSES[responderKey] || AGENT_RESPONSES.sentinel;
      return { ok: true, agentId, response: fn(message) };
    },

    async requestNotificationPermission() {
      return { granted: true };
    },

    async notifySecurityAlert(payload) {
      console.log('🔔 [Simulação Notificação Web]:', payload.title, payload.body);
      return { ok: true };
    }
  };

  window.WebMockBiometric = {
    async isAvailable() {
      return { available: true, hasBiometrics: true, type: 'Samsung Knox Fingerprint & Face' };
    },
    async verify() {
      return new Promise((resolve) => {
        setTimeout(() => resolve({ verified: true, method: 'Samsung Knox Hardware Key' }), 350);
      });
    }
  };

  if (!window.Capacitor) {
    window.Capacitor = {
      isNativePlatform: () => false,
      Plugins: {
        VpsBridge: window.WebMockBridge,
        SamsungBiometric: window.WebMockBiometric
      }
    };
  } else {
    window.Capacitor.Plugins = window.Capacitor.Plugins || {};
    window.Capacitor.Plugins.VpsBridge = window.WebMockBridge;
    window.Capacitor.Plugins.SamsungBiometric = window.WebMockBiometric;
  }
})();
