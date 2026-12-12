/* RGYCSM – site behaviour. Vanilla JS, no dependencies. */
(function () {
    'use strict';

    var CFG = window.SITE_CONFIG || {};
    var root = document.documentElement;

    /* ---------- helpers ---------- */
    function $(s, c) { return (c || document).querySelector(s); }
    function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
    function esc(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }
    function icon(name, cls) {
        return '<svg class="icon ' + (cls || '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
    }
    function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function fmtPhone(n) { return '+91 ' + n.slice(0, 5) + ' ' + n.slice(5); }
    function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }

    var contact = CFG.contact || {};
    var phones = contact.phones || [];
    var waBase = 'https://wa.me/' + (contact.whatsapp || '919933342026');

    /* ======================================================================
       THEME + ACCENT
       ====================================================================== */
    var themeBtn = $('#theme-btn');
    var paletteBtn = $('#palette-btn');
    var palettePanel = $('#palette-panel');
    var meta = $('meta[name="theme-color"]');
    var THEME_COLORS = { light: '#f7f4ec', dark: '#0d1210' };

    function setTheme(t, persist) {
        root.setAttribute('data-theme', t);
        themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        if (meta) meta.setAttribute('content', THEME_COLORS[t]);
        if (persist) store('rgycsm-theme', t);
    }
    function setAccent(a, persist) {
        root.setAttribute('data-accent', a);
        $$('.swatch').forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-accent') === a ? 'true' : 'false');
        });
        if (persist) store('rgycsm-accent', a);
    }
    setTheme(root.getAttribute('data-theme') || 'light', false);
    setAccent(root.getAttribute('data-accent') || 'emerald', false);

    themeBtn.addEventListener('click', function () {
        setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });

    function closePalette() {
        palettePanel.hidden = true;
        paletteBtn.setAttribute('aria-expanded', 'false');
    }
    paletteBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = palettePanel.hidden;
        palettePanel.hidden = !open;
        paletteBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    palettePanel.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.swatch') : null;
        if (b) setAccent(b.getAttribute('data-accent'), true);
    });
    document.addEventListener('click', function (e) {
        if (!palettePanel.hidden && !palettePanel.contains(e.target) && e.target !== paletteBtn) closePalette();
    });

    /* ======================================================================
       MOBILE NAV, HEADER STATE, SCROLL SPY
       ====================================================================== */
    var nav = $('#primary-nav');
    var navToggle = $('#nav-toggle');
    var header = $('#site-header');

    function setNav(open) {
        nav.classList.toggle('is-open', open);
        root.classList.toggle('nav-open', open);
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    navToggle.addEventListener('click', function () {
        closePalette();
        setNav(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.key === 'Esc') {
            if (nav.classList.contains('is-open')) { setNav(false); navToggle.focus(); } if (!palettePanel.hidden) { closePalette(); paletteBtn.focus(); }
        }
    });
    window.addEventListener('resize', function () {
        if (window.innerWidth >= 1180 && nav.classList.contains('is-open')) setNav(false);
    });

    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            header.classList.toggle('is-scrolled', window.scrollY > 8);
            ticking = false;
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var navLinks = $$('.nav__link');
    var linkMap = {};
    navLinks.forEach(function (l) { linkMap[l.getAttribute('href').slice(1)] = l; });
    if ('IntersectionObserver' in window) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                var l = linkMap[en.target.id];
                if (en.isIntersecting && l) {
                    navLinks.forEach(function (x) { x.removeAttribute('aria-current'); });
                    l.setAttribute('aria-current', 'true');
                }
            });
        }, { rootMargin: '-40% 0px -55% 0px' });
        Object.keys(linkMap).forEach(function (id) {
            var s = document.getElementById(id);
            if (s) spy.observe(s);
        });
    }

    /* ======================================================================
       SCROLL REVEAL
       ====================================================================== */
    var revealObserver = null;
    if ('IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('is-in');
                    revealObserver.unobserve(en.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    function watchReveals() {
        $$('.reveal:not(.is-in)').forEach(function (el) {
            if (revealObserver) revealObserver.observe(el); else el.classList.add('is-in');
        });
    }

    /* ======================================================================
       CONTACT-DRIVEN BITS (links, floating buttons, footer)
       ====================================================================== */
    var waNumber = contact.whatsapp || '919933342026';
    var waDisplay = '+91 ' + waNumber.replace(/^91/, '').replace(/(\d{5})(\d+)/, '$1 $2');

    function setupContacts() {
        var heroPhone = $('[data-phone="0"]');
        if (heroPhone && phones[0]) {
            heroPhone.href = 'tel:+91' + phones[0];
            heroPhone.textContent = fmtPhone(phones[0]);
        }
        var fw = $('#float-wa'), fc = $('#float-call');
        if (fw) fw.href = waBase;
        if (fc && phones[0]) fc.href = 'tel:+91' + phones[0];

        var rows = [];
        phones.forEach(function (p, i) {
            rows.push({ ic: 'phone', fill: false, label: i === 0 ? 'Phone' : 'Phone (alternate)', text: fmtPhone(p), href: 'tel:+91' + p });
        });
        rows.push({ ic: 'whatsapp', fill: true, label: 'WhatsApp', text: waDisplay, href: waBase, ext: true });
        if (contact.email) rows.push({ ic: 'mail', fill: false, label: 'Email', text: contact.email, href: 'mailto:' + contact.email });

        var list = $('#contact-list');
        if (list) {
            list.innerHTML = rows.map(function (r) {
                return '<a class="citem" href="' + esc(r.href) + '"' + (r.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' +
                    '<span class="citem__icon">' + icon(r.ic, r.fill ? 'icon--fill' : '') + '</span>' +
                    '<span class="citem__text"><span class="citem__label">' + esc(r.label) + '</span><span class="citem__value">' + esc(r.text) + '</span></span>' +
                    icon('arrow-up-right', 'citem__go') + '</a>';
            }).join('');
        }

        var fl = $('#footer-contact');
        if (fl) {
            fl.innerHTML = rows.filter(function (r) { return r.label !== 'Phone (alternate)' || true; }).map(function (r) {
                return '<li><a href="' + esc(r.href) + '"' + (r.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(r.label === 'Phone (alternate)' ? 'Phone' : r.label) + ': ' + esc(r.text) + '</a></li>';
            }).join('');
        }
    }

    function setupSocial() {
        var ul = $('#social-list');
        if (!ul) return;
        var s = CFG.social || {};
        var defs = [
            { key: 'instagram', name: 'Instagram', fill: false },
            { key: 'facebook', name: 'Facebook', fill: false },
            { key: 'x', name: 'X', fill: true },
            { key: 'linkedin', name: 'LinkedIn', fill: false }
        ];
        var html = defs.map(function (d) {
            var u = safeUrl(s[d.key]);
            if (!u) return '';
            return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" aria-label="RGYCSM on ' + d.name + '" title="' + d.name + '">' + icon(d.key, d.fill ? 'icon--fill' : '') + '</a></li>';
        }).join('');
        if (html) { ul.innerHTML = html; ul.hidden = false; }
    }

    function setupHeroPhoto() {
        var h = CFG.hero || {};
        var arch = $('#hero-arch'), art = $('#hero-art');
        if (!h.image || !arch || !art) return;
        arch.classList.add('has-photo');
        art.removeAttribute('aria-hidden');
        art.innerHTML = '<img src="' + esc(h.image) + '" alt="' + esc(h.imageAlt || '') + '" width="880" height="1100" fetchpriority="high" decoding="async">';
    }

    /* ======================================================================
       PROGRAMS (tabs)
       ====================================================================== */
    var ASK = 'Ask at the centre';
    function renderPrograms() {
        var el = $('#programs-root');
        var list = CFG.programs || [];
        if (!el || !list.length) return;

        var html = '<div class="programs__tabs" role="tablist" aria-label="Programme categories">';
        list.forEach(function (p, i) {
            html += '<button type="button" role="tab" class="ptab" id="tab-' + esc(p.id) + '" aria-selected="' + (i === 0) + '" aria-controls="programs-panel" tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '">' +
                '<span class="ptab__no">0' + (i + 1) + '</span><span class="ptab__ico">' + icon(p.icon || 'monitor') + '</span><span class="ptab__t">' + esc(p.title) + '</span></button>';
        });
        html += '</div><div class="programs__panel" id="programs-panel" role="tabpanel" tabindex="0"></div>';
        el.innerHTML = html;

        var tabs = $$('.ptab', el);
        var panel = $('#programs-panel', el);

        function show(i, focus) {
            var p = list[i];
            tabs.forEach(function (t, k) {
                t.setAttribute('aria-selected', k === i ? 'true' : 'false');
                t.tabIndex = k === i ? 0 : -1;
            });
            panel.setAttribute('aria-labelledby', 'tab-' + p.id);
            var out = '<div class="panel__head"><span class="panel__ico">' + icon(p.icon || 'monitor') + '</span><div><h3>' + esc(p.title) + '</h3><p>' + esc(p.summary || '') + '</p></div></div>';
            if (p.courses && p.courses.length) {
                out += '<ul class="courses-list">' + p.courses.map(function (c) {
                    return '<li class="course"><h4>' + esc(c.name) + '</h4><dl>' +
                        '<div><dt>Duration</dt><dd>' + esc(c.duration || ASK) + '</dd></div>' +
                        '<div><dt>Fee</dt><dd>' + esc(c.fee || ASK) + '</dd></div>' +
                        '<div><dt>Eligibility</dt><dd>' + esc(c.eligibility || ASK) + '</dd></div></dl>' +
                        (c.note ? '<p class="course__note">' + esc(c.note) + '</p>' : '') + '</li>';
                }).join('') + '</ul>';
            } else {
                out += '<div class="notice">' + icon('compass') + '<p>' + esc(CFG.programsEmptyNote || '') + '</p></div>';
            }
            out += '<div class="panel__actions"><a class="btn btn--primary btn--sm" href="#admission" data-enquire-course="' + esc(p.title) + '">Enquire about this category</a>' +
                (phones[0] ? '<a class="btn btn--ghost btn--sm" href="tel:+91' + esc(phones[0]) + '">' + icon('phone') + ' Call ' + esc(fmtPhone(phones[0])) + '</a>' : '') + '</div>';
            panel.innerHTML = out;
            if (focus) tabs[i].focus();
        }

        el.addEventListener('click', function (e) {
            var t = e.target.closest ? e.target.closest('.ptab') : null;
            if (t) show(parseInt(t.getAttribute('data-i'), 10), false);
        });
        el.addEventListener('keydown', function (e) {
            var t = e.target.closest ? e.target.closest('.ptab') : null;
            if (!t) return;
            var i = parseInt(t.getAttribute('data-i'), 10), n = tabs.length, j = -1;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
            else if (e.key === 'Home') j = 0;
            else if (e.key === 'End') j = n - 1;
            if (j > -1) { e.preventDefault(); show(j, true); }
        });
        show(0, false);
    }

    /* ======================================================================
       TEACHERS
       ====================================================================== */
    function renderTeachers() {
        var el = $('#teachers-root');
        var list = CFG.teachers || [];
        if (!el) return;
        el.innerHTML = list.map(function (t, i) {
            var right = t.photoSide === 'right';
            var photo;
            if (t.photo) {
                photo = '<img src="' + esc(t.photo) + '" alt="' + esc(t.photoAlt || t.name) + '" width="800" height="1000" loading="lazy" decoding="async">';
            } else {
                photo = '<div class="teacher__ph" role="img" aria-label="Photograph of ' + esc(t.name) + ' to be added">' +
                    (t.initials ? '<span class="teacher__init">' + esc(t.initials) + '</span>' : icon('camera')) +
                    '<span class="teacher__phcap">Photograph to be added</span></div>';
            }
            var bio = (t.bio || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
            var facts = (t.facts && t.facts.length) ? '<dl class="tfacts">' + t.facts.map(function (f) {
                return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>';
            }).join('') + '</dl>' : '';
            return '<article class="teacher' + (right ? ' teacher--right' : '') + ' reveal">' +
                '<figure class="teacher__photo">' + photo + '</figure>' +
                '<div class="teacher__body"><p class="teacher__no">Teacher 0' + (i + 1) + '</p>' +
                '<h3>' + esc(t.name) + '</h3>' +
                '<p class="teacher__role">' + esc(t.designation || t.role || '') + (t.placeholder ? ' <span class="tag">Profile coming soon</span>' : '') + '</p>' +
                bio + facts + '</div></article>';
        }).join('');
    }

    /* ======================================================================
       GALLERY + LIGHTBOX
       ====================================================================== */
    var lb = $('#lightbox'), lbImg = $('#lightbox-img'), lbCap = $('#lightbox-cap');
    var lbList = [], lbPos = 0, lbReturn = null, galleryItems = [];

    function renderGallery() {
        var rootEl = $('#gallery-root');
        var g = CFG.gallery || {};
        galleryItems = g.items || [];
        var cats = g.categories || [];
        if (!rootEl) return;
        var hasPhotos = galleryItems.some(function (it) { return it.src; });
        var intro = $('#gallery-intro');
        if (intro && g.intro && !hasPhotos) intro.textContent = g.intro;

        var used = {};
        galleryItems.forEach(function (it) { used[it.category] = true; });
        var h = '<div class="filters" role="group" aria-label="Filter gallery by category"><button type="button" class="chip" data-f="all" aria-pressed="true">All</button>';
        cats.forEach(function (c) {
            if (used[c.id]) h += '<button type="button" class="chip" data-f="' + esc(c.id) + '" aria-pressed="false">' + esc(c.label) + '</button>';
        });
        h += '</div><ul class="grid" id="gallery-grid">';
        galleryItems.forEach(function (it, i) {
            var title = it.title || 'Photograph';
            h += '<li class="tile" data-cat="' + esc(it.category) + '">';
            if (it.src) {
                h += '<button type="button" class="tile__btn" data-idx="' + i + '" aria-label="View photo: ' + esc(title) + '">' +
                    '<img src="' + esc(it.src) + '" alt="' + esc(it.alt || title) + '" width="' + (it.width || 800) + '" height="' + (it.height || 600) + '" loading="lazy" decoding="async">' +
                    '<span class="tile__cap">' + esc(title) + '</span></button>';
            } else {
                h += '<div class="tile__ph">' + icon('camera') + '<span class="tile__t">' + esc(title) + '</span><span class="tile__s">Photo coming soon</span></div>';
            }
            h += '</li>';
        });
        h += '</ul>';
        rootEl.innerHTML = h;

        var tiles = $$('.tile', rootEl);
        function layout() {
            var vis = tiles.filter(function (t) { return !t.hidden; });
            tiles.forEach(function (t) { t.classList.remove('is-feature'); });
            if (vis.length > 3) vis[0].classList.add('is-feature');
        }
        layout();

        rootEl.addEventListener('click', function (e) {
            var chip = e.target.closest ? e.target.closest('.chip') : null;
            if (chip) {
                var f = chip.getAttribute('data-f');
                $$('.chip', rootEl).forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
                tiles.forEach(function (t) { t.hidden = !(f === 'all' || t.getAttribute('data-cat') === f); });
                layout();
                return;
            }
            var btn = e.target.closest ? e.target.closest('.tile__btn') : null;
            if (btn) {
                lbList = $$('.tile', rootEl).filter(function (t) { return !t.hidden && t.querySelector('.tile__btn'); })
                    .map(function (t) { return parseInt(t.querySelector('.tile__btn').getAttribute('data-idx'), 10); });
                lbPos = lbList.indexOf(parseInt(btn.getAttribute('data-idx'), 10));
                lbReturn = btn;
                openLightbox();
            }
        });
    }

    function paintLightbox() {
        var it = galleryItems[lbList[lbPos]];
        if (!it) return;
        lbImg.src = it.full || it.src;
        lbImg.alt = it.alt || it.title || '';
        lbCap.textContent = (it.title || '') + (lbList.length > 1 ? '  ·  ' + (lbPos + 1) + ' / ' + lbList.length : '');
        var multi = lbList.length > 1;
        $('.lightbox__prev', lb).hidden = !multi;
        $('.lightbox__next', lb).hidden = !multi;
    }
    function openLightbox() {
        paintLightbox();
        lb.hidden = false;
        root.classList.add('lb-open');
        $('.lightbox__close', lb).focus();
    }
    function closeLightbox() {
        lb.hidden = true;
        lbImg.removeAttribute('src');
        root.classList.remove('lb-open');
        if (lbReturn) lbReturn.focus();
    }
    function stepLightbox(d) {
        if (lbList.length < 2) return;
        lbPos = (lbPos + d + lbList.length) % lbList.length;
        paintLightbox();
    }
    if (lb) {
        $('.lightbox__close', lb).addEventListener('click', closeLightbox);
        $('.lightbox__prev', lb).addEventListener('click', function () { stepLightbox(-1); });
        $('.lightbox__next', lb).addEventListener('click', function () { stepLightbox(1); });
        lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
        document.addEventListener('keydown', function (e) {
            if (lb.hidden) return;
            if (e.key === 'Escape' || e.key === 'Esc') closeLightbox();
            else if (e.key === 'ArrowLeft') stepLightbox(-1);
            else if (e.key === 'ArrowRight') stepLightbox(1);
            else if (e.key === 'Tab') {
                var f = $$('.lightbox__btn', lb).filter(function (b) { return !b.hidden; });
                var first = f[0], last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });
        var tx = 0;
        lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
        lb.addEventListener('touchend', function (e) {
            var dx = e.changedTouches[0].clientX - tx;
            if (Math.abs(dx) > 50) stepLightbox(dx > 0 ? -1 : 1);
        }, { passive: true });
    }

    /* ======================================================================
       ENQUIRY FORM
       ====================================================================== */
    var form = $('#enquiry-form');
    var courseSel = $('#f-course');

    function fillCourseOptions() {
        if (!courseSel) return;
        var html = '<option value="">Select a course…</option>';
        (CFG.programs || []).forEach(function (p) {
            if (p.courses && p.courses.length) {
                html += '<optgroup label="' + esc(p.title) + '">' + p.courses.map(function (c) {
                    return '<option value="' + esc(c.name + ' (' + p.title + ')') + '" data-cat="' + esc(p.title) + '">' + esc(c.name) + '</option>';
                }).join('') + '</optgroup>';
            } else {
                html += '<option value="' + esc(p.title) + '" data-cat="' + esc(p.title) + '">' + esc(p.title) + '</option>';
            }
        });
        html += '<option value="Not sure yet – need guidance">Not sure yet – need guidance</option>';
        courseSel.innerHTML = html;
    }

    document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('[data-enquire-centre],[data-enquire-course]') : null;
        if (!a || !form) return;
        var c = a.getAttribute('data-enquire-centre');
        var k = a.getAttribute('data-enquire-course');
        if (c) {
            var r = $('input[name="centre"][value="' + c + '"]');
            if (r) { r.checked = true; clearError('centre'); }
        }
        if (k && courseSel) {
            courseSel.value = k;
            if (courseSel.value !== k) {
                var opt = $$('option', courseSel).filter(function (o) { return o.getAttribute('data-cat') === k; })[0];
                if (opt) courseSel.value = opt.value;
            }
            clearError('course');
        }
    });

    function setError(key, msg) {
        var p = $('#err-' + key);
        if (p) p.textContent = msg;
        var field = key === 'name' ? $('#f-name') : key === 'phone' ? $('#f-phone') : key === 'course' ? $('#f-course') : null;
        if (field) field.setAttribute('aria-invalid', 'true');
    }
    function clearError(key) {
        var p = $('#err-' + key);
        if (p) p.textContent = '';
        var field = key === 'name' ? $('#f-name') : key === 'phone' ? $('#f-phone') : key === 'course' ? $('#f-course') : null;
        if (field) field.removeAttribute('aria-invalid');
    }
    function normalisePhone(raw) {
        var d = String(raw).replace(/[\s\-().]/g, '');
        if (/^\+?91\d{10}$/.test(d)) d = d.replace(/^\+?91/, '');
        else if (/^0\d{10}$/.test(d)) d = d.slice(1);
        return /^[6-9]\d{9}$/.test(d) ? d : '';
    }

    if (form) {
        fillCourseOptions();
        ['name', 'phone', 'course'].forEach(function (k) {
            var f = $('#f-' + k);
            if (f) f.addEventListener('input', function () { clearError(k); });
            if (f && k === 'course') f.addEventListener('change', function () { clearError(k); });
        });
        $$('input[name="centre"]').forEach(function (r) {
            r.addEventListener('change', function () { clearError('centre'); });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var status = $('#form-status');
            status.innerHTML = '';
            var name = $('#f-name').value.trim().replace(/\s+/g, ' ');
            var phone = normalisePhone($('#f-phone').value);
            var course = courseSel.value;
            var centreEl = $('input[name="centre"]:checked');
            var message = $('#f-message').value.trim();
            var bad = null;

            ['name', 'phone', 'course', 'centre'].forEach(clearError);
            if (name.length < 2) { setError('name', 'Please enter the student’s name.'); bad = bad || $('#f-name'); }
            if (!phone) { setError('phone', 'Enter a valid 10-digit Indian mobile number.'); bad = bad || $('#f-phone'); }
            if (!course) { setError('course', 'Please choose a course of interest.'); bad = bad || courseSel; }
            if (!centreEl) { setError('centre', 'Please choose a preferred centre.'); bad = bad || $('#c-karkaria'); }
            if (bad) { bad.focus(); return; }

            var text = '*New Admission Enquiry – RGYCSM*\n\n' +
                '*Student name:* ' + name + '\n' +
                '*Phone:* +91 ' + phone + '\n' +
                '*Course of interest:* ' + course + '\n' +
                '*Preferred centre:* ' + centreEl.value + '\n' +
                '*Message:* ' + (message || '—') + '\n\n' +
                'Sent from the RGYCSM website enquiry form.';
            var url = waBase + '?text=' + encodeURIComponent(text);
            var w = window.open(url, '_blank');
            if (w) { try { w.opener = null; } catch (x) { } }
            else { window.location.href = url; return; }
            status.innerHTML = 'WhatsApp should now be open with your message ready. <strong>Please press Send there</strong> – your enquiry is not delivered until you do. If nothing opened, <a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">tap here to open WhatsApp</a>.';
        });
    }

    /* ======================================================================
       INIT
       ====================================================================== */
    var yr = $('#year');
    if (yr) yr.textContent = new Date().getFullYear();
    setupContacts();
    setupSocial();
    setupHeroPhoto();
    renderPrograms();
    renderTeachers();
    renderGallery();
    watchReveals();
})();
