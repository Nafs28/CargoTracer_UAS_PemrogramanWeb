/**
 * CargoTrace — National Languages Selector (Google Translate Element)
 */
(function () {
    const STORAGE_KEY = 'cargotrace_lang';
    const NATIONAL_LANGS = {
        id: 'Bahasa Indonesia',
        en: 'Inggris (English)',
        ar: 'Arab (العربية)',
        'zh-CN': 'Mandarin — Sederhana (简体中文)',
        'zh-TW': 'Mandarin — Tradisional (繁體中文)',
        ms: 'Melayu (Bahasa Melayu)',
        ja: 'Jepang (日本語)',
        ko: 'Korea (한국어)',
        th: 'Thailand (ไทย)',
        vi: 'Vietnam (Tiếng Việt)',
        tl: 'Filipina (Filipino)',
        my: 'Myanmar (မြန်မာ)',
        km: 'Kamboja (ខ្មែរ)',
        lo: 'Laos (ລາວ)',
        hi: 'India / Hindi (हिन्दी)',
        bn: 'Bangladesh / Bengali (বাংলা)',
        ur: 'Pakistan / Urdu (اردو)',
        ne: 'Nepal (नेपाली)',
        si: 'Sri Lanka / Sinhala (සිංහල)',
        dv: 'Maladewa (ދިވެހި)',
        fa: 'Iran / Persia (فارسی)',
        ps: 'Afganistan / Pashto (پښتو)',
        tr: 'Turki (Türkçe)',
        iw: 'Israel / Ibrani (עברית)',
        ru: 'Rusia (Русский)',
        uk: 'Ukraina (Українська)',
        be: 'Belarus (Беларуская)',
        pl: 'Polandia (Polski)',
        de: 'Jerman (Deutsch)',
        fr: 'Prancis (Français)',
        es: 'Spanyol (Español)',
        pt: 'Portugis (Português)',
        it: 'Italia (Italiano)',
        nl: 'Belanda (Nederlands)',
        el: 'Yunani (Ελληνικά)',
        sv: 'Swedia (Svenska)',
        no: 'Norwegia (Norsk)',
        da: 'Denmark (Dansk)',
        fi: 'Finlandia (Suomi)',
        is: 'Islandia (Íslenska)',
        ga: 'Irlandia (Gaeilge)',
        cs: 'Ceko (Čeština)',
        sk: 'Slowakia (Slovenčina)',
        hu: 'Hungaria (Magyar)',
        ro: 'Rumania (Română)',
        bg: 'Bulgaria (Български)',
        hr: 'Kroasia (Hrvatski)',
        sr: 'Serbia (Српски)',
        bs: 'Bosnia (Bosanski)',
        sl: 'Slovenia (Slovenščina)',
        sq: 'Albania (Shqip)',
        mk: 'Makedonia (Македонски)',
        et: 'Estonia (Eesti)',
        lv: 'Latvia (Latviešu)',
        lt: 'Lituania (Lietuvių)',
        mt: 'Malta (Malti)',
        lb: 'Luksemburg (Lëtzebuergesch)',
        ka: 'Georgia (ქართული)',
        hy: 'Armenia (Հայերեն)',
        az: 'Azerbaijan (Azərbaycan)',
        kk: 'Kazakhstan (Қазақ)',
        ky: 'Kirgizstan (Кыргызча)',
        uz: 'Uzbekistan (Oʻzbek)',
        tg: 'Tajikistan (Тоҷикӣ)',
        tk: 'Turkmenistan (Türkmen)',
        mn: 'Mongolia (Монгол)',
        am: 'Etiopia / Amharik (አማርኛ)',
        sw: 'Swahili (Kiswahili)',
        so: 'Somalia (Soomaali)',
        af: 'Afrika Selatan (Afrikaans)',
        mg: 'Madagaskar (Malagasy)',
        rw: 'Rwanda (Kinyarwanda)',
        ht: 'Haiti (Kreyòl Ayisyen)',
        sm: 'Samoa (Gagana Samoa)',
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
        .ct-theme-toggle {
            position: relative; display: inline-flex; align-items: center; justify-content: center;
            width: 34px; height: 34px; border-radius: 0.5rem; cursor: pointer; overflow: hidden;
            background-color: #EFECE6 !important; color: #1C1917 !important;
            border: 1px solid rgba(255, 255, 255, 0.6) !important;
            box-shadow: 4px 4px 8px #D6D1C7, -4px -4px 8px #FFFFFF !important;
        }
        html.dark .ct-theme-toggle {
            background-color: #221F1C !important; color: #F5F2EB !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            box-shadow: 4px 4px 8px #0E0D0C, -4px -4px 8px #282420 !important;
        }
        .ct-theme-toggle svg {
            position: absolute; width: 16px; height: 16px;
            transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease;
        }
        .ct-theme-toggle .ct-icon-moon { opacity: 1; transform: rotate(0deg) scale(1); }
        .ct-theme-toggle .ct-icon-sun { opacity: 0; transform: rotate(-90deg) scale(0.45); color: #FBBF24; }
        .ct-theme-toggle:hover .ct-icon-moon { transform: rotate(-16deg) scale(1.12); }
        html.dark .ct-theme-toggle .ct-icon-moon { opacity: 0; transform: rotate(90deg) scale(0.45); }
        html.dark .ct-theme-toggle .ct-icon-sun { opacity: 1; transform: rotate(0deg) scale(1); }
        html.dark .ct-theme-toggle:hover .ct-icon-sun { transform: rotate(28deg) scale(1.12); }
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

    let savedLang = localStorage.getItem(STORAGE_KEY) || 'id';
    if (!NATIONAL_LANGS[savedLang]) {
        savedLang = 'id';
        localStorage.setItem(STORAGE_KEY, 'id');
    }
    if (savedLang !== 'id') {
        setGoogTransCookie(savedLang);
    } else {
        clearGoogTransCookies();
    }

    const measureCanvas = document.createElement('canvas');
    function autoSizeSelect(sel) {
        const text = sel.options[sel.selectedIndex]?.textContent || NATIONAL_LANGS.id;
        const ctx = measureCanvas.getContext('2d');
        if (!ctx) return;
        const cs = window.getComputedStyle(sel);
        ctx.font = `${cs.fontWeight || '600'} ${cs.fontSize || '12px'} ${cs.fontFamily || 'sans-serif'}`;
        // pl-7 (28px) + text width + native chevron & right padding (36px)
        const width = Math.ceil(ctx.measureText(text).width) + 64;
        sel.style.width = `${Math.min(280, Math.max(115, width))}px`;
    }

    function populateSelects(supportedSet) {
        const entries = Object.entries(NATIONAL_LANGS)
            .filter(([code]) => code !== 'id' && (!supportedSet || supportedSet.has(code)))
            .map(([code, label]) => ({ code, label }))
            .sort((a, b) => a.label.localeCompare(b.label, 'id'));

        const active = localStorage.getItem(STORAGE_KEY) || 'id';
        document.querySelectorAll('select.ct-lang-select').forEach((sel) => {
            const frag = document.createDocumentFragment();
            const idOpt = document.createElement('option');
            idOpt.value = 'id';
            idOpt.textContent = NATIONAL_LANGS.id;
            frag.appendChild(idOpt);
            entries.forEach((item) => {
                const opt = document.createElement('option');
                opt.value = item.code;
                opt.textContent = item.label;
                frag.appendChild(opt);
            });
            sel.innerHTML = '';
            sel.appendChild(frag);
            sel.value = NATIONAL_LANGS[active] ? active : 'id';
            autoSizeSelect(sel);
        });
    }

    function syncAllSelects(lang) {
        document.querySelectorAll('select.ct-lang-select').forEach((sel) => {
            sel.value = lang;
            autoSizeSelect(sel);
        });
    }

    window.setAppLanguage = function (lang) {
        if (!lang || !NATIONAL_LANGS[lang]) return;
        const prevLang = localStorage.getItem(STORAGE_KEY) || 'id';
        localStorage.setItem(STORAGE_KEY, lang);
        syncAllSelects(lang);

        if (lang === 'id') {
            clearGoogTransCookies();
            window.location.reload();
            return;
        }

        setGoogTransCookie(lang);
        // Reload cleanly when switching between two non-Indonesian languages to avoid Google Translate DOM glitches
        if (prevLang !== 'id' && prevLang !== lang) {
            window.location.reload();
            return;
        }

        const applyCombo = (c) => {
            if (!Array.from(c.options).some((o) => o.value === lang)) {
                if (typeof window.toast === 'function') {
                    window.toast(`Bahasa "${NATIONAL_LANGS[lang]}" tidak tersedia di layanan terjemahan.`, 'warning');
                }
                return;
            }
            c.value = lang;
            c.dispatchEvent(new Event('change', { bubbles: true }));
        };

        const combo = document.querySelector('select.goog-te-combo');
        if (combo) {
            applyCombo(combo);
            return;
        }

        let elapsed = 0;
        const timer = setInterval(() => {
            elapsed += 150;
            const c = document.querySelector('select.goog-te-combo');
            if (c) {
                clearInterval(timer);
                applyCombo(c);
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
                const supported = new Set(Array.from(combo.options).map((o) => o.value).filter(Boolean));
                populateSelects(supported);
            } else if (tries >= 20) {
                clearInterval(syncExtra);
            }
        }, 200);
    };

    document.addEventListener('DOMContentLoaded', () => {
        populateSelects(null);
        document.fonts?.ready?.then(() => {
            document.querySelectorAll('select.ct-lang-select').forEach(autoSizeSelect);
        });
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
