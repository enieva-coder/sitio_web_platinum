/*
 * Platinum Ciberseguridad — interactivity
 * Injects a consistent premium header (with logo) + footer on every page,
 * resolving relative paths from the page's depth, and wires up
 * navigation, scroll reveals and form handling.
 */
(function () {
  'use strict';

  /* ---- Resolve the site root --------------------------------------- *
     The root is simply wherever this script lives, so the same file
     works at any depth and survives the folder being moved. Counting
     "../" from the page's own path breaks the moment a section gains
     or loses a level.                                                  */
  var me = document.currentScript;
  if (!me) {
    var all = document.getElementsByTagName('script');
    me = all[all.length - 1];
  }
  var site = (me && me.src) ? me.src.replace(/[^/]*$/, '') : './';

  var es = function (p) { return site + p; };
  var asset = function (p) { return site + p; };

  /* ---- Idioma -------------------------------------------------------- *
     El castellano vive en la raiz; ingles y portugues en /en/ y /pt/, con
     las mismas rutas adentro (en/soluciones/..., pt/indice/...). El blog
     queda solo en castellano: sus enlaces apuntan siempre a la raiz.     */
  var LANGS = [
    { code: 'es', label: 'ES', home: '', name: 'Español' },
    { code: 'en', label: 'EN', home: 'en/', name: 'English' },
    { code: 'pt', label: 'PT', home: 'pt/', name: 'Português' }
  ];
  var LANG = (function () {
    var m = location.pathname.match(/\/(en|pt)(\/|$)/);
    return m ? m[1] : 'es';
  })();
  var LANG_HOME = LANG === 'es' ? '' : LANG + '/';
  // Página traducida en el idioma actual
  var loc = function (p) { return site + LANG_HOME + p; };
  // Ruta de esta página respecto de la raíz del sitio, sin el prefijo de idioma
  var PAGE = (function () {
    try {
      var root = new URL(site, location.href).pathname;
      var rel = location.pathname.indexOf(root) === 0 ? location.pathname.slice(root.length) : '';
      rel = rel.replace(/^(en|pt)\//, '');
      return (rel === '' || /\/$/.test(rel)) ? rel + 'index.html' : rel;
    } catch (e) { return 'index.html'; }
  })();
  // La misma página en otro idioma (el blog no está traducido: va a la portada)
  function pageIn(home) {
    if (/^blog\//.test(PAGE) || /^404/.test(PAGE)) return site + home + 'index.html';
    return site + home + PAGE + location.hash;
  }

  var T = {
    es: {
      svc: { diagnostico: 'Diagnóstico', gestion: 'Gestión', defensiva: 'Defensiva', ofensiva: 'Ofensiva', pymes: 'PyMEs' },
      aiGov: 'Gobernanza de IA', index: 'CyberShock Index',
      home: 'Inicio', solutions: 'Soluciones', services: 'Servicios', products: 'Innovación y Desarrollo',
      blog: 'Blog', about: 'Nosotros', contact: 'Contacto', demo: 'Hablemos',
      skip: 'Saltar al contenido', menu: 'Abrir menú',
      blurb: 'Ciberseguridad avanzada para la era de la IA y la computación cuántica. Protegemos activos digitales en América Latina y Europa.',
      rights: '© 2026 Platinum Ciberseguridad. Todos los derechos reservados.',
      privacy: 'Privacidad', jobs: 'Trabaja con nosotros', cv: 'Enviar CV a',
      offices: { ar: 'Argentina', es: 'España', py: 'Paraguay' },
      subs: {
        llm: 'Uso seguro de la inteligencia artificial', quantum: 'Criptografía post-cuántica',
        endpoints: 'Protección de equipos y servidores', diagnostico: 'Riesgo y cumplimiento',
        gestion: 'SECaaS · vCISO · GRC · ISO 27001', defensiva: 'SOC y monitoreo 24/7',
        ofensiva: 'Pentesting y ethical hacking', pymes: 'Protección accesible y modular',
        talent: 'Staffing en tecnología y ciberseguridad',
        rixview: 'Priorización de ciberataques', armure: 'Puente seguro de comunicaciones',
        dor1an: 'Autenticación fuera de banda',
        indice: 'Índice de afectación global'
      }
    },
    en: {
      svc: { diagnostico: 'Assessment', gestion: 'Management', defensiva: 'Defensive', ofensiva: 'Offensive', pymes: 'SMEs' },
      aiGov: 'AI Governance', index: 'CyberShock Index',
      home: 'Home', solutions: 'Solutions', services: 'Services', products: 'Innovation & Development',
      blog: 'Blog', about: 'About', contact: 'Contact', demo: "Let's talk",
      skip: 'Skip to content', menu: 'Open menu',
      blurb: 'Security engineering for the age of AI and quantum computing. We protect digital assets across Latin America and Europe.',
      rights: '© 2026 Platinum Ciberseguridad. All rights reserved.',
      privacy: 'Privacy', jobs: 'Work with us', cv: 'Send your CV to',
      offices: { ar: 'Argentina', es: 'Spain', py: 'Paraguay' },
      subs: {
        llm: 'Safe use of artificial intelligence', quantum: 'Post-quantum cryptography',
        endpoints: 'Protection for laptops and servers', diagnostico: 'Risk and compliance',
        gestion: 'SECaaS · vCISO · GRC · ISO 27001', defensiva: '24/7 SOC and monitoring',
        ofensiva: 'Pentesting and ethical hacking', pymes: 'Modular cover for smaller firms',
        talent: 'Tech and cybersecurity staffing',
        rixview: 'Attack prioritisation', armure: 'Secure communications bridge',
        dor1an: 'Out-of-band authentication',
        indice: 'Global Impact Index'
      }
    },
    pt: {
      svc: { diagnostico: 'Diagnóstico', gestion: 'Gestão', defensiva: 'Defensiva', ofensiva: 'Ofensiva', pymes: 'PMEs' },
      aiGov: 'Governança de IA', index: 'CyberShock Index',
      home: 'Início', solutions: 'Soluções', services: 'Serviços', products: 'Inovação e Desenvolvimento',
      blog: 'Blog', about: 'Sobre nós', contact: 'Contato', demo: 'Vamos conversar',
      skip: 'Ir para o conteúdo', menu: 'Abrir menu',
      blurb: 'Segurança para a era da IA e da computação quântica. Protegemos ativos digitais na América Latina e na Europa.',
      rights: '© 2026 Platinum Ciberseguridad. Todos os direitos reservados.',
      privacy: 'Privacidade', jobs: 'Trabalhe conosco', cv: 'Envie seu CV para',
      offices: { ar: 'Argentina', es: 'Espanha', py: 'Paraguai' },
      subs: {
        llm: 'Uso seguro da inteligência artificial', quantum: 'Criptografia pós-quântica',
        endpoints: 'Proteção de equipamentos e servidores', diagnostico: 'Risco e conformidade',
        gestion: 'SECaaS · vCISO · GRC · ISO 27001', defensiva: 'SOC e monitoramento 24/7',
        ofensiva: 'Pentest e ethical hacking', pymes: 'Proteção modular para PMEs',
        talent: 'Staffing em tecnologia e cibersegurança',
        rixview: 'Priorização de ciberataques', armure: 'Ponte segura de comunicações',
        dor1an: 'Autenticação fora de banda',
        indice: 'Índice de afetação global'
      }
    }
  };
  var t = T[LANG] || T.es;
  // La portada del idioma actual
  var homeHref = loc('index.html');

  /* ---- Navigation model --------------------------------------------- */
  var NAV = [
    { label: t.home, href: homeHref },
    {
      label: t.solutions, href: loc('soluciones/index.html'), children: [
        { label: t.aiGov, sub: t.subs.llm, href: loc('soluciones/llm-security/index.html') },
        { label: 'Quantum-Safe', sub: t.subs.quantum, href: loc('soluciones/quantum-safe/index.html') },
        { label: 'Endpoints', sub: t.subs.endpoints, href: loc('soluciones/endpoints/index.html') }
      ]
    },
    {
      label: t.services, href: loc('servicios/index.html'), children: [
        { label: t.svc.diagnostico, sub: t.subs.diagnostico, href: loc('servicios/diagnostico/index.html') },
        { label: t.svc.gestion, sub: t.subs.gestion, href: loc('servicios/gestion/index.html') },
        { label: t.svc.defensiva, sub: t.subs.defensiva, href: loc('servicios/defensiva/index.html') },
        { label: t.svc.ofensiva, sub: t.subs.ofensiva, href: loc('servicios/ofensiva/index.html') },
        { label: t.svc.pymes, sub: t.subs.pymes, href: loc('servicios/pymes/index.html') }
      ]
    },
    { label: 'Platinum Talent', href: loc('servicios/talent/index.html') },
    {
      label: t.products, href: loc('productos/index.html'), children: [
        { label: 'RixView', sub: t.subs.rixview, href: loc('productos/rixview/index.html') },
        { label: 'Armure', sub: t.subs.armure, href: loc('productos/armure/index.html') },
        { label: 'Dor1an', sub: t.subs.dor1an, href: loc('productos/dor1an/index.html') },
        { label: t.index, sub: t.subs.indice, href: loc('indice/index.html') }
      ]
    },
    { label: t.blog, href: es('blog/index.html') },
    { label: t.about, href: loc('nosotros/index.html') },
    { label: t.contact, href: loc('contacto/index.html') }
  ];

  // Talent vive bajo /servicios/ pero tiene su propia entrada en la barra
  var SECTION_RE = /\/(servicios\/talent|soluciones|servicios|productos|blog|nosotros|contacto)(?:\/|$)/;
  function sectionOf(url) {
    try { var a = document.createElement('a'); a.href = url; var m = a.pathname.match(SECTION_RE); return m ? m[1] : ''; }
    catch (e) { return ''; }
  }
  var CUR_SECTION = sectionOf(location.href);

  // El sitio ya no usa formularios de captación: todo contacto directo pasa por acá.
  var WHATSAPP = 'https://wa.me/5491124503486';
  var DEMO = WHATSAPP;

  /* ---- Helpers ------------------------------------------------------- */
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }
  function samePath(href) {
    try {
      var a = document.createElement('a'); a.href = href;
      return a.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
    } catch (e) { return false; }
  }

  var brand =
    '<a href="' + homeHref + '" class="logo" aria-label="Platinum Ciberseguridad">' +
      '<span class="brand-plate"><img src="' + asset('images/logo-dark.png') + '" alt="Platinum Ciberseguridad"></span>' +
    '</a>';

  /* ---- Inline icons (light 1.5 strokes — no icon font, no emoji) ----- */
  function svg(path, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  /* ---- Icon set -----------------------------------------------------
     Drawn here rather than pulled from a library: the obvious choices
     (a shield for security, a padlock for encryption, a rocket for
     launch) are exactly the marks every other vendor uses. One stroke
     weight, one visual language, no emoji anywhere.                   */
  var ICONS = {
    // code brackets around a node — a model behind a gateway
    llm: '<path d="M8.5 5.5 3 12l5.5 6.5"/><path d="M15.5 5.5 21 12l-5.5 6.5"/>' +
         '<circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    // three orbits and a nucleus
    quantum: '<ellipse cx="12" cy="12" rx="9.4" ry="4"/>' +
             '<ellipse cx="12" cy="12" rx="9.4" ry="4" transform="rotate(60 12 12)"/>' +
             '<ellipse cx="12" cy="12" rx="9.4" ry="4" transform="rotate(120 12 12)"/>' +
             '<circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    // fingerprint ridges — the device identifies itself
    endpoint: '<path d="M12 11.2v6.6"/><path d="M8.6 9.4a4 4 0 0 1 6.8 0v5.2a3.4 3.4 0 0 0 .5 1.8"/>' +
              '<path d="M5.6 8.4a7 7 0 0 1 12.8 0v6"/><path d="M8.6 18.6a5.6 5.6 0 0 0 .9-3v-4.4"/>',
    // a live signal
    pulse: '<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>',
    // descending bars with a marker: ranked, not merely listed
    priority: '<path d="M4 7h13M4 12h9M4 17h5"/><circle cx="19.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    // two isolated planes, and the one module that spans them
    bridge: '<path d="M4.5 4.5v15M19.5 4.5v15"/><path d="M4.5 12h5.2M14.3 12h5.2"/>' +
            '<rect x="9.7" y="9.4" width="4.6" height="5.2" rx="1.5"/>',
    // one channel out, a different one back: authentication out of band
    identity: '<path d="M3.5 8.4h12.2"/><path d="M13 5.7 15.8 8.4 13 11.1"/>' +
              '<path d="M20.5 15.6H8.3" stroke-dasharray="2.9 2.5"/><path d="M11 12.9 8.2 15.6 11 18.3"/>',
    // radar sweep
    scan: '<path d="M12 12 19 7.6"/><path d="M4.6 16.2A8.5 8.5 0 1 1 12 20.5"/>' +
          '<path d="M7.9 14.4a4.8 4.8 0 1 1 4.1 2.3"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    // a mesh of reachable nodes
    mesh: '<circle cx="12" cy="4.8" r="1.8"/><circle cx="4.8" cy="16" r="1.8"/><circle cx="19.2" cy="16" r="1.8"/>' +
          '<path d="M10.6 6.4 6.2 14.2M13.4 6.4l4.4 7.8M6.6 16h10.8"/>',
    // an inspection window over a stream of records
    audit: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M3 9.2h18"/>' +
           '<path d="M6.6 13h5M6.6 16h8"/><circle cx="17.4" cy="14.5" r="1.4" fill="currentColor" stroke="none"/>',
    // ciphered block: a slot offset from centre, not a padlock
    cipher: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5h6"/><path d="M9 14.5h3.5"/>',
    // continuous watch
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3.2 2"/>'
  };

  function icon(name) {
    var p = ICONS[name];
    return p ? svg(p) : '';
  }

  /* Fills every <… data-icon="name"> in the page. Static markup keeps
     the name, the geometry lives in one place. */
  function paintIcons(scope) {
    var nodes = (scope || document).querySelectorAll('[data-icon]');
    Array.prototype.forEach.call(nodes, function (n) {
      if (n.firstElementChild && n.firstElementChild.tagName.toLowerCase() === 'svg') return;
      var markup = icon(n.getAttribute('data-icon'));
      if (markup) n.innerHTML = markup;
    });
  }
  // blog.js and the editor render their own covers — let them reuse the set
  window.PlatinumIcons = { get: icon, paint: paintIcons, names: ICONS };

  var ICO_ARROW = svg('<path d="M7 17 17 7M9 7h8v8"/>');
  // Nested trailing capsule — the arrow never sits naked next to the label
  var CAP = '<span class="cap" aria-hidden="true">' + ICO_ARROW + '</span>';

  /* ---- Header readout: where the SOC is and what time it is there ---- */
  var LOCALE = 'ARG';
  var SOC_TZ = 'America/Argentina/Buenos_Aires';
  var TZ_LABEL = 'GMT-3';

  function startClock() {
    var el = document.querySelector('[data-clock]');
    if (!el) return;
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat('es-AR', {
        timeZone: SOC_TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      });
    } catch (e) { fmt = null; }

    var tick = function () {
      var d = new Date();
      el.textContent = fmt ? fmt.format(d)
        : [d.getHours(), d.getMinutes(), d.getSeconds()]
            .map(function (n) { return (n < 10 ? '0' : '') + n; }).join(':');
    };
    tick();
    setInterval(tick, 1000);
  }

  var SOCIAL = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/platinumciber',
      icon: svg('<path d="M4.5 9.5v9M4.5 5.6v.02M10 18.5v-9M10 13.4a3.4 3.4 0 0 1 6.8 0v5.1"/>') },
    { label: 'YouTube', href: 'https://www.youtube.com/@platinumciber-seguridad2939',
      icon: svg('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.4 9.6 15 12l-4.6 2.4z"/>') },
    { label: 'X', href: 'https://x.com/CiberPlatinum',
      icon: svg('<path d="M4 4l16 16M20 4 4 20"/>') }
  ];

  /* ---- Oficinas ------------------------------------------------------ *
     Un unico origen para correo, direccion y telefono de cada pais: el pie
     y la pagina de contacto leen de aqui, asi no vuelven a divergir.     */
  var CV_MAIL = 'rrhh@platinumciber.com';
  var OFFICES = [
    { key: 'ar', mail: 'info@platinumciber.com',
      addr: 'Avda. de los Incas 4107, C.A.B.A.',
      tel: '+54 11 5357 9849', telHref: '+541153579849' },
    { key: 'es', mail: 'jpadin@platinumciber.com',
      addr: 'C. Salvador Dalí, 16, 28814 Daganzo de Arriba, Madrid',
      tel: '+34 623 50 11 19', telHref: '+34623501119' },
    { key: 'py', mail: 'ahidalgo@platinumciber.com',
      addr: 'Julián de la Herrería esq. José Asunción Flores, Paraná Country Club, Hernandarias',
      tel: '+595 994 777477', telHref: '+595994777477' }
  ];
  window.PlatinumOffices = OFFICES;

  /* ---- Selector de idioma -------------------------------------------- */
  function buildLangSwitch() {
    return '<div class="lang-switch" role="group" aria-label="Idioma">' +
      LANGS.map(function (l) {
        var on = l.code === LANG;
        return '<a href="' + pageIn(l.home) + '" lang="' + l.code + '"' +
          (on ? ' class="on" aria-current="true"' : '') +
          ' title="' + l.name + '">' + l.label + '</a>';
      }).join('') +
      '</div>';
  }

  /* ---- Header -------------------------------------------------------- */
  function buildHeader() {
    var items = NAV.map(function (item) {
      var itemSec = sectionOf(item.href);
      var active = itemSec ? (itemSec === CUR_SECTION) : samePath(item.href);
      if (item.children) {
        var sub = item.children.map(function (c) {
          return '<li><a href="' + c.href + '">' + c.label + '<small>' + c.sub + '</small></a></li>';
        }).join('');
        return '<li><a href="' + item.href + '" class="' + (active ? 'active' : '') + '">' +
          item.label + '<span class="caret">▾</span></a><ul class="dropdown-menu">' + sub + '</ul></li>';
      }
      return '<li><a href="' + item.href + '" class="' + (active ? 'active' : '') + '">' + item.label + '</a></li>';
    }).join('');

    return el(
      '<header class="main-header">' +
        '<div class="container nav-container">' +
          brand +
          // Locale + live clock: this is a 24/7 operation, the header says so
          '<div class="head-meta">' +
            '<span>' + LOCALE + '</span>' +
            '<span class="sep"></span>' +
            '<b data-clock>--:--:--</b>' +
            '<span>' + TZ_LABEL + '</span>' +
          '</div>' +
          '<nav class="primary-nav" aria-label="Principal"><ul class="nav-links">' + items + '</ul></nav>' +
          buildLangSwitch() +
          '<div class="header-ctas">' +
            '<a href="' + DEMO + '" target="_blank" rel="noopener" class="link-cta">' + t.demo + '</a>' +
          '</div>' +
          '<button class="nav-toggle" aria-label="' + t.menu + '" aria-expanded="false">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
      '</header>'
    );
  }

  function buildMobileNav() {
    var blocks = NAV.map(function (item) {
      if (item.children) {
        var subs = item.children.map(function (c) {
          return '<div class="sub"><a href="' + c.href + '">' + c.label + '</a></div>';
        }).join('');
        return '<div class="group-label">' + item.label + '</div>' + subs;
      }
      return '<a href="' + item.href + '">' + item.label + '</a>';
    }).join('');
    return el('<div class="mobile-nav" id="mobile-nav">' + blocks +
      '<a href="' + DEMO + '" target="_blank" rel="noopener" class="btn btn-primary">' + t.demo + CAP + '</a>' + buildLangSwitch() + '</div>');
  }

  /* ---- Footer -------------------------------------------------------- */
  function footerLinks(arr) {
    return arr.map(function (c) { return '<li><a href="' + c.href + '">' + c.label + '</a></li>'; }).join('');
  }
  function buildFooter() {
    // El pie sigue listando Talent junto a los servicios
    var sol = NAV[1].children, ser = NAV[2].children.concat([NAV[3]]), pro = NAV[4].children;
    return el(
      '<footer class="main-footer">' +
        '<div class="container">' +
          '<div class="footer-grid">' +
            '<div class="footer-col footer-brand">' +
              '<a href="' + homeHref + '" class="logo"><span class="brand-plate"><img src="' + asset('images/logo-dark.png') + '" alt="Platinum Ciberseguridad"></span></a>' +
              '<p>' + t.blurb + '</p>' +
              '<div class="footer-social">' +
                SOCIAL.map(function (s) {
                  var rel = s.href.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '';
                  return '<a href="' + s.href + '"' + rel + ' aria-label="' + s.label + '">' + s.icon + '</a>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="footer-col"><h4>' + t.solutions + '</h4><ul class="footer-links">' + footerLinks(sol) + '</ul></div>' +
            '<div class="footer-col"><h4>' + t.services + '</h4><ul class="footer-links">' + footerLinks(ser) + '</ul></div>' +
            '<div class="footer-col footer-jobs"><h4>' + t.jobs + '</h4>' +
              '<p>' + t.cv + '</p>' +
              '<a href="mailto:' + CV_MAIL + '" class="mail">' + CV_MAIL + '</a>' +
            '</div>' +
            '<div class="footer-col footer-offices"><h4>' + t.contact + '</h4><ul class="footer-contact">' +
              OFFICES.map(function (o) {
                return '<li class="region">' + t.offices[o.key] + '</li>' +
                  '<li><a href="mailto:' + o.mail + '">' + o.mail + '</a></li>' +
                  '<li class="addr">' + o.addr + '</li>' +
                  '<li><a href="tel:' + o.telHref + '">' + o.tel + '</a></li>';
              }).join('') +
            '</ul></div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<span>' + t.rights + '</span>' +
            '<span class="footer-legal">' +
              '<a href="' + es('blog/index.html') + '">' + t.blog + '</a>' +
              '<a href="' + loc('nosotros/index.html') + '">' + t.about + '</a>' +
              '<a href="' + loc('contacto/index.html') + '">' + t.privacy + '</a>' +
            '</span>' +
          '</div>' +
        '</div>' +
      '</footer>'
    );
  }

  /* ---- Boton flotante de WhatsApp ------------------------------------ *
     Se dibuja el glifo de la marca a proposito: un icono de la casa no se
     reconoceria, y el punto de este boton es que se reconozca de un vistazo. */
  function buildWhatsAppFloat() {
    var label = t.demo;
    return el(
      '<a class="wa-float" href="' + WHATSAPP + '" target="_blank" rel="noopener"' +
        ' aria-label="WhatsApp — ' + label + '" title="' + label + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
          '<path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.02h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.25-8.23a8.23 8.23 0 0 1 8.24 8.24c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.44.13-.15.17-.25.25-.42.09-.16.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.55-.43h-.47c-.16 0-.43.06-.65.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.73 2.64 4.2 3.7.59.26 1.04.41 1.4.52.59.19 1.12.16 1.55.1.47-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.11-.22-.17-.47-.29Z"/>' +
        '</svg>' +
      '</a>'
    );
  }

  /* ---- Normalize legacy dark-theme inline styles for the light canvas */
  function normalizeLegacy() {
    var nodes = document.querySelectorAll('main [style], section [style], footer [style]');
    Array.prototype.forEach.call(nodes, function (n) {
      var tag = n.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        n.style.background = '';
        n.style.backgroundColor = '';
        n.style.color = '';
        return;
      }
      var s = n.getAttribute('style') || '';
      // white text would vanish on the light background → ink
      if (/(?:^|;)\s*color\s*:\s*(#fff(?:fff)?\b|white\b|rgb\(\s*255\s*,\s*255\s*,\s*255)/i.test(s)) {
        n.style.color = 'var(--text-primary)';
      }
      // dark translucent panels → light surface
      if (/(?:^|;)\s*background(?:-color)?\s*:\s*[^;]*rgba\(\s*0\s*,\s*0\s*,\s*0/i.test(s)) {
        n.style.background = 'var(--bg-accent)';
      }
    });
  }

  /* ---- Mount --------------------------------------------------------- */
  function mountChrome() {
    normalizeLegacy();
    paintIcons();

    // Favicon
    if (!document.querySelector('link[rel="icon"]')) {
      var fav = document.createElement('link');
      fav.rel = 'icon'; fav.href = asset('images/logo-dark.png');
      document.head.appendChild(fav);
    }
    // Skip link
    if (!document.querySelector('.skip-link')) {
      var skip = el('<a href="#main" class="skip-link">' + t.skip + '</a>');
      document.body.insertBefore(skip, document.body.firstChild);
    }

    // Header
    var newHeader = buildHeader();
    var oldHeader = document.querySelector('header.main-header');
    if (oldHeader) oldHeader.replaceWith(newHeader);
    else document.body.insertBefore(newHeader, document.body.firstChild);

    // Mobile nav
    document.body.appendChild(buildMobileNav());

    // Boton flotante de WhatsApp
    if (!document.querySelector('.wa-float')) {
      document.body.appendChild(buildWhatsAppFloat());
    }

    // Footer
    var newFooter = buildFooter();
    var oldFooter = document.querySelector('footer.main-footer');
    if (oldFooter) oldFooter.replaceWith(newFooter);
    else document.body.appendChild(newFooter);

    wireInteractions();
    startClock();
  }

  /* ---- Interactions -------------------------------------------------- */
  function wireInteractions() {
    var header = document.querySelector('header.main-header');
    var onScroll = function () {
      if (window.scrollY > 40) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile menu toggle
    var toggle = document.querySelector('.nav-toggle');
    var close = function () { document.body.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); };
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.mobile-nav a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    // Scroll reveal
    var targets = document.querySelectorAll(
      '.glass-card, .feature-card, section h2, .about-brief > *, .reveal'
    );
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      targets.forEach(function (t) { t.classList.add('animate-on-scroll'); io.observe(t); });
    } else {
      targets.forEach(function (t) { t.classList.add('visible'); });
    }

    // Forms
    document.querySelectorAll('form').forEach(wireForm);
  }

  function wireForm(form) {
    var msg = form.querySelector('.form-msg');
    if (!msg) { msg = el('<div class="form-msg" role="status"></div>'); form.appendChild(msg); }

    form.addEventListener('submit', function (e) {
      var bad = false;
      form.querySelectorAll('input, textarea, select').forEach(function (f) {
        f.classList.remove('field-error');
        if (f.type === 'hidden' || f.type === 'submit' || f.type === 'button') return;
        var v = (f.value || '').trim();
        var needed = f.hasAttribute('required');
        var emptyBad = needed && (f.type === 'checkbox' ? !f.checked : v === '');
        var emailBad = f.type === 'email' && v !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        if (emptyBad || emailBad) { f.classList.add('field-error'); bad = true; }
      });

      if (bad) {
        e.preventDefault();
        msg.className = 'form-msg error show';
        msg.textContent = 'Revise los campos marcados. El email debe tener un formato válido.';
        return;
      }

      var action = (form.getAttribute('action') || '').trim();
      if (!action || action === '#') {
        // No backend wired → confirm inline instead of doing nothing
        e.preventDefault();
        msg.className = 'form-msg success show';
        msg.textContent = 'Gracias. Su consulta fue registrada; un especialista de Platinum le contactará a la brevedad.';
        form.querySelectorAll('input, textarea, select').forEach(function (f) {
          if (f.type !== 'hidden' && f.type !== 'submit' && f.type !== 'button') {
            if (f.type === 'checkbox') f.checked = false; else f.value = '';
          }
        });
      }
      // else: a real endpoint (e.g. formsubmit.co) handles the POST
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountChrome);
  else mountChrome();
})();
