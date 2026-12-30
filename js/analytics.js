(() => {
    if (location.hostname !== 'downitup.com') return;
    const id = 'G-X2M66B4BTC';
    const key = 'downitup-ga';
    let choice;
    try { choice = localStorage.getItem(key); } catch { return; }

    const panel = document.createElement('aside');
    panel.setAttribute('aria-label', 'Google Analytics preferences');
    panel.style.cssText = 'background:#161923;color:white;text-align:center;padding:12px;font:14px/1.6 system-ui';
    function button(label, action) {
        const element = document.createElement('button');
        element.textContent = label;
        element.style.cssText = 'background:#303747;color:white;border:1px solid #79839c;border-radius:8px;padding:6px 12px;margin:4px;cursor:pointer';
        element.onclick = action;
        panel.append(element);
    }
    function save(value) {
        try { localStorage.setItem(key, value); } catch { return; }
        if (choice === 'yes' && value === 'no') {
            window['ga-disable-' + id] = true;
            location.reload();
            return;
        }
        if (value === 'yes' && choice !== 'yes') start();
        choice = value;
        collapse();
    }
    function expand() {
        panel.innerHTML = 'Allow Google Analytics cookies to measure page visits and download clicks? <a style="color:#bcdcff" href="/privacy">Privacy policy</a> ';
        button('Allow', () => save('yes'));
        button('Decline', () => save('no'));
    }
    function collapse() {
        panel.replaceChildren();
        button('Google Analytics settings', expand);
    }
    function start() {
        window.dataLayer = window.dataLayer || [];
        function gtag() { window.dataLayer.push(arguments); }
        gtag('js', new Date());
        gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.append(script);
    }
    document.body.append(panel);
    if (choice) collapse();
    else expand();
    if (choice === 'yes') start();
})();
