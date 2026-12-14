(function () {
  const endpoint = 'https://kreditmotorhonda.tech/api/analytics';
  const sessionKey = 'hwa-visitor-session';

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `click_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }

  function getSessionId() {
    try {
      let sessionId = window.sessionStorage.getItem(sessionKey);
      if (!sessionId) {
        sessionId = createId();
        window.sessionStorage.setItem(sessionKey, sessionId);
      }
      return sessionId;
    } catch {
      return createId();
    }
  }

  function getTrafficSource() {
    if (!document.referrer) return 'Direct';

    try {
      const referrerHost = new URL(document.referrer).hostname.toLowerCase();
      if (/google\.|bing\.|yahoo\.|duckduckgo\./.test(referrerHost)) return 'Organik Search';
      if (/facebook\.|instagram\.|tiktok\.|youtube\.|x\.com$|twitter\.|linkedin\./.test(referrerHost)) return 'Social Media';
      if (referrerHost !== window.location.hostname.toLowerCase()) return 'Referral';
    } catch {
      return 'Lainnya';
    }

    return 'Direct';
  }

  function sendEvent(type, payload) {
    void fetch(`${endpoint}/${type}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
      mode: 'cors',
    }).then(function (response) {
      if (!response.ok) {
        console.error('Owner analytics event failed:', type, response.status);
      }
    }).catch(function (error) {
      console.error('Owner analytics event request failed:', type, error);
    });
  }

  sendEvent('visit', {
    sessionId: getSessionId(),
    path: window.location.pathname,
    source: getTrafficSource(),
  });

  document.addEventListener('click', function (event) {
    const target = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!target) return;

    let destination;
    try {
      destination = new URL(target.href, window.location.href);
    } catch {
      return;
    }

    if (!/^(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)$/i.test(destination.hostname)) return;

    const menu = String(target.getAttribute('aria-label') || target.title || target.innerText || 'WhatsApp')
      .trim()
      .replace(/[\u0000-\u001f]/g, ' ')
      .slice(0, 120);
    const payload = {
      sessionId: getSessionId(),
      eventId: createId(),
      path: window.location.pathname,
      menu: menu || 'WhatsApp',
      registerSalesCounterLead: true,
    };

    sendEvent('whatsapp', payload);
  }, true);
})();
