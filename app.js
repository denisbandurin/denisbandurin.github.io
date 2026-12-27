/* ==========================================================================
   Denis Bandurin — Scroll-Driven DevOps Portfolio Engine
   Zero external JS dependencies · Zero innerHTML sinks · Safe DOM APIs
   ========================================================================== */

(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CERT_PATH_ALLOWLIST = /^images\/[a-zA-Z0-9._-]+\.(?:png|jpe?g|webp)$/;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ------------------------------------------------------------------------
     1. Structured Technology Stack (Safe SVG DOM construction, no innerHTML)
     ------------------------------------------------------------------------ */
  const TECH_STACK = [
    { name: 'AWS', sub: 'Cloud Infra', cat: 'cloud', icon: 'cloud' },
    { name: 'Azure', sub: 'Cloud Infra', cat: 'cloud', icon: 'cloud' },
    { name: 'Terraform', sub: 'IaC', cat: 'cloud', icon: 'hex' },
    { name: 'OpenTofu', sub: 'IaC', cat: 'cloud', icon: 'hex' },
    { name: 'FinOps', sub: 'Cost & Scaling', cat: 'cloud', icon: 'chart' },

    { name: 'Docker', sub: 'Containers', cat: 'cicd', icon: 'box' },
    { name: 'Kubernetes', sub: 'Orchestration', cat: 'cicd', icon: 'cluster' },
    { name: 'Helm', sub: 'Charts', cat: 'cicd', icon: 'helm' },
    { name: 'ArgoCD', sub: 'GitOps', cat: 'cicd', icon: 'flow' },
    { name: 'Flux', sub: 'GitOps', cat: 'cicd', icon: 'flow' },

    { name: 'GitHub Actions', sub: 'CI/CD', cat: 'cicd', icon: 'pipe' },
    { name: 'GitLab CI', sub: 'Pipelines', cat: 'cicd', icon: 'pipe' },
    { name: 'Jenkins', sub: 'Legacy CI/CD', cat: 'cicd', icon: 'pipe' },
    { name: 'Platform / IDP', sub: 'Self-Service', cat: 'cicd', icon: 'server' },
    { name: 'SRE (SLI/SLO)', sub: 'Reliability', cat: 'ops', icon: 'pulse' },

    { name: 'Trivy', sub: 'Image / IaC Scan', cat: 'sec', icon: 'shield' },
    { name: 'Checkov', sub: 'Policy / IaC', cat: 'sec', icon: 'check' },
    { name: 'HashiCorp Vault', sub: 'Secrets', cat: 'sec', icon: 'shield' },
    { name: 'Secrets Mgr', sub: 'AWS KMS / IAM', cat: 'sec', icon: 'shield' },
    { name: 'ISO 27001 / BSI', sub: 'BaFin Aware', cat: 'sec', icon: 'check' },

    { name: 'OpenTelemetry', sub: 'Traces / Logs', cat: 'ops', icon: 'eye' },
    { name: 'Prometheus', sub: 'Metrics', cat: 'ops', icon: 'pulse' },
    { name: 'Grafana', sub: 'Dashboards', cat: 'ops', icon: 'chart' },
    { name: 'Linux', sub: 'Systems', cat: 'ops', icon: 'term' },
    { name: 'Bash', sub: 'Scripting', cat: 'ops', icon: 'term' },

    { name: 'Python', sub: 'Automation', cat: 'code', icon: 'code' },
    { name: 'Java', sub: 'Backend', cat: 'code', icon: 'code' },
    { name: 'Spring Boot', sub: 'Framework', cat: 'code', icon: 'leaf' },
    { name: 'PostgreSQL', sub: 'Database', cat: 'code', icon: 'db' },
    { name: 'Git', sub: 'Version Ctrl', cat: 'code', icon: 'branch' }
  ];

  const ICON_SHAPES = {
    cloud: [['path', { d: 'M7 18h10.5a3.5 3.5 0 0 0 .5-6.96A5.5 5.5 0 0 0 7.4 9.5 3.5 3.5 0 0 0 7 18Z' }]],
    hex: [['path', { d: 'M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z' }]],
    shield: [['path', { d: 'M12 3 19 6v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3Z' }]],
    globe: [
      ['circle', { cx: '12', cy: '12', r: '8.5' }],
      ['path', { d: 'M3.5 12h17M12 3.5c2.4 2.5 3.6 5.3 3.6 8.5s-1.2 6-3.6 8.5M12 3.5C9.6 6 8.4 8.8 8.4 12s1.2 6 3.6 8.5' }]
    ],
    server: [
      ['rect', { x: '4', y: '4.5', width: '16', height: '6', rx: '1.5' }],
      ['rect', { x: '4', y: '13.5', width: '16', height: '6', rx: '1.5' }],
      ['circle', { cx: '7.5', cy: '7.5', r: '.7', fill: 'currentColor' }],
      ['circle', { cx: '7.5', cy: '16.5', r: '.7', fill: 'currentColor' }]
    ],
    box: [['path', { d: 'M3.5 13.5h5v5h-5zM9.5 13.5h5v5h-5zM15.5 13.5h5v5h-5zM9.5 7.5h5v5h-5z' }]],
    cluster: [
      ['circle', { cx: '12', cy: '5.5', r: '2' }],
      ['circle', { cx: '5.5', cy: '17.5', r: '2' }],
      ['circle', { cx: '18.5', cy: '17.5', r: '2' }],
      ['path', { d: 'M10.7 7.2 6.8 15.8M13.3 7.2l3.9 8.6M7.5 17.5h9' }]
    ],
    helm: [
      ['circle', { cx: '12', cy: '12', r: '6' }],
      ['circle', { cx: '12', cy: '12', r: '2' }],
      ['path', { d: 'M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5M5.3 5.3l2.5 2.5M16.2 16.2l2.5 2.5M18.7 5.3l-2.5 2.5M7.8 16.2l-2.5 2.5' }]
    ],
    pipe: [
      ['circle', { cx: '5.5', cy: '12', r: '2' }],
      ['circle', { cx: '18.5', cy: '7', r: '2' }],
      ['circle', { cx: '18.5', cy: '17', r: '2' }],
      ['path', { d: 'M7.5 11.2 16.5 7.8M7.5 12.8l9 3.4' }]
    ],
    flow: [['path', { d: 'M5 7h8l-2.5-2.5M19 17h-8l2.5 2.5M15 7h4v4M9 17H5v-4' }]],
    code: [['path', { d: 'm9 8-4 4 4 4M15 8l4 4-4 4' }]],
    leaf: [['path', { d: 'M19 5c-6.5 0-12 3.5-12 11 0 1 .2 2 .5 3 1 .3 2 .5 3 .5 7.5 0 11-5.5 11-12 0-1-.2-1.8-.5-2.5h-2ZM6 19l9-9' }]],
    term: [
      ['rect', { x: '3.5', y: '5', width: '17', height: '14', rx: '2' }],
      ['path', { d: 'm7.5 10 3 2.2-3 2.3M12.5 15h4' }]
    ],
    db: [
      ['ellipse', { cx: '12', cy: '6.5', rx: '7', ry: '2.8' }],
      ['path', { d: 'M5 6.5V17.5c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V6.5M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8' }]
    ],
    pulse: [['path', { d: 'M3 13h4l2.2-6 4 11 2.5-5H21' }]],
    chart: [['path', { d: 'M4 19.5h16M7 16v-5M12 16V7M17 16v-8' }]],
    branch: [
      ['circle', { cx: '7', cy: '6', r: '2' }],
      ['circle', { cx: '7', cy: '18', r: '2' }],
      ['circle', { cx: '17', cy: '12', r: '2' }],
      ['path', { d: 'M7 8v8M9 18c4 0 8-2 8-4' }]
    ],
    check: [
      ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '3' }],
      ['path', { d: 'm8.5 12.2 2.4 2.4 4.8-5' }]
    ],
    eye: [
      ['path', { d: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z' }],
      ['circle', { cx: '12', cy: '12', r: '2.5' }]
    ]
  };

  function createIconSvg(iconName) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.6');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const shapes = ICON_SHAPES[iconName] || ICON_SHAPES.hex;
    shapes.forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.keys(attrs).forEach((attr) => node.setAttribute(attr, attrs[attr]));
      svg.appendChild(node);
    });
    return svg;
  }

  function renderStackMatrix() {
    const grid = document.getElementById('logo-grid');
    if (!grid) return;

    const frag = document.createDocumentFragment();
    TECH_STACK.forEach((item) => {
      const cell = document.createElement('div');
      cell.className = 'logo-cell';
      cell.dataset.cat = item.cat;

      const mark = document.createElement('div');
      mark.className = 'logo-cell-mark';
      mark.appendChild(createIconSvg(item.icon));

      const label = document.createElement('span');
      label.textContent = item.name;
      mark.appendChild(label);

      const sub = document.createElement('span');
      sub.className = 'logo-cell-sub';
      sub.textContent = item.sub;

      cell.appendChild(mark);
      cell.appendChild(sub);
      frag.appendChild(cell);
    });
    grid.replaceChildren(frag);

    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        filterBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', String(isActive));
        });
        grid.querySelectorAll('.logo-cell').forEach((cell) => {
          cell.classList.toggle('dimmed', f !== 'all' && cell.dataset.cat !== f);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Trilingual EN / DE / RU Dictionary (Safe DOM updates, no innerHTML)
     ------------------------------------------------------------------------ */
  const I18N_DE = {
    'nav.services': 'Leistungen',
    'nav.journey': 'Werdegang',
    'nav.fleet': 'Plattform',
    'nav.about': 'Profil',
    'nav.projects': 'Projekte',
    'nav.stack': 'Stack',
    'nav.contact': 'Kontakt',
    'hero.eyebrow': 'Platform- & SRE-Ingenieur · Deutschland',
    'hero.sub': 'Zwölf Jahre IT-Erfahrung (seit 2015) — Internal Developer Platforms, GitOps-Auslieferung, FinOps-Kostenkontrolle, DevSecOps-Compliance und OpenTelemetry-Observability.',
    'hero.cta': 'Werdegang ansehen',
    'hero.cv': 'Lebenslauf (PDF)',
    'hero.contact': 'Kontakt',
    'hero.scroll': 'Weiter scrollen',
    'services.watermark': 'PLATFORM',
    'services.p1': 'Mehr als klassisches DevOps: Aufbau interner Self-Service-Plattformen (IDPs) mit standardisierten Templates, die Entwicklungsteams messbar entlasten.',
    'services.p2': 'Kombination aus GitOps (ArgoCD/Flux), DevSecOps & Compliance (ISO 27001, BSI IT-Grundschutz, BaFin-Verständnis), FinOps sowie OpenTelemetry SLI/SLO-Monitoring.',
    'services.c1.title': 'Platform & GitOps',
    'services.c1.desc': 'Self-Service-Plattformen und einheitliche Vorlagen auf Kubernetes & Helm — betrieben mit ArgoCD, Flux, GitHub Actions und GitLab CI.',
    'services.c2.title': 'DevSecOps & FinOps',
    'services.c2.desc': 'Trivy- & Checkov-Scans, Vault / AWS Secrets Manager, ISO 27001 / BSI IT-Grundschutz & BaFin-Bewusstsein sowie AWS/Azure Cost Gates und Rightsizing.',
    'services.c3.title': 'Observability & SRE',
    'services.c3.desc': 'Ganzheitliche Telemetrie mit OpenTelemetry (Traces, Logs, Metriken), Prometheus, Grafana sowie klare SLIs/SLOs und Error Budgets.',
    'services.cta': 'Gesamter Stack',
    'road.kicker': 'Continuous Delivery',
    'road.text': '12 Jahre IT-Fundament — auf dem Weg in die Cloud',
    'exp.summary': 'Jede Station schärfte eine weitere Ebene des Stacks: Unternehmensnetzwerke, Linux-Betrieb, automatisierte QA bei Oracle und moderne DevOps-Automatisierung.',
    'exp.r0.date': '2025 — heute',
    'exp.r0.role': 'DevOps-Ingenieur',
    'exp.r0.company': 'SYFIT GmbH · Deutschland',
    'exp.r0.b1': 'Aufbau interner Entwicklerplattformen auf Open Telekom Cloud (OTC) und AWS: Self-Service und Standard-Templates zur Entlastung der Teams.',
    'exp.r0.b2': 'Betrieb von 4 Kubernetes-Clustern, 3 Windows-Servern und 1 Linux-Server; GitOps mit Helm, ArgoCD/Flux, GitHub Actions und GitLab CI.',
    'exp.r0.b3': 'Cloud-Kosten um 16 % gesenkt durch FinOps: 1-Jahres-Reservierungen, Rightsizing, Autoscaling, Cost Gates in CI/CD und Kostenreports.',
    'exp.r0.b4': 'DevSecOps: Trivy- und Checkov-Scans, Vault / AWS Secrets Manager, ausgerichtet an ISO 27001 / BSI IT-Grundschutz.',
    'exp.r0.b5': 'Observability mit OpenTelemetry, Prometheus und Grafana auf Basis von SLIs/SLOs.',
    'exp.r1.date': '2023 — 2025',
    'exp.r1.role': 'Freelance DevOps-Ingenieur',
    'exp.r1.company': 'Selbstständig · Remote',
    'exp.r1.b1': 'Aufbau von AWS-Infrastruktur als Code mit Terraform: EC2, S3, VPC, Security Groups, IAM-Rollen, RDS und Route 53.',
    'exp.r1.b2': 'Implementierung und Automatisierung von CI/CD-Workflows mit Jenkins für Build-, Test- und Deployment-Phasen.',
    'exp.r1.b3': 'Containerisierte Anwendungen mit Docker, Kubernetes und Helm-Charts betrieben und orchestriert.',
    'exp.r2.date': 'Jul 2021 — Sep 2022 · 1 J. 3 Mon.',
    'exp.r2.role': 'QA-Ingenieur',
    'exp.r2.company': 'Oracle · St. Petersburg',
    'exp.r2.b1': 'Entwicklung und Pflege automatisierter Testsuiten in Python und Bash für Cloud-Dienste, Oracle Linux und Kernel-Funktionen.',
    'exp.r2.b2': 'Analyse von Netzwerk- und Speichertreiber-Fehlern gemeinsam mit Entwicklern in Jira innerhalb eines agilen Teams.',
    'exp.r2.b3': 'Verbesserung von CI-Testframeworks und automatisierten Ausführungen über Jenkins.',
    'exp.r3.date': 'Jun 2017 — Jun 2021 · 4 J. 1 Mon.',
    'exp.r3.role': 'Systemadministrator',
    'exp.r3.company': 'Kelly Services · Enterprise-Kunden vor Ort',
    'exp.r3.b1': '1st- und 2nd-Level-Infrastruktursupport bei Japan Tobacco International, Peterform (Magna), Tikkurila, Heineken und Konecranes.',
    'exp.r3.b2': 'Administration von Windows-Systemen, Active Directory, Remote-Desktop-Diensten und Netzwerkkomponenten.',
    'exp.r3.b3': 'Erfolg: Eigene Java- + LDAP-Anwendung entwickelt, die Active-Directory-Daten nach Excel exportiert und die Benutzerinventarisierung erheblich beschleunigt hat.',
    'exp.r4.date': 'Jun 2016 — Jun 2017 · 1 J. 1 Mon.',
    'exp.r4.role': 'Systemadministrator',
    'exp.r4.company': 'Handelsunternehmen List · St. Petersburg',
    'exp.r4.b1': 'Wartung von Linux-Client-/Serversystemen, Sicherheitsmonitoring und MySQL-Datenbanken.',
    'exp.r4.b2': 'Einrichtung und Betrieb von IP-Kameras, Telefonie und D-Link-Netzwerkroutern.',
    'exp.r5.date': 'Sep 2015 — Mär 2016 · 7 Mon.',
    'exp.r5.role': 'Systemadministrator',
    'exp.r5.company': 'Workshop of Health · St. Petersburg',
    'exp.r5.b1': 'Administration von Windows Server 2008 (AD), Hyper-V-Virtualisierung, lokalen/entfernten Servern und Backups.',
    'exp.r5.b2': 'Verwaltung von Linux-Konten und Zugriffsrechten sowie Cisco- und D-Link-Routing-Hardware.',
    'ocean.f1.title': 'FinOps & Cloud IaC',
    'ocean.f1.desc': 'AWS/Azure Cost Gates in CI/CD, Rightsizing, Autoscaling und Kostenreports auf Basis von Terraform-Modulen.',
    'ocean.f2.title': 'Platform & GitOps',
    'ocean.f2.desc': 'Self-Service-Templates für Kubernetes & Helm, deklarativ synchronisiert via ArgoCD, Flux, GitHub Actions und GitLab CI.',
    'ocean.f3.title': 'DevSecOps & Compliance',
    'ocean.f3.desc': 'Trivy- & Checkov-Scans, Vault / AWS Secrets Manager sowie Ausrichtung an ISO 27001, BSI IT-Grundschutz und BaFin.',
    'ocean.f4.title': 'Observability & SRE',
    'ocean.f4.desc': 'Einheitliche Traces, Logs und Metriken mit OpenTelemetry, Prometheus und Grafana entlang klarer SLIs und SLOs.',
    'ocean.finale.desc': 'Wenn in der Produktion Unerwartetes passiert, schützen ruhige Analyse und klare Automatisierung den Zeitplan.',
    'clouds.kicker': 'Cloud-Architektur',
    'clouds.title': 'Skalierung über Bare Metal hinaus',
    'cred.eyebrow': 'Profil & Ausbildung',
    'about.lead': 'Mit zwölf Jahren IT-Erfahrung (seit 2015) entwickelte ich mich von Systemadministration und Cloud-QA bei Oracle hin zu Platform Engineering & SRE — weg vom reinen DevOps hin zu internen Self-Service-Plattformen.',
    'about.p1': 'Seit 2018 bilde ich mich konsequent in Softwareentwicklung und Cloud-Technologien weiter — darunter Java-Kurse an der Universität Helsinki und TopJava, Docker-Praxislabs bei KodeKloud sowie AWS-Kursarbeit. Mein Ziel ist die Entwicklung zum Cloud Architect.',
    'about.p2': 'Abseits von Terminal und Terraform bin ich ruhig und geduldig. Ausgleich finde ich bei Volleyball, Fotografie und Reisen.',
    'cert.view': 'Ansehen',
    'cert.badge': 'Zertifikat',
    'cert.architect.title': 'Cloud Architect',
    'cert.architect.issuer': 'Zertifizierung im Bereich Cloud-Architektur',
    'cert.architect.desc': 'Entwurf ausfallsicherer, skalierbarer und sicherer Cloud-Infrastrukturen über Compute, Netzwerk, Storage, IAM und Kostenoptimierung.',
    'cert.cyber.title': 'Cybersecurity',
    'cert.cyber.issuer': 'Zertifizierung im Bereich Cybersicherheit',
    'cert.cyber.desc': 'Sicherheitsgrundlagen, Netzwerkschutz, Zugriffskontrolle, Risikoanalyse sowie Härtung von Linux- und Cloud-Umgebungen.',
    'cert.aws.title': 'Ultimate AWS Certified Developer Associate (DVA-C02)',
    'cert.aws.desc': 'Vertiefung in AWS-Basisdienste, IAM, Serverless, RDS, Deployment-Pipelines und cloud-natives Anwendungsdesign.',
    'cert.docker.title': 'Docker for the Absolute Beginner — Praxis-Labs',
    'cert.docker.desc': 'Container-Images erstellen, Netzwerke, Volumes, Docker Compose und Grundlagen der Orchestrierung.',
    'cert.agile.title': 'Agile Software Development',
    'cert.agile.desc': 'Iterative Auslieferung, Scrum-Workflows, interdisziplinäre Zusammenarbeit und kontinuierliches Feedback.',
    'cert.topjava.title': 'Praktikum Java Enterprise Developer',
    'cert.topjava.desc': 'Enterprise-Anwendung mit Spring 5, Spring Security, JPA/Hibernate, PostgreSQL, REST-APIs und 100+ JUnit5-Tests.',
    'cert.helsinki2.title': 'Object-Oriented Programming with Java, Part II',
    'cert.helsinki2.desc': '50 Programmieraufgaben zu OOP-Architektur, Schnittstellen, Collections und automatisierten Tests.',
    'cert.helsinki1.title': 'Object-Oriented Programming with Java, Part I',
    'cert.helsinki1.desc': 'Alle 109 grundlegenden Java-Programmierübungen mit voller Punktzahl abgeschlossen.',
    'cert.uni.title': 'Spezialist (Diplom-Äquivalent) — Informationssicherheit',
    'cert.uni.issuer': 'Staatliche Universität Wolgograd',
    'cert.uni.desc': 'Fünfjähriges Studium in Computersicherheit, Netzwerkprotokollen, Kryptographie und Systemtechnik.',
    'proj.eyebrow': 'Ausgewählte Arbeit',
    'proj.p0.tag': 'Gründer · seit 2026',
    'proj.p0.status': 'Bald wieder da',
    'proj.p0.desc': 'Mein E-Commerce-Unternehmen in Deutschland. Ich betreibe den Onlineshop vollständig selbst: von der Django-Anwendung und Zahlungen über Stripe/PayPal bis zu Infrastruktur und CI/CD. Der Shop wird gerade mit einem neuen Sortiment überarbeitet.',
    'proj.p1.tag': 'Cloud, FinOps & Sicherheit',
    'proj.p1.title': 'AWS/Azure IaC, FinOps & DevSecOps',
    'proj.p1.desc': 'Standardisierte Terraform/OpenTofu-Blueprints mit CI/CD Cost Gates, Rightsizing, Autoscaling, Kostenreports, Trivy/Checkov-Scans, Vault / AWS Secrets Manager sowie ISO 27001- & BSI-IT-Grundschutz-Ausrichtung.',
    'proj.p2.tag': 'Platform & GitOps',
    'proj.p2.title': 'IDP, GitOps & Observability',
    'proj.p2.desc': 'Self-Service-Templates für Kubernetes & Helm, synchronisiert mit ArgoCD/Flux, GitHub Actions & GitLab CI — ergänzt um OpenTelemetry (Traces, Logs, Metriken), Prometheus, Grafana und SLIs/SLOs.',
    'proj.p3.tag': 'Oracle QA-Automatisierung',
    'proj.p3.title': 'Linux- & Cloud-Testsuiten',
    'proj.p3.desc': 'Automatisierte Testsuiten in Python und Bash für Oracle Linux, Cloud-Dienste sowie Kernel-, Speicher- und Netzwerktreiber in Jenkins.',
    'proj.p4.tag': 'Internes Werkzeug',
    'proj.p4.title': 'Active Directory LDAP-Exporter',
    'proj.p4.desc': 'Eigene Java-Anwendung zur Abfrage von Active Directory per LDAP und strukturiertem Excel-Export für schnellere Benutzerinventarisierung.',
    'proj.note': 'Detaillierte Architektur-Durchsprachen und Repository-Links auf Anfrage im Gespräch.',
    'stack.eyebrow': 'Technologien',
    'stack.title': 'Stack & Umgebungen',
    'stack.f.all': 'Alle',
    'stack.f.cloud': 'Cloud & FinOps',
    'stack.f.cicd': 'Platform & GitOps',
    'stack.f.sec': 'DevSecOps',
    'stack.f.ops': 'Observability & Ops',
    'stack.f.code': 'Backend & Daten',
    'stack.clients': 'Unterstützte Enterprise-Umgebungen',
    'footer.top': 'Nach oben'
  };

  const I18N_RU = {
    'nav.services': 'Компетенции',
    'nav.journey': 'Опыт',
    'nav.fleet': 'Подход',
    'nav.about': 'О себе',
    'nav.projects': 'Проекты',
    'nav.stack': 'Стек',
    'nav.contact': 'Контакты',
    'hero.eyebrow': 'Platform & SRE-инженер · Германия',
    'hero.sub': 'Двенадцать лет в IT (с 2015) — создаю внутренние self-service платформы (IDP), GitOps-доставку, FinOps-контроль, DevSecOps-комплаенс и наблюдаемость на OpenTelemetry.',
    'hero.cta': 'Смотреть опыт',
    'hero.cv': 'Скачать CV (PDF)',
    'hero.contact': 'Связаться',
    'hero.scroll': 'Листайте вниз',
    'services.watermark': 'PLATFORM',
    'services.p1': 'Больше чем просто «DevOps»: проектирую внутренние self-service платформы (IDP) и единые шаблоны, снижая нагрузку на продуктовые команды.',
    'services.p2': 'Сочетаю GitOps (ArgoCD/Flux), DevSecOps и комплаенс (ISO 27001, BSI IT-Grundschutz, BaFin), FinOps-контроль расходов и наблюдаемость SLI/SLO на OpenTelemetry.',
    'services.c1.title': 'Platform и GitOps',
    'services.c1.desc': 'Внутренние платформы и единые шаблоны на Kubernetes и Helm — доставка через ArgoCD, Flux, GitHub Actions и GitLab CI.',
    'services.c2.title': 'DevSecOps и FinOps',
    'services.c2.desc': 'Сканирование Trivy и Checkov, Vault / AWS Secrets Manager, ISO 27001 / BSI IT-Grundschutz и BaFin, плюс cost gates в CI/CD и оптимизация AWS/Azure.',
    'services.c3.title': 'Observability и SRE',
    'services.c3.desc': 'Единая телеметрия на OpenTelemetry (трейсы, логи, метрики), Prometheus, Grafana и работа через SLI/SLO.',
    'services.cta': 'Весь стек',
    'road.kicker': 'Непрерывная доставка',
    'road.text': '12 лет опыта в IT — к облачной скорости',
    'exp.summary': 'Каждый проект усиливал свой слой стека: корпоративные сети, Linux, автоматизированный QA в Oracle и современная DevOps-инфраструктура.',
    'exp.r0.date': '2025 — н. в.',
    'exp.r0.role': 'DevOps-инженер',
    'exp.r0.company': 'SYFIT GmbH · Германия',
    'exp.r0.b1': 'Строю внутренние платформы для разработчиков на Open Telekom Cloud (OTC) и AWS: self-service и стандартные шаблоны, которые снижают нагрузку на команды.',
    'exp.r0.b2': 'Веду 4 кластера Kubernetes, 3 сервера Windows и Linux-машину; GitOps: Helm, ArgoCD/Flux, GitHub Actions и GitLab CI.',
    'exp.r0.b3': 'Снизил расходы на облако на 16 % за счёт FinOps: резервирование машин на 1 год со скидкой, rightsizing, автоскейлинг, cost gates в CI/CD и отчёты по расходам.',
    'exp.r0.b4': 'DevSecOps: сканирование Trivy и Checkov, Vault / AWS Secrets Manager, с учётом ISO 27001 / BSI IT-Grundschutz.',
    'exp.r0.b5': 'Observability на OpenTelemetry, Prometheus и Grafana с опорой на SLI/SLO.',
    'exp.r1.date': '2023 — 2025',
    'exp.r1.role': 'Freelance DevOps-инженер',
    'exp.r1.company': 'Самозанятый · Удалённо',
    'exp.r1.b1': 'Настроил инфраструктуру AWS через Terraform: EC2, S3, VPC, security groups, IAM-роли, RDS и Route 53.',
    'exp.r1.b2': 'Реализовал и автоматизировал CI/CD-пайплайны в Jenkins для сборки, тестирования и деплоя.',
    'exp.r1.b3': 'Работа с контейнеризацией и оркестрацией: Docker, Kubernetes, Helm.',
    'exp.r2.date': 'Июл 2021 — Сен 2022 · 1 год 3 мес',
    'exp.r2.role': 'QA-инженер',
    'exp.r2.company': 'Oracle · Санкт-Петербург',
    'exp.r2.b1': 'Разрабатывал и улучшал тесты на Python и Bash для облачных сервисов, Oracle Linux и функций ядра.',
    'exp.r2.b2': 'Отлаживал баги сетевых и дисковых драйверов вместе с разработчиками в Jira в Agile-команде.',
    'exp.r2.b3': 'Развивал CI-фреймворк тестирования на базе Jenkins.',
    'exp.r3.date': 'Июн 2017 — Июн 2021 · 4 года 1 мес',
    'exp.r3.role': 'Системный администратор',
    'exp.r3.company': 'Kelly Services · Клиенты enterprise',
    'exp.r3.b1': 'Поддержка 1-й и 2-й линии в Japan Tobacco International, Peterform (Magna), Tikkurila, Heineken и Konecranes.',
    'exp.r3.b2': 'Администрирование Windows, Active Directory, RDS и сетевой инфраструктуры.',
    'exp.r3.b3': 'Достижение: разработал Java + LDAP-приложение для выгрузки пользователей AD в Excel, кратно ускорив инвентаризацию.',
    'exp.r4.date': 'Июн 2016 — Июн 2017 · 1 год 1 мес',
    'exp.r4.role': 'Системный администратор',
    'exp.r4.company': 'Торговая компания «Лист» · Санкт-Петербург',
    'exp.r4.b1': 'Поддержка клиент-серверных систем Linux, мониторинг безопасности и базы данных MySQL.',
    'exp.r4.b2': 'Установка и администрирование IP-камер, телефонии и маршрутизаторов D-Link.',
    'exp.r5.date': 'Сен 2015 — Мар 2016 · 7 мес',
    'exp.r5.role': 'Системный администратор',
    'exp.r5.company': 'Мастерская Здоровья · Санкт-Петербург',
    'exp.r5.b1': 'Администрирование Windows Server 2008 (AD), Hyper-V, локальных и удалённых серверов, резервного копирования.',
    'exp.r5.b2': 'Управление правами доступа в Linux и настройка маршрутизаторов Cisco и D-Link.',
    'ocean.f1.title': 'FinOps и Cloud IaC',
    'ocean.f1.desc': 'Cost gates в CI/CD, rightsizing, автоскейлинг и отчёты по расходам AWS/Azure поверх Terraform-модулей.',
    'ocean.f2.title': 'Platform и GitOps',
    'ocean.f2.desc': 'Self-service шаблоны для Kubernetes и Helm, декларативная синхронизация через ArgoCD, Flux, GitHub Actions и GitLab CI.',
    'ocean.f3.title': 'DevSecOps и комплаенс',
    'ocean.f3.desc': 'Trivy и Checkov, Vault / AWS Secrets Manager, ориентир на ISO 27001, BSI IT-Grundschutz и BaFin.',
    'ocean.f4.title': 'Observability и SRE',
    'ocean.f4.desc': 'Единый стек трейсов, логов и метрик: OpenTelemetry, Prometheus и Grafana с фокусом на SLI/SLO.',
    'ocean.finale.desc': 'Когда в продакшене происходит сбой, спокойный разбор и чистая автоматизация спасают сроки.',
    'clouds.kicker': 'Облачная архитектура',
    'clouds.title': 'Масштаб за пределами железа',
    'cred.eyebrow': 'Профиль и образование',
    'about.lead': 'За двенадцать лет в IT (с 2015) я прошёл путь от системного администрирования и облачного QA в Oracle к Platform Engineering & SRE — развивая внутренние self-service платформы вместо разрозненного DevOps.',
    'about.p1': 'С 2018 года постоянно развиваюсь в разработке и облаках: прошёл курсы Java в Университете Хельсинки и TopJava, практические лабораторные по Docker в KodeKloud и курс AWS. Цель — вырасти до позиции Cloud/DevOps-архитектора.',
    'about.p2': 'Вне терминала и Terraform-планов я спокойный и терпеливый человек. В свободное время увлекаюсь волейболом, фотографией и путешествиями.',
    'cert.view': 'Открыть',
    'cert.badge': 'Сертификат',
    'cert.architect.title': 'Cloud Architect',
    'cert.architect.issuer': 'Сертификация по облачной архитектуре',
    'cert.architect.desc': 'Проектирование отказоустойчивой, масштабируемой и безопасной облачной инфраструктуры: вычисления, сети, хранилища, IAM и оптимизация.',
    'cert.cyber.title': 'Cybersecurity',
    'cert.cyber.issuer': 'Сертификация по кибербезопасности',
    'cert.cyber.desc': 'Основы кибербезопасности, защита сетей, контроль доступа, снижение рисков и харденинг Linux и облачных сред.',
    'cert.aws.title': 'Ultimate AWS Certified Developer Associate (DVA-C02)',
    'cert.aws.desc': 'Сервисы AWS, IAM, serverless, RDS, пайплайны деплоя и архитектура облачных приложений.',
    'cert.docker.title': 'Docker for the Absolute Beginner — Hands-On Labs',
    'cert.docker.desc': 'Сборка образов, сети, тома, Docker Compose и основы оркестрации контейнеров.',
    'cert.agile.title': 'Agile Software Development',
    'cert.agile.desc': 'Итеративная разработка, процессы Scrum и командное взаимодействие.',
    'cert.topjava.title': 'Стажировка «Java Enterprise Developer»',
    'cert.topjava.desc': 'Enterprise-приложение на Spring 5, Spring Security, JPA/Hibernate, PostgreSQL, REST API и 100+ JUnit5-тестов.',
    'cert.helsinki2.title': 'Object-Oriented Programming with Java, Part II',
    'cert.helsinki2.desc': '50 практических заданий по ООП-архитектуре, интерфейсам, коллекциям и автотестам.',
    'cert.helsinki1.title': 'Object-Oriented Programming with Java, Part I',
    'cert.helsinki1.desc': 'Все 109 базовых упражнений по программированию на Java выполнены на 100%.',
    'cert.uni.title': 'Специалитет — Информационная безопасность',
    'cert.uni.issuer': 'Волгоградский государственный университет',
    'cert.uni.desc': 'Пятилетняя база по безопасности компьютерных систем, сетевым протоколам и криптографии.',
    'proj.eyebrow': 'Ключевые кейсы',
    'proj.p0.tag': 'Основатель · с 2026',
    'proj.p0.status': 'Скоро перезапуск',
    'proj.p0.desc': 'Мой интернет-магазин в Германии. Веду его полностью сам: от приложения на Django и оплаты через Stripe/PayPal до инфраструктуры и CI/CD. Сейчас магазин обновляется, готовлю новый ассортимент.',
    'proj.p1.tag': 'Cloud, FinOps и Security',
    'proj.p1.title': 'AWS/Azure IaC, FinOps и DevSecOps',
    'proj.p1.desc': 'Шаблоны Terraform/OpenTofu с cost gates в CI/CD, rightsizing, автоскейлингом, отчётами по расходам, сканированием Trivy/Checkov, Vault / AWS Secrets Manager и соответствием ISO 27001 / BSI IT-Grundschutz.',
    'proj.p2.tag': 'Platform и GitOps',
    'proj.p2.title': 'IDP, GitOps и Observability',
    'proj.p2.desc': 'Self-service шаблоны для Kubernetes и Helm, синхронизация ArgoCD/Flux с GitHub Actions и GitLab CI, единая наблюдаемость OpenTelemetry (трейсы, логи, метрики), Prometheus, Grafana и SLI/SLO.',
    'proj.p3.tag': 'QA-автоматизация в Oracle',
    'proj.p3.title': 'Тестовые наборы Linux и Cloud',
    'proj.p3.desc': 'Автотесты на Python и Bash для проверки Oracle Linux, облачных сервисов, сетевых и дисковых драйверов в Jenkins CI.',
    'proj.p4.tag': 'Внутренний инструмент',
    'proj.p4.title': 'Active Directory LDAP-экспортёр',
    'proj.p4.desc': 'Java-приложение для выгрузки пользователей Active Directory по LDAP в Excel, заметно ускорившее инвентаризацию учётных записей.',
    'proj.note': 'Подробные схемы архитектуры и ссылки на репозитории предоставляются по запросу на собеседовании.',
    'stack.eyebrow': 'Инструменты',
    'stack.title': 'Стек и опыт',
    'stack.f.all': 'Все',
    'stack.f.cloud': 'Cloud и FinOps',
    'stack.f.cicd': 'Platform и GitOps',
    'stack.f.sec': 'DevSecOps',
    'stack.f.ops': 'Observability и Ops',
    'stack.f.code': 'Бэкенд и БД',
    'stack.clients': 'Enterprise-среды и компании',
    'footer.top': 'Наверх'
  };

  // Safe structured multi-line blocks rendered via text nodes & spans (never innerHTML)
  const RICH_BLOCKS = {
    'services.headline': {
      en: [{ t: 'Internal platforms.' }, { br: true }, { t: 'GitOps & FinOps.' }, { br: true }, { t: 'Built for SRE teams.', cls: 'muted-line' }],
      de: [{ t: 'Interne Plattformen.' }, { br: true }, { t: 'GitOps & FinOps.' }, { br: true }, { t: 'Für SRE-Teams.', cls: 'muted-line' }],
      ru: [{ t: 'Внутренние платформы.' }, { br: true }, { t: 'GitOps и FinOps.' }, { br: true }, { t: 'Для SRE-команд.', cls: 'muted-line' }]
    },
    'exp.heading': {
      en: [{ t: 'Reliability', cls: 'muted' }, { t: 'at every' }, { br: true }, { t: 'milestone' }],
      de: [{ t: 'Zuverlässig', cls: 'muted' }, { t: 'an jedem' }, { br: true }, { t: 'Meilenstein' }],
      ru: [{ t: 'Надёжность', cls: 'muted' }, { t: 'на каждом' }, { br: true }, { t: 'этапе' }]
    },
    'ocean.statement': {
      en: [{ t: 'Infrastructure' }, { br: true }, { t: 'that works' }, { br: true }, { t: 'as hard as' }, { br: true }, { t: 'you do.' }],
      de: [{ t: 'Infrastruktur,' }, { br: true }, { t: 'die so hart' }, { br: true }, { t: 'arbeitet wie' }, { br: true }, { t: 'Ihr Team.' }],
      ru: [{ t: 'Инфраструктура,' }, { br: true }, { t: 'которая работает' }, { br: true }, { t: 'так же надёжно,' }, { br: true }, { t: 'как вы.' }]
    },
    'ocean.finale.title': {
      en: [{ t: 'Built for' }, { br: true }, { t: 'resilience' }],
      de: [{ t: 'Gebaut für' }, { br: true }, { t: 'Resilienz' }],
      ru: [{ t: 'Создано для' }, { br: true }, { t: 'устойчивости' }]
    },
    'cred.title': {
      en: [{ t: 'About &' }, { br: true }, { t: 'credentials', cls: 'muted' }],
      de: [{ t: 'Profil &' }, { br: true }, { t: 'Zertifikate', cls: 'muted' }],
      ru: [{ t: 'О себе и' }, { br: true }, { t: 'сертификаты', cls: 'muted' }]
    },
    'cred.meta': {
      en: [{ t: 'Platform & SRE Engineer' }, { br: true }, { t: 'Based in Germany' }, { br: true }, { t: '12 years in IT (since 2015)' }],
      de: [{ t: 'Platform- & SRE-Ingenieur' }, { br: true }, { t: 'Standort Deutschland' }, { br: true }, { t: '12 Jahre IT (seit 2015)' }],
      ru: [{ t: 'Platform & SRE-инженер' }, { br: true }, { t: 'Германия' }, { br: true }, { t: '12 лет в IT (с 2015)' }]
    },
    'proj.title': {
      en: [{ t: 'Projects &' }, { br: true }, { t: 'case studies', cls: 'muted' }],
      de: [{ t: 'Projekte &' }, { br: true }, { t: 'Fallstudien', cls: 'muted' }],
      ru: [{ t: 'Проекты и' }, { br: true }, { t: 'кейсы', cls: 'muted' }]
    },
    'footer.title': {
      en: [{ t: "Let's build" }, { br: true }, { t: 'reliable' }, { br: true }, { t: 'systems.', cls: 'muted' }],
      de: [{ t: 'Bauen wir' }, { br: true }, { t: 'zuverlässige' }, { br: true }, { t: 'Systeme.', cls: 'muted' }],
      ru: [{ t: 'Построим' }, { br: true }, { t: 'надёжные' }, { br: true }, { t: 'системы.', cls: 'muted' }]
    }
  };

  function renderRichBlock(el, parts) {
    const frag = document.createDocumentFragment();
    parts.forEach((part) => {
      if (part.br) {
        frag.appendChild(document.createElement('br'));
      } else if (part.cls) {
        const span = document.createElement('span');
        span.className = part.cls;
        span.textContent = part.t;
        frag.appendChild(span);
      } else {
        frag.appendChild(document.createTextNode(part.t));
      }
    });
    el.replaceChildren(frag);
  }

  const EN_DEFAULTS = {};
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    EN_DEFAULTS[el.dataset.i18n] = el.textContent;
  });

  const DICTS = { de: I18N_DE, ru: I18N_RU };
  const heroCvBtn = document.getElementById('hero-cv-btn');
  const projectsCvBtn = document.getElementById('projects-cv-btn');

  function setLanguage(lang) {
    const safeLang = lang === 'de' || lang === 'ru' ? lang : 'en';
    document.documentElement.lang = safeLang;
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isActive = btn.dataset.lang === safeLang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    const dict = DICTS[safeLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      el.textContent = dict && dict[k] ? dict[k] : EN_DEFAULTS[k];
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const k = el.dataset.i18nHtml;
      if (RICH_BLOCKS[k]) {
        renderRichBlock(el, RICH_BLOCKS[k][safeLang]);
      }
    });
    // Point Download CV buttons to German Lebenslauf in DE mode, English ATS CV otherwise
    const cvFile = safeLang === 'de' ? 'Denis-Bandurin-CV-DE.pdf' : 'Denis-Bandurin-CV-EN.pdf';
    [heroCvBtn, projectsCvBtn].forEach((btn) => {
      if (!btn) return;
      btn.setAttribute('href', `cv/${cvFile}`);
      btn.setAttribute('download', cvFile);
    });
    try {
      localStorage.setItem('db-lang', safeLang);
    } catch (_) {}
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });

  try {
    const saved = localStorage.getItem('db-lang');
    if (saved === 'de' || saved === 'ru') setLanguage(saved);
  } catch (_) {}

  /* ------------------------------------------------------------------------
     3. Mobile Menu Drawer (with inert support for keyboard safety)
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    mobileMenu.setAttribute('inert', '');
  }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      if (isOpen) {
        mobileMenu.removeAttribute('inert');
        const firstLink = mobileMenu.querySelector('a');
        if (firstLink) firstLink.focus();
      } else {
        mobileMenu.setAttribute('inert', '');
      }
    });
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  }

  /* ------------------------------------------------------------------------
     4. Accessible Certificate Lightbox Modal (Focus trap + allowlist)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastFocusedTrigger = null;

  function openLightbox(src, title, triggerEl) {
    if (!CERT_PATH_ALLOWLIST.test(src || '')) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = title || 'Certificate preview';
    lightboxCaption.textContent = title || '';
    lightbox.removeAttribute('inert');
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.setAttribute('inert', '');
    document.body.style.overflow = '';
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll('.cert-thumb-btn').forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(btn.dataset.certSrc, btn.dataset.certTitle, btn));
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        if (lightboxClose) lightboxClose.focus();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeMenu();
    }
  });

  /* ------------------------------------------------------------------------
     5. Intersection Observer Reveals (Milestones & Cert Rows)
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.milestone-card, .cert-row').forEach((el) => revealObserver.observe(el));

  /* Branded vehicles open bandud.com. Mouse/touch shortcut only: the same link is
     available to keyboards and screen readers in Projects and Contact. */
  document.querySelectorAll('#lifted-container, #truck-side, #road-truck-top, .lane-truck-img, .ship-img, #clouds-jet').forEach((img) => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    // offsetX/Y ignore CSS transforms, so this also works on rotated and scaled images.
    const onVehicle = (e) => {
      if (!img.naturalWidth || !img.checkVisibility({ opacityProperty: true })) return false;
      const x = (e.offsetX / img.offsetWidth) * img.naturalWidth;
      const y = (e.offsetY / img.offsetHeight) * img.naturalHeight;
      ctx.clearRect(0, 0, 1, 1);
      ctx.drawImage(img, -Math.floor(x), -Math.floor(y));
      return ctx.getImageData(0, 0, 1, 1).data[3] > 40;
    };
    img.classList.add('brand-hit');
    img.addEventListener('mousemove', (e) => { img.style.cursor = onVehicle(e) ? 'pointer' : ''; });
    img.addEventListener('click', (e) => {
      if (onVehicle(e)) window.open('https://www.bandud.com/', '_blank', 'noopener');
    });
  });

  /* ------------------------------------------------------------------------
     6. Live Canvas 2D Royal Cobalt Ocean & Dynamic Organic Foam Wake
     ------------------------------------------------------------------------ */
  const oceanCanvas = document.getElementById('ocean-canvas');
  let oceanCtx = null;
  let oceanW = 0;
  let oceanH = 0;
  let oceanTime = 0;
  let oceanVisible = false;
  let currentShipScale = 1.65;
  let currentShipYOffset = 0;

  const wakePuffs = [];
  for (let i = 0; i < 190; i++) {
    wakePuffs.push({
      side: i % 2 === 0 ? 1 : -1,
      progress: Math.random(),
      lane: Math.random(),
      jitter: (Math.random() - 0.5) * 1.4,
      size: 6 + Math.random() * 24,
      speed: 0.18 + Math.random() * 0.28,
      alpha: 0.08 + Math.random() * 0.26,
      phase: Math.random() * Math.PI * 2
    });
  }

  function resizeOcean() {
    if (!oceanCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    oceanW = oceanCanvas.clientWidth || window.innerWidth;
    oceanH = oceanCanvas.clientHeight || window.innerHeight;
    oceanCanvas.width = Math.floor(oceanW * dpr);
    oceanCanvas.height = Math.floor(oceanH * dpr);
    oceanCtx = oceanCanvas.getContext('2d');
    if (oceanCtx) oceanCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeOcean();
  window.addEventListener('resize', resizeOcean);

  function drawOcean(dt) {
    if (!oceanCtx || !oceanVisible) return;
    oceanTime += dt * 1.15;
    const ctx = oceanCtx;
    const w = oceanW;
    const h = oceanH;

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, '#0a3ee8');
    bg.addColorStop(0.45, '#021fa4');
    bg.addColorStop(1, '#010d4a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    for (let i = 0; i < 18; i++) {
      const y = ((i * 86 + oceanTime * (24 + (i % 4) * 5)) % (h + 220)) - 110;
      const sway = Math.sin(oceanTime * 0.5 + i * 1.7) * 95;
      const rx = w * (0.26 + (i % 3) * 0.14);
      const ry = 44 + (i % 4) * 20;
      const g = ctx.createRadialGradient(w * 0.5 + sway, y, 4, w * 0.5 + sway, y, rx);
      g.addColorStop(0, 'rgba(65, 145, 255, 0.09)');
      g.addColorStop(0.55, 'rgba(20, 80, 235, 0.035)');
      g.addColorStop(1, 'rgba(2, 24, 150, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + sway, y, rx, ry, Math.sin(oceanTime * 0.2 + i) * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    const baseShipW = clamp(w * 0.21, 140, 310);
    const shipW = baseShipW * currentShipScale;
    const shipH = shipW * (2444 / 558);
    const cx = w * 0.5;
    const cy = h * 0.5 + currentShipYOffset;
    const bowY = cy + shipH * 0.48;
    const sternY = cy - shipH * 0.46;

    const trailTop = sternY - Math.max(h * 0.7, shipH * 0.85);
    const wakeGrad = ctx.createRadialGradient(cx, (bowY + trailTop) * 0.42, shipW * 0.15, cx, (bowY + trailTop) * 0.42, Math.max(h * 0.72, shipW * 2.6));
    wakeGrad.addColorStop(0, 'rgba(170, 224, 255, 0.34)');
    wakeGrad.addColorStop(0.45, 'rgba(60, 148, 255, 0.14)');
    wakeGrad.addColorStop(1, 'rgba(4, 34, 180, 0)');
    ctx.fillStyle = wakeGrad;
    ctx.fillRect(0, 0, w, h);

    const spanY = shipH * 1.15 + h * 0.52;
    const sizeFactor = clamp(currentShipScale * 0.85 + 0.28, 0.45, 1.45);
    for (let i = 0; i < wakePuffs.length; i++) {
      const p = wakePuffs[i];
      p.progress += dt * p.speed;
      if (p.progress > 1) p.progress -= 1;
      const t = p.progress;
      const py = bowY - shipH * 0.1 - t * spanY;
      if (py < -80 || py > h + 80) continue;

      const hullOffset = t < 0.22 ? shipW * (0.34 + t * 0.72) : shipW * (0.5 + (t - 0.22) * (0.42 + p.lane * 0.52));
      const sway = Math.sin(oceanTime * 2.2 + p.phase + t * 9) * (6 + t * 20);
      const px = cx + p.side * hullOffset + sway + p.jitter * (6 + t * 14);
      const rad = p.size * sizeFactor * (0.55 + t * 1.1);
      const alpha = Math.sin(t * Math.PI) * p.alpha * (1 - t * 0.32);

      const fg = ctx.createRadialGradient(px, py, 0, px, py, rad);
      fg.addColorStop(0, `rgba(235, 248, 255, ${alpha})`);
      fg.addColorStop(0.5, `rgba(145, 208, 255, ${alpha * 0.42})`);
      fg.addColorStop(1, 'rgba(60, 140, 255, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    const bowGlow = ctx.createRadialGradient(cx, bowY - shipW * 0.12, 2, cx, bowY - shipW * 0.12, shipW * 0.95);
    bowGlow.addColorStop(0, 'rgba(255, 255, 255, 0.76)');
    bowGlow.addColorStop(0.32, 'rgba(170, 224, 255, 0.34)');
    bowGlow.addColorStop(0.68, 'rgba(65, 145, 255, 0.08)');
    bowGlow.addColorStop(1, 'rgba(10, 50, 210, 0)');
    ctx.fillStyle = bowGlow;
    ctx.beginPath();
    ctx.ellipse(cx, bowY - shipW * 0.18, shipW * 0.9, shipW * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    const sternWash = ctx.createRadialGradient(cx, sternY - shipW * 0.2, 4, cx, sternY - shipW * 0.65, shipW * 1.15);
    sternWash.addColorStop(0, 'rgba(220, 242, 255, 0.44)');
    sternWash.addColorStop(0.5, 'rgba(120, 192, 255, 0.16)');
    sternWash.addColorStop(1, 'rgba(20, 80, 225, 0)');
    ctx.fillStyle = sternWash;
    ctx.beginPath();
    ctx.ellipse(cx, sternY - shipW * 0.65, shipW * 0.68, shipW * 1.35, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     7. Master Scroll Choreography Loop (Lerp-Smoothed GPU Transforms)
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navLinks = document.querySelectorAll('.nav-links a');
  const telemetryChip = document.getElementById('telemetry-chip');
  const telemetryText = document.getElementById('telemetry-text');
  const railChapter = document.getElementById('rail-chapter');
  const railLabel = document.getElementById('rail-label');
  const scrollGauge = document.getElementById('scroll-gauge');
  const gaugeProgress = document.getElementById('gauge-progress');

  const heroTrack = document.getElementById('hero-track');
  const heroCopy = document.getElementById('hero-copy');
  const horizonWatermark = document.getElementById('horizon-watermark');
  const horizonFloor = document.getElementById('horizon-floor');
  const portScene = document.getElementById('port-scene');
  const craneRig = document.getElementById('crane-rig');
  const liftedContainer = document.getElementById('lifted-container');
  const assetStack = document.getElementById('asset-stack');
  const truckSide = document.getElementById('truck-side');
  const servicesPanel = document.getElementById('services-panel');
  const servicesPhaseA = document.getElementById('services-phase-a');
  const servicesPhaseB = document.getElementById('services-phase-b');

  const roadTrack = document.getElementById('road-track');
  const roadSvg = document.getElementById('road-svg');
  const roadBase = document.getElementById('road-base');
  const roadHoriz = document.getElementById('road-horiz');
  const roadMotionPath = document.getElementById('road-motion-path');
  const roadTruckTop = document.getElementById('road-truck-top');
  const milestonesLane = document.querySelector('.milestones-lane');
  const roadPathLength = roadMotionPath ? roadMotionPath.getTotalLength() : 0;

  function syncRoadLaneWidth() {
    if (!roadSvg || !roadBase || !milestonesLane || window.innerWidth <= 820) return;
    const rect = roadSvg.getBoundingClientRect();
    const scale = Math.max(rect.width / 1440, rect.height / 900);
    const lanePx = milestonesLane.getBoundingClientRect().width;
    if (scale > 0 && lanePx > 0) {
      const sw = (lanePx / scale).toFixed(2);
      roadBase.setAttribute('stroke-width', sw);
      if (roadHoriz) roadHoriz.setAttribute('stroke-width', sw);
    }
  }
  syncRoadLaneWidth();
  window.addEventListener('resize', syncRoadLaneWidth);

  const oceanTrack = document.getElementById('fleet');
  const shipWrap = document.getElementById('ship-wrap');
  const oceanStatement = document.getElementById('ocean-statement');
  const oceanFeatures = document.getElementById('ocean-features');
  const oceanFinale = document.getElementById('ocean-finale');

  const cloudsTrack = document.getElementById('clouds');
  const cloudsPhoto = document.getElementById('clouds-photo');
  const cloudsCaption = document.getElementById('clouds-caption');
  const cloudsWhiteWash = document.getElementById('clouds-white-wash');
  const cloudsJet = document.getElementById('clouds-jet');

  const credentialsSec = document.getElementById('credentials');
  const projectsSec = document.getElementById('projects');
  const stackSec = document.getElementById('stack');
  const footerSec = document.getElementById('contact');

  let smoothScroll = window.scrollY;
  let prevSmooth = window.scrollY;
  let lastTime = performance.now();
  let lastNavHref = '';

  function trackProgress(el) {
    if (!el) return -1;
    const rect = el.getBoundingClientRect();
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    return -rect.top / scrollable;
  }

  function updateChoreography(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const targetY = window.scrollY;
    smoothScroll = prefersReduced ? targetY : lerp(smoothScroll, targetY, 0.14);
    const velocity = Math.abs(smoothScroll - prevSmooth) / Math.max(dt, 0.008);
    prevSmooth = smoothScroll;

    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const totalP = clamp(window.scrollY / docH);

    if (gaugeProgress) {
      gaugeProgress.style.strokeDashoffset = String(125.66 * (1 - totalP));
    }

    let isDarkTheme = false;
    let chapterNum = '01';
    let chapterName = 'DevOps';
    let activeNavHref = '';
    let telemetry = '';

    /* ----- CHAPTER 1 & 2: Reach Stacker Load -> Split Horizon Services ----- */
    const pHero = trackProgress(heroTrack);
    const cpHero = clamp(pHero);

    const loadT = easeInOutCubic(invLerp(0.02, 0.34, cpHero));
    const heroFade = 1 - easeOutCubic(invLerp(0.14, 0.36, cpHero));
    const floorRise = easeInOutCubic(invLerp(0.28, 0.48, cpHero));
    const driveT = invLerp(0.38, 0.96, cpHero);
    const servAIn = easeOutCubic(invLerp(0.47, 0.57, cpHero));
    const servAOut = 1 - easeOutCubic(invLerp(0.68, 0.76, cpHero));
    const servBIn = easeOutCubic(invLerp(0.73, 0.84, cpHero));

    if (heroCopy) {
      heroCopy.style.opacity = String(heroFade);
      heroCopy.style.visibility = heroFade < 0.02 ? 'hidden' : ''; // faded copy must not catch clicks
      heroCopy.style.transform = `translate3d(0, ${-loadT * 42}px, 0)`;
    }
    if (craneRig) {
      craneRig.style.transform = `translate3d(${-loadT * 18}%, ${floorRise * 32}%, 0)`;
      craneRig.style.opacity = String(1 - invLerp(0.32, 0.48, cpHero));
    }
    if (liftedContainer) {
      liftedContainer.style.transform = `translate(-50%, ${loadT * 10}%) scale(${1 + loadT * 0.04})`;
    }
    if (assetStack) {
      assetStack.style.transform = `translate3d(${loadT * 40}px, ${floorRise * 30}%, 0)`;
      assetStack.style.opacity = String(1 - invLerp(0.32, 0.47, cpHero));
    }
    if (portScene) {
      portScene.style.opacity = String(1 - invLerp(0.42, 0.54, cpHero));
    }
    if (horizonFloor) {
      horizonFloor.style.transform = `translate3d(0, ${(1 - floorRise) * 100}%, 0)`;
    }
    if (horizonWatermark) {
      const wmOp = invLerp(0.36, 0.52, cpHero) * (1 - invLerp(0.95, 1.0, cpHero));
      horizonWatermark.style.opacity = String(wmOp);
      horizonWatermark.style.transform = `translate3d(${lerp(24, -18, driveT)}%, 0, 0)`;
    }
    if (truckSide) {
      const truckOp = invLerp(0.36, 0.45, cpHero);
      truckSide.style.opacity = String(truckOp);
      const tx = lerp(-170, 95, easeInOutCubic(driveT));
      truckSide.style.transform = `translate3d(calc(-50% + ${tx}%), 0, 0)`;
    }
    if (servicesPanel) {
      const panelOp = invLerp(0.44, 0.53, cpHero);
      servicesPanel.style.opacity = String(panelOp);
      servicesPanel.classList.toggle('interactive', panelOp > 0.5);
    }
    if (servicesPhaseA) {
      servicesPhaseA.style.opacity = String(servAIn * servAOut);
      servicesPhaseA.style.transform = `translate3d(0, ${(1 - servAIn) * 26 - (1 - servAOut) * 22}px, 0)`;
    }
    if (servicesPhaseB) {
      servicesPhaseB.style.opacity = String(servBIn);
      servicesPhaseB.style.transform = `translate3d(0, ${(1 - servBIn) * 28}px, 0)`;
    }

    if (pHero >= 0.45 && pHero <= 1.05) {
      chapterNum = '02';
      chapterName = 'Services';
      activeNavHref = '#services';
      const kmh = Math.min(92, Math.round(lerp(24, 80, clamp(driveT * 1.4)) + velocity * 0.015));
      telemetry = `${String(kmh).padStart(2, '0')} KM/H`;
    }

    /* ----- CHAPTER 3: Top-Down Truck on Curved Bezier Obsidian Road ----- */
    const pRoad = trackProgress(roadTrack);
    if (roadMotionPath && roadSvg && roadTruckTop && roadPathLength > 0) {
      const rp = clamp(pRoad);
      const pt = roadMotionPath.getPointAtLength(rp * roadPathLength);
      const ptAhead = roadMotionPath.getPointAtLength(Math.min(roadPathLength, rp * roadPathLength + 8));
      const angle = (Math.atan2(ptAhead.y - pt.y, ptAhead.x - pt.x) * 180) / Math.PI;

      const rect = roadSvg.getBoundingClientRect();
      const scale = Math.max(rect.width / 1440, rect.height / 900);
      const offX = (rect.width - 1440 * scale) * 0.5;
      const offY = (rect.height - 900 * scale) * 0.5;
      const sx = offX + pt.x * scale;
      const sy = offY + pt.y * scale;

      roadTruckTop.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;
    }
    if (pRoad >= -0.05 && pRoad <= 1.05) {
      chapterNum = '03';
      chapterName = 'Pipeline';
      activeNavHref = '#services';
      const kmh = Math.min(96, Math.round(76 + velocity * 0.02));
      telemetry = `${kmh} KM/H`;
    }

    /* ----- CHAPTER 4: Career Milestones Corridor Check ----- */
    const expRect = document.getElementById('experience')?.getBoundingClientRect();
    if (expRect && expRect.top <= window.innerHeight * 0.85 && expRect.bottom >= window.innerHeight * 0.2) {
      chapterNum = '04';
      chapterName = 'Journey';
      activeNavHref = '#experience';
      telemetry = '2015 — NOW';
    }

    /* ----- CHAPTER 5: Deep Cobalt Ocean & Container Ship Zoom-Out ----- */
    const pOcean = trackProgress(oceanTrack);
    const oceanRect = oceanTrack ? oceanTrack.getBoundingClientRect() : null;
    oceanVisible = Boolean(oceanRect && oceanRect.top < window.innerHeight * 1.15 && oceanRect.bottom > -window.innerHeight * 0.15);

    if (oceanRect && oceanRect.top <= window.innerHeight * 0.4 && oceanRect.bottom >= window.innerHeight * 0.45) {
      isDarkTheme = true;
      chapterNum = '05';
      chapterName = 'Platform';
      activeNavHref = '#fleet';
      telemetry = 'OCEAN · 07 BAYS';
    }

    const op = clamp(pOcean);
    let shipScale = 1.75;
    if (op < 0.35) shipScale = lerp(1.75, 0.96, easeInOutCubic(invLerp(0, 0.35, op)));
    else if (op < 0.68) shipScale = lerp(0.96, 0.62, easeInOutCubic(invLerp(0.35, 0.68, op)));
    else shipScale = lerp(0.62, 0.28, easeInOutCubic(invLerp(0.68, 1.0, op)));

    const shipYOffset = lerp(0, window.innerHeight * 0.11, easeInOutCubic(invLerp(0.68, 1.0, op)));
    currentShipScale = shipScale;
    currentShipYOffset = shipYOffset;

    if (shipWrap) {
      shipWrap.style.transform = `translate(-50%, calc(-50% + ${shipYOffset}px)) scale(${shipScale})`;
    }

    const stmtIn = easeOutCubic(invLerp(0.24, 0.34, op));
    const stmtOut = 1 - easeOutCubic(invLerp(0.45, 0.54, op));
    if (oceanStatement) {
      oceanStatement.style.opacity = String(stmtIn * stmtOut);
      oceanStatement.style.transform = `translate3d(0, ${(1 - stmtIn) * 32 - (1 - stmtOut) * 28}px, 0)`;
    }

    const featIn = easeOutCubic(invLerp(0.52, 0.62, op));
    const featOut = 1 - easeOutCubic(invLerp(0.73, 0.81, op));
    if (oceanFeatures) {
      oceanFeatures.style.opacity = String(featIn * featOut);
      oceanFeatures.style.transform = `scale(${lerp(0.96, 1, featIn)})`;
    }

    const finIn = easeOutCubic(invLerp(0.80, 0.91, op));
    if (oceanFinale) {
      oceanFinale.style.opacity = String(finIn);
      oceanFinale.style.transform = `translate(-50%, ${(1 - finIn) * 28}px)`;
    }

    /* ----- CHAPTER 6: Aerial Clouds & Top-Down Jet Flyover ----- */
    const pClouds = trackProgress(cloudsTrack);
    const cp = clamp(pClouds);
    const cloudRect = cloudsTrack ? cloudsTrack.getBoundingClientRect() : null;
    if (cloudRect && cloudRect.top <= window.innerHeight * 0.45 && cloudRect.bottom >= window.innerHeight * 0.4) {
      isDarkTheme = cp < 0.65;
      chapterNum = '06';
      chapterName = 'Cloud';
      activeNavHref = '#fleet';
      telemetry = `FL${String(Math.round(lerp(180, 380, cp)))}`;
    }
    if (cloudsPhoto) {
      cloudsPhoto.style.transform = `scale(${lerp(1.06, 1.18, cp)}) translate3d(${-cp * 2}%, ${cp * 1.5}%, 0)`;
    }
    if (cloudsWhiteWash) {
      cloudsWhiteWash.style.opacity = String(easeInOutCubic(invLerp(0.52, 0.94, cp)));
    }
    if (cloudsCaption) {
      cloudsCaption.style.opacity = String(1 - invLerp(0.38, 0.64, cp));
      cloudsCaption.style.transform = `translate3d(0, ${-cp * 36}px, 0)`;
    }
    if (cloudsJet) {
      const jetW = cloudsJet.getBoundingClientRect().width || 460;
      const jetX = lerp(-jetW - 80, window.innerWidth + 120, easeInOutCubic(invLerp(0.06, 0.92, cp)));
      const jetScale = lerp(0.88, 1.1, invLerp(0.06, 0.92, cp));
      cloudsJet.style.transform = `translate3d(${jetX}px, -50%, 0) scale(${jetScale})`;
    }

    /* ----- Credentials, Projects, Stack & Footer Contrast ----- */
    if (credentialsSec) {
      const cr = credentialsSec.getBoundingClientRect();
      if (cr.top <= window.innerHeight * 0.6 && cr.bottom >= window.innerHeight * 0.2) {
        chapterNum = '06';
        chapterName = 'Profile';
        activeNavHref = '#credentials';
        isDarkTheme = false;
      }
    }
    if (projectsSec) {
      const pr = projectsSec.getBoundingClientRect();
      if (pr.top <= window.innerHeight * 0.55 && pr.bottom >= window.innerHeight * 0.2) {
        chapterNum = '07';
        chapterName = 'Projects';
        activeNavHref = '#projects';
        isDarkTheme = false;
      }
    }
    if (stackSec) {
      const sr = stackSec.getBoundingClientRect();
      if (sr.top <= window.innerHeight * 0.55 && sr.bottom >= window.innerHeight * 0.2) {
        chapterNum = '08';
        chapterName = 'Stack';
        activeNavHref = '#stack';
        isDarkTheme = false;
      }
    }
    if (footerSec) {
      const fr = footerSec.getBoundingClientRect();
      if (fr.top <= window.innerHeight * 0.68) {
        chapterNum = '08';
        chapterName = 'Contact';
        activeNavHref = '#contact';
      }
      if (fr.top <= 90) {
        isDarkTheme = true;
      }
    }

    if (activeNavHref !== lastNavHref) {
      lastNavHref = activeNavHref;
      navLinks.forEach((a) => {
        const isCurr = a.getAttribute('href') === activeNavHref;
        a.classList.toggle('active', isCurr);
        if (isCurr) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }

    if (header) header.classList.toggle('theme-dark', isDarkTheme);
    if (scrollGauge) scrollGauge.classList.toggle('theme-dark', isDarkTheme);
    if (telemetryChip) {
      telemetryChip.classList.toggle('visible', Boolean(telemetry));
      telemetryChip.classList.toggle('theme-dark', isDarkTheme);
    }
    if (telemetryText && telemetry) telemetryText.textContent = telemetry;
    if (railChapter) railChapter.textContent = chapterNum;
    if (railLabel) railLabel.textContent = chapterName;

    drawOcean(dt);
    requestAnimationFrame(updateChoreography);
  }

  /* ------------------------------------------------------------------------
     8. Quick Scroll Jump via Circular Gauge Button
     ------------------------------------------------------------------------ */
  const JUMP_TARGETS = ['#services', '#road-track', '#experience', '#fleet', '#clouds', '#credentials', '#projects', '#stack', '#contact'];
  if (scrollGauge) {
    scrollGauge.addEventListener('click', () => {
      const y = window.scrollY;
      for (const sel of JUMP_TARGETS) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top > y + 120) {
          window.scrollTo({ top, behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (id === '#services' && heroTrack) {
        const servTop = heroTrack.offsetTop + (heroTrack.offsetHeight - window.innerHeight) * 0.56;
        window.scrollTo({ top: servTop, behavior: 'smooth' });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  renderStackMatrix();
  requestAnimationFrame(updateChoreography);
})();
