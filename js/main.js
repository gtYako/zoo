document.addEventListener('DOMContentLoaded', () => {
    
    try {
        let favsStr = localStorage.getItem('zveropolis_favs');
        if (favsStr) {
            let favs = JSON.parse(favsStr);
            if (Array.isArray(favs)) {
                favs.forEach(f => {
                    if (f && f.title) {
                        f.title = f.title.replace(/\s?Buddy Dinner Platinum Line/g, '')
                                         .replace(/\s?Buddy Dinner Gold Line/g, '')
                                         .replace(/\s?Buddy Dinner Orange\.\.\./g, '')
                                         .replace(/\s?Buddy Dinner Orange/g, '')
                                         .replace(/\s?Buddy Dinner/g, '');
                    }
                });
                localStorage.setItem('zveropolis_favs', JSON.stringify(favs));
            }
        }
        
        let cartStr = localStorage.getItem('zveropolis_cart');
        if (cartStr) {
            let cart = JSON.parse(cartStr);
            if (Array.isArray(cart)) {
                cart.forEach(c => {
                    if (c && c.title) {
                        c.title = c.title.replace(/\s?Buddy Dinner Platinum Line/g, '')
                                         .replace(/\s?Buddy Dinner Gold Line/g, '')
                                         .replace(/\s?Buddy Dinner Orange\.\.\./g, '')
                                         .replace(/\s?Buddy Dinner Orange/g, '')
                                         .replace(/\s?Buddy Dinner/g, '');
                    }
                });
                localStorage.setItem('zveropolis_cart', JSON.stringify(cart));
            }
        }
    } catch(e) {}

    
    document.querySelectorAll('.advantage-card').forEach(card => {
        card.addEventListener('mouseenter', () => card.classList.add('hovered'));
        card.addEventListener('mouseleave', () => card.classList.remove('hovered'));
    });
    
    const cartBadge = document.querySelector('.cart-badge');
    
    const updateCartCount = () => {
        let cart = [];
        try {
            cart = JSON.parse(localStorage.getItem('zveropolis_cart')) || [];   
        } catch (e) {
            cart = [];
        }
        if (cartBadge) {
            let totalQty = 0;
            cart.forEach(item => totalQty += parseInt(item.qty || 1));
            cartBadge.innerText = totalQty;
            cartBadge.style.transition = 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            if (cart.length > 0) {
                cartBadge.style.transform = 'scale(1.5)';
                setTimeout(() => cartBadge.style.transform = 'scale(1)', 300);  
            }
        }
    }
    updateCartCount();

    
    try {
        let favs = JSON.parse(localStorage.getItem('zveropolis_favs')) || [];
        let cart = JSON.parse(localStorage.getItem('zveropolis_cart')) || [];
        
        document.querySelectorAll('.product-card, .catalog-item, .fancy-card').forEach(card => {
            const titleMatch = card.querySelector('h3');
            if(!titleMatch) return;
            const title = titleMatch.innerText.trim();
            
            
            if (favs.find(f => f.title === title)) {
                const svgBtn = card.querySelector('svg[onclick*="toggleFav"], .fav-btn svg');
                let favBtn = svgBtn ? (svgBtn.closest('.fav-btn') || svgBtn) : null;
                if (favBtn) {
                    favBtn.setAttribute('data-fav', 'true');
                    const path = favBtn.querySelector('path');
                    if (path) {
                        path.setAttribute('fill', '#D94625');
                        path.setAttribute('stroke', '#D94625');
                    }
                }
            }
            
            
            const inCart = cart.find(c => c.title === title);
            if (inCart) {
                const cartBtn = card.querySelector('[onclick*="addToCart"], .fancy-btn-cart');
                if(cartBtn) {
                    cartBtn.innerHTML = '<span class="btn-minus" onclick="event.stopPropagation(); changeItemQty(this, -1)" style="flex: 1; text-align: center; color: #fff;">-</span><span class="btn-qty" style="flex: 1; text-align: center; color: #fff;">' + (inCart.qty || 1) + '</span><span class="btn-plus" onclick="event.stopPropagation(); changeItemQty(this, 1)" style="flex: 1; text-align: center; color: #fff;">+</span>';
                    cartBtn.classList.add('qty-selector');
                    cartBtn.style.width = '90px';
                    cartBtn.style.borderRadius = '20px';
                    cartBtn.style.display = 'flex';
                    cartBtn.style.justifyContent = 'space-between';
                    cartBtn.style.padding = '0 10px';
                    cartBtn.removeAttribute('onclick');
                }
            }
        });
    } catch(e) {}

    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('fade-in');
                    entry.target.style.opacity = '1';
                }, i * 100);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.product-card, .advantage-card, .reasons, .h2-title').forEach((el) => {
        el.style.opacity = '0'; 
        observer.observe(el);
    });

    
    window.addToCart = function(btn) {
    if(!btn || !btn.closest) return;
    const card = btn.closest('.product-card');
    const titleMatch = card.querySelector('h3');
    if(!titleMatch) return;
    const title = titleMatch.innerText.trim();
    const priceMatch = card.innerText.match(/(\d+)\s*₽/);
    const price = priceMatch ? parseInt(priceMatch[1]) : 0;
    const img = card.querySelector('img') ? card.querySelector('img').src : '';

    btn.dataset.origW = btn.offsetWidth + 'px';
    btn.dataset.origH = btn.offsetHeight + 'px';
    btn.innerHTML = '<span class="btn-minus" onclick="event.stopPropagation(); changeItemQty(this, -1)" style="flex: 1; text-align: center; color: #fff;">-</span><span class="btn-qty" style="flex: 1; text-align: center; color: #fff;">1</span><span class="btn-plus" onclick="event.stopPropagation(); changeItemQty(this, 1)" style="flex: 1; text-align: center; color: #fff;">+</span>';
    btn.classList.add('qty-selector');
    btn.style.width = '90px';
    btn.style.borderRadius = '20px';
    btn.style.display = 'flex';
    btn.style.justifyContent = 'space-between';
    btn.style.padding = '0 10px';
    btn.removeAttribute('onclick');

    let cart = JSON.parse(localStorage.getItem('zveropolis_cart')) || [];   
    let existing = cart.find(i => i.title === title);
    if (!existing) {
        cart.push({ title: title, price: price, img: img, qty: 1 });
    } else {
        existing.qty += 1;
        btn.querySelector('.btn-qty').innerText = existing.qty;
    }
    localStorage.setItem('zveropolis_cart', JSON.stringify(cart));
    
    
    const badge = document.querySelector('.cart-badge');
    if (badge) {
        let totalQty = 0;
        cart.forEach(item => totalQty += parseInt(item.qty || 1));
        badge.innerText = totalQty;
        badge.style.transform = 'scale(1.5)';
        setTimeout(() => badge.style.transform = 'scale(1)', 300);
    }
};

window.changeItemQty = function(elem, delta) {
    const btn = elem.closest('.qty-selector');
    const card = btn.closest('.product-card');
    const title = card.querySelector('h3').innerText.trim();
    
    let cart = JSON.parse(localStorage.getItem('zveropolis_cart')) || [];
    let existing = cart.find(i => i.title === title);
    
    if (existing) {
        existing.qty = (existing.qty || 1) + delta;
        if (existing.qty <= 0) {
            cart = cart.filter(i => i.title !== title);
            btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>';
            btn.style.width = btn.dataset.origW || '40px';
            btn.style.height = btn.dataset.origH || btn.dataset.origW || '40px';
            btn.style.borderRadius = '50%';
            btn.style.padding = '0';
            btn.style.justifyContent = 'center';
            btn.classList.remove('qty-selector');
            btn.setAttribute('onclick', 'addToCart(this)');
        } else {
            btn.querySelector('.btn-qty').innerText = existing.qty;
        }
        localStorage.setItem('zveropolis_cart', JSON.stringify(cart));
    }
    
    const badge = document.querySelector('.cart-badge');
    if (badge) {
        let totalQty = 0;
        cart.forEach(item => totalQty += parseInt(item.qty || 1));
        badge.innerText = totalQty;
    }
};

    const pills = document.querySelectorAll('.category-pill');
    pills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            e.preventDefault();
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
        });
    });

    
    window.addEventListener('scroll', () => {
        const header = document.getElementById('site-header');
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }
    });

    
    initSearch();
});

window.toggleSearch = function() {
    const bar = document.getElementById('search-bar-wrap');
    const isOpen = bar.classList.contains('open');
    if (isOpen) {
        bar.classList.remove('open');
        const input = bar.querySelector('.search-input');
        if (input) input.value = '';
        const resultsEl = document.getElementById('search-results');
        if (resultsEl) { resultsEl.classList.remove('open'); resultsEl.innerHTML = ''; }
        document.querySelectorAll('.product-card').forEach(c => c.style.display = '');
    } else {
        bar.classList.add('open');
        setTimeout(() => { const input = bar.querySelector('.search-input'); if (input) input.focus(); }, 50);
    }
};

const SEARCH_INDEX = [
    
    { title: 'Корм для кошек с говядиной, 1 кг (Холистик)', price: '399 ₽', cat: 'Корм для кошек', icon: '🐱', page: 'cat-food.html', rootPage: 'pages/cat-food.html' },
    { title: 'Корм для взрослых кошек с индейкой, 1 кг (Супер-премиум)', price: '399 ₽', cat: 'Корм для кошек', icon: '🐱', page: 'cat-food.html', rootPage: 'pages/cat-food.html' },
    { title: 'Холистик корм для молодых кошек с курицей, 1.5 кг', price: '699 ₽', cat: 'Корм для кошек', icon: '🐱', page: 'cat-food.html', rootPage: 'pages/cat-food.html' },
    { title: 'Супер-премиум корм для пожилых кошек с лососем, 2 кг', price: '850 ₽', cat: 'Корм для кошек', icon: '🐱', page: 'cat-food.html', rootPage: 'pages/cat-food.html' },
    { title: 'Корм для стерилизованных кошек с индейкой, 1 кг (Супер-премиум)', price: '450 ₽', cat: 'Корм для кошек', icon: '🐱', page: 'cat-food.html', rootPage: 'pages/cat-food.html' },
    
    { title: 'Сухой корм для щенков крупных пород с индейкой, 4 кг (Холистик)', price: '2 548 ₽', cat: 'Корм для собак', icon: '🐶', page: 'dog-food.html', rootPage: 'pages/dog-food.html' },
    { title: 'Сухой корм для взрослых собак мелких пород с говядиной, 0.9 кг', price: '599 ₽', cat: 'Корм для собак', icon: '🐶', page: 'dog-food.html', rootPage: 'pages/dog-food.html' },
    { title: 'Сухой корм для взрослых собак мелких пород с лососем, 2 кг', price: '1 840 ₽', cat: 'Корм для собак', icon: '🐶', page: 'dog-food.html', rootPage: 'pages/dog-food.html' },
    { title: 'Влажный корм для щенков с телятиной, пакетик 100 г', price: '85 ₽', cat: 'Корм для собак', icon: '🐶', page: 'dog-food.html', rootPage: 'pages/dog-food.html' },
    { title: 'Корм для активных собак средних пород с ягнёнком, 3 кг (Холистик)', price: '1 299 ₽', cat: 'Корм для собак', icon: '🐶', page: 'dog-food.html', rootPage: 'pages/dog-food.html' },
    
    { title: 'Гранулированный корм для карликовых кроликов с травами, 500 г', price: '349 ₽', cat: 'Корм для кроликов', icon: '🐰', page: 'rabbit-food.html', rootPage: 'pages/rabbit-food.html' },
    { title: 'Сено луговое для декоративных кроликов, 500 г', price: '199 ₽', cat: 'Корм для кроликов', icon: '🐰', page: 'rabbit-food.html', rootPage: 'pages/rabbit-food.html' },
    { title: 'Лакомство для кроликов «Овощной микс» с морковью и свёклой, 100 г', price: '89 ₽', cat: 'Корм для кроликов', icon: '🐰', page: 'rabbit-food.html', rootPage: 'pages/rabbit-food.html' },
    { title: 'Гранулированный корм для крольчат с фруктами и злаками, 400 г', price: '279 ₽', cat: 'Корм для кроликов', icon: '🐰', page: 'rabbit-food.html', rootPage: 'pages/rabbit-food.html' },
    { title: 'Универсальный корм для кроликов с травами и злаками, 1 кг', price: '499 ₽', cat: 'Корм для кроликов', icon: '🐰', page: 'rabbit-food.html', rootPage: 'pages/rabbit-food.html' },
    
    { title: 'Интерактивный мяч для собак', price: '349 ₽', cat: 'Игрушки для собак', icon: '🐶', page: 'new.html', rootPage: 'pages/new.html' },
    { title: 'Когтеточка-столбик джут', price: '499 ₽', cat: 'Когтеточки', icon: '🐱', page: 'new.html', rootPage: 'pages/new.html' },
    { title: 'Домик-норка для кролика', price: '699 ₽', cat: 'Игрушки для кроликов', icon: '🐰', page: 'new.html', rootPage: 'pages/new.html' },
    { title: 'Шлейка для собак мягкая', price: '699 ₽', cat: 'Ошейники и поводки', icon: '🐶', page: 'new.html', rootPage: 'pages/new.html' },
    
    { title: 'Игрушки для собак — мячи, канаты, пищалки', price: '', cat: 'Игрушки для собак', icon: '🐶', page: 'all-categories.html', rootPage: 'pages/all-categories.html' },
    { title: 'Ошейники и поводки для собак — шлейки, рулетки', price: '', cat: 'Ошейники и поводки', icon: '🐶', page: 'all-categories.html', rootPage: 'pages/all-categories.html' },
    
    { title: 'Игрушки для кошек — дразнилки, мышки, мячики', price: '', cat: 'Игрушки для кошек', icon: '🐱', page: 'all-categories.html', rootPage: 'pages/all-categories.html' },
    { title: 'Когтеточки — столбики, угловые, комплексы', price: '', cat: 'Когтеточки', icon: '🐱', page: 'all-categories.html', rootPage: 'pages/all-categories.html' },
    
    { title: 'Игрушки для кроликов — тоннели, грызунки, мячики', price: '', cat: 'Игрушки для кроликов', icon: '🐰', page: 'all-categories.html', rootPage: 'pages/all-categories.html' },
    { title: 'Клетки и аксессуары для кроликов — вольеры, поилки, подстилки', price: '', cat: 'Клетки и аксессуары', icon: '🐰', page: 'all-categories.html', rootPage: 'pages/all-categories.html' },
];

function _srEsc(str) {
    return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function _srHighlight(text, query) {
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return text.slice(0, idx) + '<mark>' + text.slice(idx, idx + query.length) + '</mark>' + text.slice(idx + query.length);
}

function initSearch() {
    const bar = document.getElementById('search-bar-wrap');
    if (!bar) return;
    const input = bar.querySelector('.search-input');
    const submitBtn = bar.querySelector('.search-submit');

    const resultsEl = document.createElement('div');
    resultsEl.id = 'search-results';
    bar.appendChild(resultsEl);

    const isRoot = !window.location.pathname.replace(/\\/g, '/').includes('/pages/');

    function getUrl(p) { return isRoot ? p.rootPage : p.page; }

    function query(q) {
        if (!q.trim()) return [];
        const lq = q.toLowerCase();
        return SEARCH_INDEX.filter(p => p.title.toLowerCase().includes(lq) || p.cat.toLowerCase().includes(lq));
    }

    function render(q) {
        const results = query(q);
        if (!q.trim()) { resultsEl.classList.remove('open'); resultsEl.innerHTML = ''; return; }
        if (results.length === 0) {
            resultsEl.classList.add('open');
            resultsEl.innerHTML = '<div class="sr-empty">Ничего не найдено по запросу «' + _srEsc(q) + '»</div>';
            return;
        }
        resultsEl.classList.add('open');
        resultsEl.innerHTML = results.map(p =>
            `<a class="sr-item" href="${_srEsc(getUrl(p))}">
                <span class="sr-icon">${p.icon}</span>
                <span class="sr-text">
                    <span class="sr-title">${_srHighlight(_srEsc(p.title), _srEsc(q))}</span>
                    <span class="sr-meta">${_srEsc(p.cat)} · <strong>${_srEsc(p.price)}</strong></span>
                </span>
            </a>`
        ).join('');
    }

    function filterCards(q) {
        const cards = document.querySelectorAll('.product-card');
        if (!cards.length) return;
        const lq = q.toLowerCase().trim();
        cards.forEach(card => {
            const h3 = card.querySelector('h3');
            card.style.display = (!lq || (h3 && h3.innerText.toLowerCase().includes(lq))) ? '' : 'none';
        });
    }

    input.addEventListener('input', () => { render(input.value); filterCards(input.value); });

    input.addEventListener('keydown', e => {
        if (e.key === 'Escape') { window.toggleSearch(); }
        if (e.key === 'Enter') {
            const r = query(input.value);
            if (r.length) window.location.href = getUrl(r[0]);
        }
    });

    submitBtn.addEventListener('click', () => {
        const r = query(input.value);
        if (r.length) window.location.href = getUrl(r[0]);
    });

    document.addEventListener('click', e => {
        if (!bar.contains(e.target) && !e.target.closest('[onclick*="toggleSearch"]')) {
            resultsEl.classList.remove('open');
        }
    });

    
    const urlQ = new URLSearchParams(window.location.search).get('q');
    if (urlQ) {
        bar.classList.add('open');
        input.value = urlQ;
        render(urlQ);
        filterCards(urlQ);
    }
}

window.toggleMenu = function() {
    const menu = document.getElementById('burger-menu');
    const overlay = document.getElementById('burger-overlay');
    if (menu.classList.contains('open')) {
        menu.classList.remove('open');
        overlay.classList.remove('show');
        setTimeout(() => overlay.style.display = 'none', 300);
    } else {
        overlay.style.display = 'block';
        setTimeout(() => {
            menu.classList.add('open');
            overlay.classList.add('show');
        }, 10);
    }
};

(function() {
    const wrap = document.createElement('div');
    wrap.id = 'contact-modal-wrap';
    wrap.style.display = 'none';
    wrap.innerHTML = `
        <div class="contact-modal-overlay" id="contact-modal-overlay" onclick="if(event.target===this)closeContactModal()">
            <div class="contact-modal-box">
                <button class="contact-modal-close" onclick="closeContactModal()" aria-label="Закрыть">&times;</button>
                <h2>Связаться с нами</h2>
                <p>Оставьте свой номер — мы перезвоним в ближайшее время</p>
                <div id="contact-modal-body">
                    <form id="contact-modal-form" onsubmit="submitContactForm(event)" novalidate>
                        <input type="tel" class="contact-modal-phone" id="contact-phone-input" placeholder="+7 (___) ___-__-__" required>
                        <button type="submit" class="contact-modal-submit">Жду звонка</button>
                    </form>
                </div>
            </div>
        </div>`;
    document.body.appendChild(wrap);
})();

window.openContactModal = function() {
    if (document.getElementById('burger-menu').classList.contains('open')) {
        window.toggleMenu();
    }
    const wrap = document.getElementById('contact-modal-wrap');
    wrap.style.display = 'block';
    document.body.style.overflow = 'hidden';
    const body = document.getElementById('contact-modal-body');
    body.innerHTML = `<form id="contact-modal-form" onsubmit="submitContactForm(event)" novalidate>
        <input type="tel" class="contact-modal-phone" id="contact-phone-input" placeholder="+7 (___) ___-__-__" required>
        <button type="submit" class="contact-modal-submit">Жду звонка</button>
    </form>`;
    setTimeout(() => {
        const inp = document.getElementById('contact-phone-input');
        if (inp) inp.focus();
    }, 100);
};

window.closeContactModal = function() {
    const wrap = document.getElementById('contact-modal-wrap');
    if (wrap) wrap.style.display = 'none';
    document.body.style.overflow = '';
};

window.submitContactForm = function(e) {
    e.preventDefault();
    const inp = document.getElementById('contact-phone-input');
    const phone = inp ? inp.value.trim() : '';
    if (!phone) { if (inp) inp.focus(); return; }
    document.getElementById('contact-modal-body').innerHTML =
        '<div class="contact-modal-success">✅ Спасибо!<br>Мы свяжемся с вами по номеру<br><strong>' + phone + '</strong></div>';
    setTimeout(() => window.closeContactModal(), 2800);
};

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') window.closeContactModal();
});

window.changeQty = function(btn, delta, price) {
    const container = btn.parentElement;
    const qtySpan = container.querySelector('.qty');
    let qty = parseInt(qtySpan.innerText) + delta;
    if (qty < 1) qty = 1;
    qtySpan.innerText = qty;

    let total = qty * price;
    const totalElems = document.querySelectorAll('.cart-total span:nth-child(2)');
    totalElems.forEach(el => el.innerText = total.toLocaleString('ru-RU') + ' ₽');

    const rowTitle = document.querySelector('.cart-row span:first-child');
    if (rowTitle) rowTitle.innerText = 'Товары (' + qty + ')';

    const badge = document.getElementById('cart-count');
    if(badge) {
        badge.innerText = qty;
        badge.style.transform = 'scale(1.5)';
        setTimeout(() => badge.style.transform = 'scale(1)', 300);
    }
};

window.openTab = function(evt, tabId) {
    const section = evt.currentTarget.closest('.tabs-container, .our-products-section');
    const tabContents = section.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));

    const tabBtns = section.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => btn.classList.remove('active'));

    const target = section.querySelector('#' + tabId);
    if(target) target.classList.add('active');
    evt.currentTarget.classList.add('active');
};

window.scrollSlider = function(trackId, direction) {
    const track = document.getElementById(trackId);
    if(track) {
        const scrollAmount = Math.max(260, track.clientWidth * 0.8); 
        track.scrollBy({ left: scrollAmount * direction, behavior: 'smooth' });
    }
};

window.toggleFav = function(btn) {
    const isFav = btn.getAttribute('data-fav') === 'true';
    const path = btn.querySelector('path');
    const card = btn.closest('.product-card') || btn.closest('.catalog-item') || btn.closest('.fancy-card');
    let titleEl = card.querySelector('h3') || card.querySelector('h4');
    let title = titleEl ? titleEl.innerText.trim() : 'Товар';
    
    
    let priceMatch = card.innerText.match(/(\d+)\s*₽/);
    let price = priceMatch ? parseInt(priceMatch[1]) : 0;
    
    let itemData = {
        title: title,
        price: price,
        img: card.querySelector('img') ? card.querySelector('img').src : ''
    };
    
    let favs = [];
    try {
        favs = JSON.parse(localStorage.getItem('zveropolis_favs')) || [];
    } catch(e) {}
    if (!Array.isArray(favs)) favs = [];
    favs = favs.filter(i => i && i.title && i.title !== 'undefined');
    
    if (!isFav) {
        btn.setAttribute('data-fav', 'true');
        if (path) {
            path.setAttribute('fill', '#D94625');
            path.setAttribute('stroke', '#D94625');
        }
        if(!favs.find(f => f.title === title)) favs.push(itemData);
    } else {
        btn.setAttribute('data-fav', 'false');
        if (path) {
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', '#bbb');
        }
        favs = favs.filter(f => f.title !== title);
    }
    localStorage.setItem('zveropolis_favs', JSON.stringify(favs));
};

document.addEventListener('DOMContentLoaded', () => {
    const grids = document.querySelectorAll('.fancy-card-grid');
    
    grids.forEach(grid => {
        const wrap = grid.closest('.fancy-slider-wrap');
        const thumb = wrap ? wrap.querySelector('.fancy-scrollbar-thumb') : null;
        
        let isDown = false;
        let startX;
        let scrollLeft;

        grid.addEventListener('mousedown', (e) => {
            isDown = true;
            startX = e.pageX - grid.offsetLeft;
            scrollLeft = grid.scrollLeft;
            grid.style.scrollSnapType = 'none'; 
            grid.style.scrollBehavior = 'auto'; 
        });

        grid.addEventListener('mouseleave', () => {
            isDown = false;
            grid.style.scrollSnapType = 'x mandatory';
            grid.style.scrollBehavior = 'smooth';
        });

        grid.addEventListener('mouseup', () => {
            isDown = false;
            grid.style.scrollSnapType = 'x mandatory';
            grid.style.scrollBehavior = 'smooth';
        });

        grid.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - grid.offsetLeft;
            const walk = (x - startX) * 2; 
            grid.scrollLeft = scrollLeft - walk;
        });

        const updateThumb = () => {
            if(!thumb) return;
            const maxScroll = grid.scrollWidth - grid.clientWidth;
            if(maxScroll <= 0) {
                thumb.parentElement.style.display = 'none';
                return;
            } else {
                thumb.parentElement.style.display = 'block';
            }
            
            const thumbWidthRatio = grid.clientWidth / grid.scrollWidth;
            const thumbWidthPercent = Math.max(15, (thumbWidthRatio * 100)); 
            thumb.style.width = thumbWidthPercent + '%';
            
            let scrollRatio = grid.scrollLeft / maxScroll;
            scrollRatio = Math.max(0, Math.min(1, scrollRatio)); 
            
            const maxThumbMove = 100 - thumbWidthPercent;
            thumb.style.left = (scrollRatio * maxThumbMove) + '%';
        };

        grid.addEventListener('scroll', updateThumb);
        window.addEventListener('resize', updateThumb);
        
        setTimeout(updateThumb, 100);
    });
});

document.addEventListener('click', (e) => {
    if (e.target.closest('button, svg, .qty-selector, a, .fancy-action-btns')) return;
    let clickableTarget = e.target.closest('.fancy-card-img-wrap, .fancy-title, h3, img, .cart-item img, .cart-item h3');
    if (!clickableTarget) return;
    let card = clickableTarget.closest('.fancy-card, .product-card, .catalog-item, .cart-item');
    if (!card) return;
    let titleEl = card.querySelector('.fancy-title, h3');
    if (!titleEl) return;
    let title = titleEl.innerText.trim();
    let priceMatch = card.innerText.match(/(\d+)\s*₽/);
    let price = priceMatch ? parseInt(priceMatch[1]) : 0;
    
    
    if(price === 0 && card.querySelector('.cart-item')) {
       let pText = card.innerHTML.match(/color: var\(--primary-color\);">(\d+)\s*₽/);
       if(pText) price = parseInt(pText[1]);
    }
    
    let imgEl = card.querySelector('img');
    let img = imgEl ? imgEl.src : '';
    
    
    let path = location.pathname;
    let isRoot = path.endsWith('/') || path.endsWith('index.html') || path === '' || !path.includes('pages');
    
    let url = isRoot ? 'pages/card.html' : 'card.html';
    window.location.href = url;
});

(function initAuth() {
    var user = null;
    try { user = JSON.parse(localStorage.getItem('zveropolis_user')); } catch(e) {}

    function applyAuthUI() {
        var burgerAuth = document.querySelector('.burger-auth');
        var profileLinks = document.querySelectorAll('.burger-links a[href$="profile.html"]');
        if (user) {
            profileLinks.forEach(function(l) { l.style.display = ''; });
            if (burgerAuth) {
                burgerAuth.innerHTML = '<span style="font-weight:800;color:#ff9800">\uD83D\uDC4B ' + user.name + '</span><span>|</span><a href="#" onclick="logoutUser(event)" style="color:#666;text-decoration:none">Выйти</a>';
            }
        } else {
            profileLinks.forEach(function(l) { l.style.display = 'none'; });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyAuthUI);
    } else {
        applyAuthUI();
    }

    window.logoutUser = function(e) {
        if (e) e.preventDefault();
        localStorage.removeItem('zveropolis_user');
        var p = location.pathname.replace(/\\/g, '/');
        window.location.href = p.includes('/pages/') ? 'login.html' : 'pages/login.html';
    };
}());

document.addEventListener('DOMContentLoaded', () => {
    
    const cartContainer = document.querySelector('.cart-items-container');
    if (cartContainer) {
        renderCart();
    }

    
    const favContainer = document.querySelector('.fav-items-container') || document.querySelector('.favorites-items-container') || document.querySelector('.reasons-grid.favs-grid');
    if (favContainer) {
        renderFavs(favContainer);
    }
});

function renderCart() {
    const cartContainer = document.querySelector('.cart-items-container');
    let cart = [];
try { cart = JSON.parse(localStorage.getItem('zveropolis_cart')) || []; } catch(e) {}
if (!Array.isArray(cart)) cart = [];
cart = cart.filter(i => i && typeof i === 'object' && i.title && i.title !== 'undefined');
    cartContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p>Ваша корзина пуста</p>';
        updateCartTotals(cart);
        return;
    }

    cart.filter(Boolean).filter(i => i.title !== 'undefined').forEach(it => {
        let qty = it.qty || 1;
        let price = it.price || 0;
        let totalVal = qty * price;

        let row = document.createElement('div');
        row.className = 'cart-item fade-in';
        row.style.background = '#fff';
        row.style.padding = '15px';
        row.style.borderRadius = '10px';
        row.style.marginBottom = '15px';
        row.style.display = 'flex'; row.style.flexWrap = 'wrap';
        row.style.alignItems = 'center';
        row.style.gap = '15px';
        row.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';

        row.innerHTML = `<img src="${it.img || '../assets/images/placeholder.png'}" style="width: 80px; height: 80px; object-fit: contain; background: #f9f9f9; border-radius: 8px; cursor: pointer;">
            <div style="flex: 1;">
                <h3 style="font-size: 1rem; margin-bottom: 8px; cursor: pointer;">${it.title}</h3>
                <div style="font-weight: bold; font-size: 1.1rem; color: var(--primary-color);">${price} ₽</div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; background: #f9f9f9; padding: 5px 10px; border-radius: 20px;">
                <button onclick="changeCartQty(this, -1, '${it.title}', ${price})" style="border:none;background:none;cursor:pointer;font-size:1.2rem;">-</button>
                <span class="qty">${qty}</span>
                <button onclick="changeCartQty(this, 1, '${it.title}', ${price})" style="border:none;background:none;cursor:pointer;font-size:1.2rem;">+</button>
            </div>
            <div style="font-weight: bold; font-size: 1.1rem; width: 80px; text-align: right;">${totalVal} ₽</div>
            <button onclick="removeCartItem(this, '${it.title}')" style="border:none; background:none; cursor:pointer;" aria-label="Удалить">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="red" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
        `;
        cartContainer.appendChild(row);
    });

    updateCartTotals(cart);
}

window.changeCartQty = function(btn, delta, title, price) {
    let cart = [];
try { cart = JSON.parse(localStorage.getItem('zveropolis_cart')) || []; } catch(e) {}
if (!Array.isArray(cart)) cart = [];
cart = cart.filter(i => i && typeof i === 'object' && i.title && i.title !== 'undefined');
    let itemIdx = cart.findIndex(i => i.title === title);
    if(itemIdx > -1) {
        let item = cart[itemIdx];
        item.qty = (item.qty || 1) + delta;
        if(item.qty <= 0) {
            cart.splice(itemIdx, 1);
            btn.closest('.cart-item').remove();
            if(cart.length === 0) {
                const container = document.querySelector('.cart-items-container');
                if(container) container.innerHTML = '<p>Ваша корзина пуста</p>';
            }
        } else {
            const container = btn.parentElement;
            container.querySelector('.qty').innerText = item.qty;
            container.nextElementSibling.innerText = (item.qty * item.price) + ' ₽';
        }
        localStorage.setItem('zveropolis_cart', JSON.stringify(cart));
        updateCartTotals(cart);
        const badge = document.querySelector('.cart-badge');
        if(badge) {
            let totalQty = 0;
            cart.forEach(c => totalQty += parseInt(c.qty || 1));
            badge.innerText = totalQty;
        }
    }
};

window.removeCartItem = function(elem, title) {
    let cart = [];
try { cart = JSON.parse(localStorage.getItem('zveropolis_cart')) || []; } catch(e) {}
if (!Array.isArray(cart)) cart = [];
cart = cart.filter(i => i && typeof i === 'object' && i.title && i.title !== 'undefined');
    cart = cart.filter(i => i.title !== title);
    localStorage.setItem('zveropolis_cart', JSON.stringify(cart));
    elem.closest('.cart-item').remove();
    if(cart.length === 0) {
        const container = document.querySelector('.cart-items-container');
        if(container) container.innerHTML = '<p>Ваша корзина пуста</p>';
    }
    updateCartTotals(cart);
    const badge = document.querySelector('.cart-badge');
    if(badge) {
        let totalQty = 0;
        cart.forEach(c => totalQty += parseInt(c.qty || 1));
        badge.innerText = totalQty;
    }
};

function syncCartTotals(cart) {
    const totalCountEl = document.getElementById('cart-total-count');
    const totalPriceEls = document.querySelectorAll('.cart-total-price');
    const totalCount = cart.reduce((acc, item) => acc + parseInt(item.qty || 1, 10), 0);
    const totalPrice = cart.reduce((acc, item) => acc + ((Number(item.price) || 0) * (Number(item.qty) || 1)), 0);
    const totalPriceText = totalPrice.toLocaleString('ru-RU') + ' ₽';

    if (totalCountEl) {
        totalCountEl.innerText = 'Товары (' + totalCount + ')';
    }

    if (totalPriceEls.length) {
        totalPriceEls.forEach(el => {
            el.innerText = totalPriceText;
        });
    }

    if (typeof window._cart_order === 'object') {
        window._cart_order.basePrice = totalPrice;
    }

    if (typeof window.updateSummary === 'function') {
        window.updateSummary();
    }
}

function updateCartTotalsLegacy(cart) {
    const totalItemsEl = document.getElementById('total-items');
    const totalPriceEl = document.getElementById('total-price');
    if (totalItemsEl && totalPriceEl) {
        let totalCount = 0;
        cart.forEach(c => totalCount += parseInt(c.qty || 1));
        const totalPrice = cart.reduce((acc, item) => acc + ((item.price || 0) * (item.qty || 1)), 0);
        totalItemsEl.innerText = totalCount + ' шт.';
        totalPriceEl.innerText = totalPrice + ' ₽';
    }
}

function updateCartTotals(cart) {
    const totalCountEl = document.getElementById('cart-total-count');
    const totalPriceEls = document.querySelectorAll('.cart-total-price');
    const totalCount = cart.reduce((acc, item) => acc + parseInt(item.qty || 1, 10), 0);
    const totalPrice = cart.reduce((acc, item) => acc + ((Number(item.price) || 0) * (Number(item.qty) || 1)), 0);
    const totalPriceText = totalPrice.toLocaleString('ru-RU') + ' ₽';

    if (totalCountEl) {
        totalCountEl.innerText = 'Товары (' + totalCount + ')';
    }

    if (totalPriceEls.length) {
        totalPriceEls.forEach(el => {
            el.innerText = totalPriceText;
        });
    }

    if (typeof window._cart_order === 'object') {
        window._cart_order.basePrice = totalPrice;
    }

    if (typeof window.updateSummary === 'function') {
        window.updateSummary();
    }
}

window.clearCart = function() {
    if (confirm('Вы уверены, что хотите очистить корзину?')) {
        localStorage.removeItem('zveropolis_cart');
        const container = document.querySelector('.cart-items-container');
        if(container) container.innerHTML = '<p>Ваша корзина пуста</p>';
        updateCartTotals([]);
        const badge = document.querySelector('.cart-badge');
        if(badge) badge.innerText = 0;
        const totalCountEl = document.querySelector('#cart-total-count');
        const priceEls = document.querySelectorAll('.cart-total-price');
        if(totalCountEl) totalCountEl.innerText = 'Товары (0)';
        priceEls.forEach(el => el.innerText = '0 ₽');
    }
};

window.renderFavs = function(container) {
    let favs = [];
    try {
        favs = JSON.parse(localStorage.getItem('zveropolis_favs')) || [];
    } catch(e) {}
    if (!Array.isArray(favs)) favs = [];
    favs = favs.filter(i => i && typeof i === 'object' && i.title && i.title !== 'undefined');
    container.innerHTML = '';
    if (favs.length === 0) {
        container.innerHTML = '<p>Список избранного пуст</p>';
        return;
    }
    let grid = document.createElement('div');
    grid.className = 'fancy-card-grid';
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(280px, 1fr))';
    grid.style.gap = '20px';
    grid.style.padding = '20px 0';
    grid.style.width = '100%';
    favs.forEach(it => {
        let card = document.createElement('div');
        card.className = 'product-card fade-in';
        card.style.boxShadow = '0 4px 15px rgba(0,0,0,0.05)';
        card.style.borderRadius = '15px';
        card.style.padding = '20px';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.position = 'relative';
        card.style.background = '#fff';
        card.innerHTML = `
            <div style="position: absolute; top: 15px; right: 15px; display: flex; flex-direction: column; gap: 10px; z-index: 1;">
                <svg data-fav="true" viewBox="0 0 24 24" width="22" height="22" stroke="#D94625" stroke-width="2" fill="#D94625" style="cursor:pointer;" onclick="toggleFav(this); setTimeout(() => { if (window.renderFavs) window.renderFavs(document.querySelector('.favorites-items-container') || document.querySelector('.fav-items-container')); }, 50);">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
            </div>
            <div style="height: 200px; background: #f9f9f9; border-radius: 10px; margin-bottom: 15px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
                <img src="${it.img || ''}" alt="${it.title}" style="max-height: 100%; object-fit: contain;" onerror="this.style.display='none'">
            </div>
            <h3 style="font-size: 1rem; margin-bottom: 10px; flex-grow: 1; cursor: pointer; color: #222; font-weight: 700;">${it.title}</h3>
            <div style="color: #666; font-size: 0.9rem; margin-bottom: 15px;">
                <div style="display: flex; justify-content: space-between; border-bottom: 1px dotted #ccc; padding-bottom: 5px; margin-bottom: 5px;">
                    <span>Вкус</span> <span>Мясной</span>
                </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
                <div style="font-weight: 800; font-size: 1.2rem; color: #111;">${it.price} ₽</div>
                <div style="background: #ff9800; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer;" class="catalog-cart-btn" onclick="addToCart(this)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
    container.appendChild(grid);
};

document.addEventListener('DOMContentLoaded', () => {
    const cards = Array.from(document.querySelectorAll('.product-card'));
    const checkboxes = Array.from(document.querySelectorAll('#filter-sidebar input[type="checkbox"]'));
    if (cards.length === 0 || checkboxes.length === 0) return;

    const filterSections = document.querySelectorAll('#filter-sidebar div');
    filterSections.forEach(sec => {
        const h3 = sec.querySelector('h3');
        if (!h3) return;
        const groupTitle = h3.innerText.trim().toLowerCase();
        let groupType = 'other';
        if (groupTitle.includes('возраст')) groupType = 'age';
        else if (groupTitle.includes('размер')) groupType = 'size';
        else if (groupTitle.includes('вкус') || groupTitle.includes('мяса')) groupType = 'flavor';
        else if (groupTitle.includes('особенности') || groupTitle.includes('типу шерсти') || groupTitle.includes('видам') || groupTitle.includes('назначение')) groupType = 'special';
        else if (groupTitle.includes('класс')) groupType = 'class';
        else if (groupTitle.includes('тип корма') || groupTitle.includes('вид корма') || groupTitle.includes('feedtype')) groupType = 'feedtype';
        const labels = sec.querySelectorAll('label');
        labels.forEach(lbl => {
            const cb = lbl.querySelector('input[type="checkbox"]');
            const span = lbl.querySelector('span');
            if (cb && span) {
                if (cb.dataset.filter) {
                    cb.dataset.group = cb.dataset.filter;
                    if (!cb.dataset.val) cb.dataset.val = span.innerText.trim().toLowerCase();
                    return;
                }
                cb.dataset.group = groupType;
                let val = span.innerText.trim().toLowerCase();
                if (groupType === 'age') {
                    if (val.includes('щенк')) cb.dataset.val = 'щенки';
                    else if (val.includes('крольчат')) cb.dataset.val = 'крольчата';
                    else if (val.includes('котят')) cb.dataset.val = 'котята';
                    else if (val.includes('молодых') || val.includes('до 1 года')) cb.dataset.val = 'молодые';
                    else if (val.includes('взрослых') || val.includes('1-6')) cb.dataset.val = 'взрослые';
                    else if (val.includes('пожилых') || val.includes('от 7')) cb.dataset.val = 'пожилые';
                    else cb.dataset.val = val;
                } else if (groupType === 'size') {
                    if (val.includes('мелк')) cb.dataset.val = 'мелкие';
                    else if (val.includes('средн')) cb.dataset.val = 'средние';
                    else if (val.includes('крупн')) cb.dataset.val = 'крупные';
                    else if (val.includes('больш')) cb.dataset.val = 'большие';
                    else if (val.includes('любых')) cb.dataset.val = 'любые';
                    else cb.dataset.val = val;
                } else if (groupType === 'flavor') {
                    if (val.includes('куриц')) cb.dataset.val = 'курица';
                    else if (val.includes('говядин')) cb.dataset.val = 'говядина';
                    else if (val.includes('телятин')) cb.dataset.val = 'телятина';
                    else if (val.includes('лосос')) cb.dataset.val = 'лосось';
                    else if (val.includes('рыб')) cb.dataset.val = 'рыба';
                    else if (val.includes('индейк')) cb.dataset.val = 'индейка';
                    else if (val.includes('кролик')) cb.dataset.val = 'кролик';
                    else if (val.includes('ягн')) cb.dataset.val = 'ягненок';
                    else if (val.includes('утк')) cb.dataset.val = 'утка';
                    else cb.dataset.val = val;
                } else if (groupType === 'feedtype') {
                    if (val.includes('витамин')) cb.dataset.val = 'витамины';
                    else cb.dataset.val = val.split(' ')[0];
                } else {
                    cb.dataset.val = val;
                }
            }
        });
    });

    cards.forEach(card => {
        const text = card.innerText.toLowerCase();
        const rawAge = (card.dataset.age || '').toLowerCase();
        const rawRabbitType = (card.dataset.rabbittype || '').toLowerCase();
        const rawIngredients = (card.dataset.ingredients || '').toLowerCase();
        const rawFeedtype = (card.dataset.feedtype || '').toLowerCase();
        const rawClass = (card.dataset.class || '').toLowerCase();
        let flavors = [];
        if (text.includes('говядин')) flavors.push('говядина');
        if (text.includes('телятин')) flavors.push('телятина');
        if (text.includes('куриц') || text.includes('цыплен')) flavors.push('курица');
        if (text.includes('индейк')) flavors.push('индейка');
        if (text.includes('лосос')) {
            flavors.push('лосось', 'рыба');
        } else if (text.includes('рыб')) {
            flavors.push('рыба');
        }
        if (text.includes('ягн')) flavors.push('ягненок');
        if (text.includes('утк')) flavors.push('утка');
        if (text.includes('кролик')) flavors.push('кролик');
        if (rawIngredients.includes('трав')) flavors.push('травы');
        if (rawIngredients.includes('овощ')) flavors.push('овощи');
        if (rawIngredients.includes('фрукт')) flavors.push('фрукты');
        if (rawIngredients.includes('злак')) flavors.push('злаки');
        card.dataset.flavors = flavors.join(',');

        let classes = [];
        if (rawClass.includes('стандарт')) classes.push('стандарт');
        if (rawClass.includes('премиум') && !rawClass.includes('супер')) classes.push('премиум');
        if (rawClass.includes('супер')) classes.push('супер-премиум', 'супер премиум');
        if (text.includes('холистик') || text.includes('холостик') || text.includes('holistic')) classes.push('холистик');
        if (text.includes('супер премиум') || text.includes('супер-премиум') || text.includes('superpremium')) classes.push('супер-премиум', 'супер премиум');
        if (text.includes('премиум') && !text.includes('супер-премиум') && !text.includes('супер премиум')) classes.push('премиум');
        if (classes.length === 0) classes.push('эконом', 'стандарт');
        card.dataset.classes = classes.join(',');

        let ages = [];
        if (rawAge.includes('крольчат')) ages.push('крольчата');
        if (rawAge.includes('взросл')) ages.push('взрослые');
        if (rawAge.includes('пожил')) ages.push('пожилые');
        if (text.includes('щенк') || text.includes('puppy')) ages.push('щенки');
        if (text.includes('котят') || text.includes('kitten') || text.includes('babycat')) ages.push('котята');
        if (text.includes('молод')) ages.push('молодые');
        if (text.includes('взросл')) ages.push('взрослые');
        if (text.includes('пожил') || text.includes('senior')) ages.push('пожилые');
        if (rawRabbitType && !ages.includes('пожилые') && (rawFeedtype.includes('витамин') || rawRabbitType.includes('универс'))) {
            ages.push('пожилые');
        }
        if (ages.length === 0) ages.push('взрослые', 'молодые');
        card.dataset.ages = ages.join(',');

        let sizes = [];
        if (text.includes('мелк') || text.includes('small') || text.includes('mini')) sizes.push('мелкие');
        if (text.includes('крупн') || text.includes('maxi') || text.includes('large')) sizes.push('крупные');
        if (text.includes('средн') || text.includes('medium')) sizes.push('средние');
        if (text.includes('больш') || text.includes('giant')) sizes.push('большие');
        if (rawRabbitType.includes('карликов')) sizes.push('карликовый');
        if (rawRabbitType.includes('декоратив')) sizes.push('декоративный');
        if (rawRabbitType.includes('универс')) sizes.push('универсальный');
        if (sizes.length === 0) sizes.push('мелкие', 'средние', 'крупные', 'большие');
        else if (!sizes.includes('большие') && sizes.includes('крупные')) sizes.push('большие');
        card.dataset.sizes = sizes.join(',');

        let specials = [];
        if (text.includes('sterilised') || text.includes('sterile') || text.includes('стерилизован')) specials.push('для стерилизованных');
        if (text.includes('castrated') || text.includes('кастрирован')) specials.push('для кастрированных');
        if (text.includes('indoor')) specials.push('для домашних');
        if (text.includes('hairball') || text.includes('delicate') || text.includes('длинношерст')) specials.push('для длинношерстных', 'вывод шерсти');
        if (text.includes('hypoallergenic') || text.includes('sens')) specials.push('гипоаллергенный', 'для лысых');
        if (flavors.includes('говядина')) specials.push('для лысых', 'для длинношерстных');
        if (text.includes('babycat') || text.includes('kitten') || text.includes('молодых') || text.includes('щенков')) specials.push('для кормящих', 'для беременных', 'для активных');
        if (text.includes('outdoor') || text.includes('sport') || text.includes('active') || classes.includes('холистик') || flavors.includes('рыба')) specials.push('для активных');
        if (flavors.includes('лосось') || (sizes.includes('мелкие') && classes.includes('супер-премиум'))) {
            specials.push('для стерилизованных', 'для кастрированных');
        }
        if (specials.length === 0) specials.push('стандарт');
        card.dataset.specials = specials.join(',');
    });

    function applyFilters() {
        const activeFilters = { age: [], size: [], flavor: [], special: [], class: [], feedtype: [], rabbittype: [], ingredients: [] };
        checkboxes.forEach(cb => {
            if (cb.checked && cb.dataset.group) activeFilters[cb.dataset.group].push(cb.dataset.val);
        });
        const activeGroups = Object.keys(activeFilters).filter(g => activeFilters[g].length > 0);
        cards.forEach(card => {
            let cardMatches = true;
            const cardData = {
                age: card.dataset.ages || card.dataset.age || '',
                size: card.dataset.sizes || '',
                flavor: card.dataset.flavors || '',
                special: card.dataset.specials || '',
                class: card.dataset.classes || card.dataset.class || '',
                feedtype: card.dataset.feedtype || '',
                rabbittype: card.dataset.rabbittype || '',
                ingredients: card.dataset.ingredients || ''
            };
            activeGroups.forEach(group => {
                let groupMatch = false;
                activeFilters[group].forEach(val => { if (cardData[group].includes(val)) groupMatch = true; });
                if (!groupMatch) cardMatches = false;
            });
            card.style.display = cardMatches ? 'flex' : 'none';
        });
        checkboxes.forEach(cb => {
            cb.disabled = false;
            cb.parentElement.style.opacity = '1';
            cb.parentElement.style.pointerEvents = 'auto';
        });
    }

    checkboxes.forEach(cb => cb.addEventListener('change', applyFilters));
    window.simulateApplyFilters = function() { toggleFilterSidebar(); };
    applyFilters();

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        cards.forEach((card, index) => {
            card.dataset.order = index;
            let priceVal = 0;
            const priceEl = Array.from(card.querySelectorAll('div')).find(div => div.innerText && div.innerText.includes('₽') && div.children.length === 0);
            if (priceEl) priceVal = parseInt(priceEl.innerText.replace(/\D/g, '')) || 0;
            card.dataset.price = priceVal;
            const titleEl = card.querySelector('h3');
            card.dataset.title = titleEl ? titleEl.innerText.trim() : '';
        });
        const cardsContainer = cards[0]?.parentElement;
        if (cardsContainer) {
            sortSelect.addEventListener('change', (e) => {
                const val = e.target.value;
                let sortedCards = [...cards];
                if (val === 'price-asc') sortedCards.sort((a, b) => parseInt(a.dataset.price) - parseInt(b.dataset.price));
                else if (val === 'price-desc') sortedCards.sort((a, b) => parseInt(b.dataset.price) - parseInt(a.dataset.price));
                else if (val === 'alphabet') sortedCards.sort((a, b) => a.dataset.title.localeCompare(b.dataset.title, 'ru'));
                else sortedCards.sort((a, b) => parseInt(a.dataset.order) - parseInt(b.dataset.order));
                sortedCards.forEach(card => cardsContainer.appendChild(card));
            });
        }
    }
});
