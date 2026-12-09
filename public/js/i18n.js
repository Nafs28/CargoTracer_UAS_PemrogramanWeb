/**
 * CargoTrace — Global World Language Selector (Intl.DisplayNames + Google Translate Element)
 */
(function () {
    const STORAGE_KEY = 'cargotrace_lang';
    const BASE_LANGS = [
        'id', 'en', 'ar', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'ja', 'ko', 'ru', 'pt', 'nl', 'it', 'tr', 'hi',
        'ms', 'th', 'vi', 'tl', 'jw', 'su', 'af', 'sq', 'am', 'hy', 'as', 'ay', 'az', 'bm', 'eu', 'be', 'bn',
        'bho', 'bs', 'bg', 'ca', 'ceb', 'co', 'hr', 'cs', 'da', 'dv', 'doi', 'eo', 'et', 'ee', 'fi', 'fy', 'gl',
        'ka', 'el', 'gn', 'gu', 'ht', 'ha', 'haw', 'iw', 'hmn', 'hu', 'is', 'ig', 'ilo', 'ga', 'kn', 'kk', 'km',
        'rw', 'gom', 'kri', 'ku', 'ckb', 'ky', 'lo', 'la', 'lv', 'ln', 'lt', 'lg', 'lb', 'mk', 'mai', 'mg', 'ml',
        'mt', 'mi', 'mr', 'mni-Mtei', 'lus', 'mn', 'my', 'ne', 'no', 'ny', 'or', 'om', 'ps', 'fa', 'pl', 'pa',
        'qu', 'ro', 'sm', 'sa', 'gd', 'nso', 'sr', 'st', 'sn', 'sd', 'si', 'sk', 'sl', 'so', 'sw', 'sv', 'tg',
        'ta', 'tt', 'te', 'ti', 'ts', 'tk', 'ak', 'uk', 'ur', 'ug', 'uz', 'cy', 'xh', 'yi', 'yo', 'zu',
    ];
    const BCP_MAP = {
        iw: 'he', jw: 'jv', tl: 'fil', 'zh-CN': 'zh-Hans', 'zh-TW': 'zh-Hant', 'mni-Mtei': 'mni',
    };

    const style = document.createElement('style');
    style.textContent = `
        .goog-te-banner-frame, iframe.goog-te-banner-frame, .skiptranslate > iframe, iframe.skiptranslate,
        .VIpgJd-ZVi9od-ORHb-OEVmcd, .VIpgJd-ZVi9od-aZ2wEe-wOHMyf, #goog-gt-tt, .goog-te-balloon-frame {
            display: none !important; visibility: hidden !important;
        }
        body { top: 0 !important; position: static !important; }
        .goog-text-highlight { background: transparent !important; box-shadow: none !important; }
        .ct-lang-select {
            background-color: #EFECE6 !important; color: #1C1917 !important;
            border: 1px solid rgba(255, 255, 255, 0.6) !important;
            box-shadow: 4px 4px 8px #D6D1C7, -4px -4px 8px #FFFFFF !important;
        }
        html.dark .ct-lang-select {
            background-color: #221F1C !important; color: #F5F2EB !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            box-shadow: 4px 4px 8px #0E0D0C, -4px -4px 8px #282420 !important;
        }
    `;
    document.head.appendChild(style);

    function clearGoogTransCookies() {
        const host = window.location.hostname;
        ['/', ''].forEach((p) => {
            const pathAttr = p ? `; path=${p}` : '';
            document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT${pathAttr}`;
            if (host) {
                document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT${pathAttr}; domain=${host}`;
                document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT${pathAttr}; domain=.${host}`;
            }
        });
    }

    function setGoogTransCookie(lang) {
        document.cookie = `googtrans=/id/${lang}; path=/`;
    }

    const savedLang = localStorage.getItem(STORAGE_KEY) || 'id';
    if (savedLang !== 'id') {
        setGoogTransCookie(savedLang);
    } else {
        clearGoogTransCookies();
    }

    const idNames = (() => {
        try { return new Intl.DisplayNames(['id'], { type: 'language', fallback: 'none' }); } catch { return null; }
    })();
    const enNames = (() => {
        try { return new Intl.DisplayNames(['en'], { type: 'language', fallback: 'none' }); } catch { return null; }
    })();

    function formatLabel(code, fallbackName) {
        if (code === 'id') return '🌐 Bahasa Indonesia';
        const bcp = BCP_MAP[code] || code;
        let display = '';
        let nativeName = '';
        try { display = idNames ? (idNames.of(bcp) || '') : ''; } catch {}
        if (!display && fallbackName) display = fallbackName;
        if (!display) {
            try { display = enNames ? (enNames.of(bcp) || '') : ''; } catch {}
        }
        try {
            const nat = new Intl.DisplayNames([bcp], { type: 'language', fallback: 'none' });
            nativeName = nat.of(bcp) || '';
        } catch {}
        const base = (display && display.toLowerCase() !== code.toLowerCase())
            ? display
            : (fallbackName || code.toUpperCase());
        if (
            nativeName &&
            nativeName.toLowerCase() !== base.toLowerCase() &&
            nativeName.toLowerCase() !== code.toLowerCase()
        ) {
            return `${base} (${nativeName})`;
        }
        return base;
    }

    function populateSelects(extraMap) {
        // Use Google Translate's live option list once loaded so every option is guaranteed supported
        const codes = new Set(extraMap && Object.keys(extraMap).length ? ['id', ...Object.keys(extraMap)] : BASE_LANGS);
        const others = Array.from(codes)
            .filter((c) => c !== 'id')
            .map((c) => ({ code: c, label: formatLabel(c, extraMap?.[c]) }))
            .sort((a, b) => a.label.localeCompare(b.label, 'id'));

        const active = localStorage.getItem(STORAGE_KEY) || 'id';
        document.querySelectorAll('select.ct-lang-select').forEach((sel) => {
            const frag = document.createDocumentFragment();
            const idOpt = document.createElement('option');
            idOpt.value = 'id';
            idOpt.textContent = '🌐 Bahasa Indonesia';
            frag.appendChild(idOpt);
            others.forEach((item) => {
                const opt = document.createElement('option');
                opt.value = item.code;
                opt.textContent = item.label;
                frag.appendChild(opt);
            });
            sel.innerHTML = '';
            sel.appendChild(frag);
            sel.value = codes.has(active) ? active : 'id';
        });
    }

    function syncAllSelects(lang) {
        document.querySelectorAll('select.ct-lang-select').forEach((sel) => {
            sel.value = lang;
        });
    }

    function triggerCombo(combo, lang) {
        const prev = combo.value;
        combo.value = lang;
        combo.dispatchEvent(new Event('change', { bubbles: true }));
        // Google Translate sometimes ignores the first event when switching between non-source languages
        if (prev && prev !== 'id' && prev !== lang) {
            setTimeout(() => {
                combo.value = lang;
                combo.dispatchEvent(new Event('change', { bubbles: true }));
            }, 120);
        }
    }

    window.setAppLanguage = function (lang) {
        if (!lang) return;
        localStorage.setItem(STORAGE_KEY, lang);
        syncAllSelects(lang);

        if (lang === 'id') {
            clearGoogTransCookies();
            window.location.reload();
            return;
        }

        setGoogTransCookie(lang);
        const combo = document.querySelector('select.goog-te-combo');
        if (combo) {
            triggerCombo(combo, lang);
            return;
        }

        let elapsed = 0;
        const timer = setInterval(() => {
            elapsed += 150;
            const c = document.querySelector('select.goog-te-combo');
            if (c) {
                clearInterval(timer);
                triggerCombo(c, lang);
            } else if (elapsed >= 3000) {
                clearInterval(timer);
                if (typeof window.toast === 'function') {
                    window.toast('Layanan terjemahan belum tersedia (periksa koneksi internet).', 'warning');
                }
            }
        }, 150);
    };

    window.ctGoogleTranslateInit = function () {
        if (!window.google?.translate?.TranslateElement) return;
        new window.google.translate.TranslateElement(
            { pageLanguage: 'id', autoDisplay: false },
            'google_translate_element'
        );
        let tries = 0;
        const syncExtra = setInterval(() => {
            tries++;
            const combo = document.querySelector('select.goog-te-combo');
            if (combo && combo.options.length > 1) {
                clearInterval(syncExtra);
                const extraMap = {};
                Array.from(combo.options).forEach((o) => {
                    if (o.value) extraMap[o.value] = o.textContent.trim();
                });
                populateSelects(extraMap);
            } else if (tries >= 20) {
                clearInterval(syncExtra);
            }
        }, 200);
    };

    document.addEventListener('DOMContentLoaded', () => {
        populateSelects(null);
        const container = document.createElement('div');
        container.id = 'google_translate_element';
        container.className = 'notranslate';
        container.style.display = 'none';
        document.body.appendChild(container);

        const s = document.createElement('script');
        s.src = 'https://translate.google.com/translate_a/element.js?cb=ctGoogleTranslateInit';
        s.async = true;
        document.head.appendChild(s);
    });
})();
