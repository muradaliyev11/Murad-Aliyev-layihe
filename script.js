// ===== MENYU (hamburger) =====
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
hamburger.addEventListener('click', function () {
    navMenu.classList.toggle('active');
});

// ===== YADDAŞ (localStorage) =====
function oxu(acar, ilk) {
    try { return JSON.parse(localStorage.getItem(acar)) || ilk; }
    catch (e) { return ilk; }
}
function yaz(acar, deyer) {
    localStorage.setItem(acar, JSON.stringify(deyer));
}

// Giriş edilibsə naviqasiyada ad görünsün
const authLink = document.getElementById('authLink');
const aktivIstifadeci = oxu('aktivIstifadeci', null);
if (authLink && aktivIstifadeci) {
    authLink.textContent = '👤 ' + aktivIstifadeci.ad.split(' ')[0];
}

// ===== MAŞINLAR: filtr + axtarış + sevimlilər =====
const cars = document.querySelectorAll('.car');
const markaBtns = document.querySelectorAll('.tab-btn');
const searchInput = document.getElementById('search');
const notFound = document.getElementById('notFound');

if (cars.length > 0) {
    let marka = 'hamisi';
    let sevimliler = oxu('sevimliler', []);

    function sevimliYenile() {
        cars.forEach(function (car) {
            const ürek = car.querySelector('.heart');
            ürek.textContent = sevimliler.includes(car.dataset.id) ? '♥' : '♡';
        });
    }

    function filtrle() {
        const sorgu = searchInput.value.trim().toLowerCase();
        let gorunen = 0;

        cars.forEach(function (car) {
            let uyğun = true;

            if (marka === 'sevimli') {
                uyğun = sevimliler.includes(car.dataset.id);
            } else if (marka !== 'hamisi') {
                uyğun = car.dataset.marka === marka;
            }

            if (uyğun && sorgu !== '') {
                uyğun = car.dataset.ad.toLowerCase().startsWith(sorgu);
            }

            car.style.display = uyğun ? '' : 'none';
            if (uyğun) gorunen++;
        });

        if (gorunen === 0) {
            notFound.style.display = 'block';
            notFound.textContent = (marka === 'sevimli' && sorgu === '')
                ? 'Hələ sevimli maşın əlavə etməmisiniz'
                : 'Maşın tapılmadı';
        } else {
            notFound.style.display = 'none';
        }
    }

    markaBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            markaBtns.forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            marka = btn.dataset.marka;
            filtrle();
        });
    });

    searchInput.addEventListener('input', filtrle);

    cars.forEach(function (car) {
        // ürək düyməsi
        car.querySelector('.heart').addEventListener('click', function (e) {
            e.stopPropagation();
            const id = car.dataset.id;
            if (sevimliler.includes(id)) {
                sevimliler = sevimliler.filter(function (x) { return x !== id; });
            } else {
                sevimliler.push(id);
            }
            yaz('sevimliler', sevimliler);
            sevimliYenile();
            if (marka === 'sevimli') filtrle();
        });

        // şəkilə klikləyəndə böyük versiya
        car.querySelector('img').addEventListener('click', function () {
            const overlay = document.createElement('div');
            overlay.className = 'lightbox';
            overlay.innerHTML =
                '<div class="lightbox-box">' +
                '<img src="' + car.querySelector('img').src.replace('w=600', 'w=1200') + '" alt="">' +
                '<div class="lightbox-info">' +
                '<h2>' + car.dataset.ad + '</h2>' +
                '<p>' + car.querySelector('p').textContent + '</p>' +
                '<span class="price">' + car.querySelector('.price').textContent + '</span>' +
                '</div></div>';
            overlay.addEventListener('click', function () { overlay.remove(); });
            document.body.appendChild(overlay);
        });
    });

    sevimliYenile();
}

// ===== ƏLAQƏ FORMU (boş göndərmək olmaz) =====
const contactForm = document.getElementById('contactForm');
const contactMessage = document.getElementById('contactMessage');

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const sahələr = contactForm.querySelectorAll('input, textarea');
        let bos = false;

        sahələr.forEach(function (s) {
            if (s.value.trim() === '') {
                s.classList.add('error');
                bos = true;
            } else {
                s.classList.remove('error');
            }
        });

        if (bos) {
            contactMessage.textContent = '❌ Zəhmət olmasa bütün xanaları doldurun!';
            contactMessage.style.color = '#e74c3c';
            return;
        }
        if (!document.getElementById('cemail').value.includes('@')) {
            contactMessage.textContent = '❌ E-poçt düzgün deyil!';
            contactMessage.style.color = '#e74c3c';
            return;
        }

        contactMessage.textContent = '✅ Təşəkkür edirik, ' + document.getElementById('cad').value + '! Mesajınız göndərildi.';
        contactMessage.style.color = '#27ae60';
        contactForm.reset();
    });
}

// ===== HESAB: giriş / qeydiyyat / parol bərpası =====
const authForms = document.getElementById('authForms');

if (authForms) {
    const loggedBox = document.getElementById('loggedBox');
    const authTitle = document.getElementById('authTitle');
    const authSub = document.getElementById('authSub');
    const basliqlar = {
        loginForm: ['Daxil ol', 'Hesabınıza daxil olun'],
        registerForm: ['Qeydiyyat', 'Yeni hesab yaradın'],
        forgotForm: ['Parolu unutmusam', 'Yeni parol təyin edin']
    };

    function goster(id) {
        ['loginForm', 'registerForm', 'forgotForm'].forEach(function (f) {
            document.getElementById(f).style.display = (f === id) ? '' : 'none';
        });
        authTitle.textContent = basliqlar[id][0];
        authSub.textContent = basliqlar[id][1];
    }

    function mesaj(form, metn, ugurlu) {
        const m = form.querySelector('.form-message');
        m.textContent = metn;
        m.style.color = ugurlu ? '#27ae60' : '#e74c3c';
    }

    // bütün xanalar dolu olmalıdır
    function bosYoxla(form) {
        let bos = false;
        form.querySelectorAll('input').forEach(function (inp) {
            if (inp.value.trim() === '') {
                inp.classList.add('error');
                bos = true;
            } else {
                inp.classList.remove('error');
            }
        });
        if (bos) mesaj(form, '❌ Zəhmət olmasa bütün xanaları doldurun!', false);
        return bos;
    }

    function girisGoster() {
        const u = oxu('aktivIstifadeci', null);
        if (u) {
            authForms.style.display = 'none';
            loggedBox.style.display = '';
            authTitle.textContent = 'Hesabım';
            authSub.textContent = u.email;
            document.getElementById('welcome').textContent = 'Xoş gəlmisiniz, ' + u.ad + '!';
        }
    }

    document.querySelectorAll('[data-show]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            e.preventDefault();
            goster(a.dataset.show);
        });
    });

    // Qeydiyyat
    const registerForm = document.getElementById('registerForm');
    registerForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (bosYoxla(registerForm)) return;

        const email = document.getElementById('remail').value.trim().toLowerCase();
        const parol = document.getElementById('rparol').value;
        const users = oxu('istifadeciler', []);

        if (!email.includes('@')) return mesaj(registerForm, '❌ E-poçt düzgün deyil!', false);
        if (parol.length < 6) return mesaj(registerForm, '❌ Parol ən azı 6 simvol olmalıdır!', false);
        if (parol !== document.getElementById('rparol2').value) return mesaj(registerForm, '❌ Parollar eyni deyil!', false);
        if (users.some(function (u) { return u.email === email; })) return mesaj(registerForm, '❌ Bu e-poçt artıq qeydiyyatdan keçib!', false);

        users.push({
            ad: document.getElementById('rad').value.trim(),
            tel: document.getElementById('rtel').value.trim(),
            email: email,
            parol: parol
        });
        yaz('istifadeciler', users);
        registerForm.reset();
        goster('loginForm');
        mesaj(document.getElementById('loginForm'), '✅ Qeydiyyat uğurlu oldu! İndi daxil ola bilərsiniz.', true);
    });

    // Giriş
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (bosYoxla(loginForm)) return;

        const email = document.getElementById('lemail').value.trim().toLowerCase();
        const parol = document.getElementById('lparol').value;
        const user = oxu('istifadeciler', []).find(function (u) {
            return u.email === email && u.parol === parol;
        });

        if (!user) return mesaj(loginForm, '❌ E-poçt və ya parol səhvdir!', false);

        yaz('aktivIstifadeci', { ad: user.ad, email: user.email });
        window.location.reload();
    });

    // Parolu unutmusam
    const forgotForm = document.getElementById('forgotForm');
    forgotForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (bosYoxla(forgotForm)) return;

        const email = document.getElementById('femail').value.trim().toLowerCase();
        const yeni = document.getElementById('fparol').value;
        const users = oxu('istifadeciler', []);
        const user = users.find(function (u) { return u.email === email; });

        if (!user) return mesaj(forgotForm, '❌ Bu e-poçt ilə hesab tapılmadı!', false);
        if (yeni.length < 6) return mesaj(forgotForm, '❌ Parol ən azı 6 simvol olmalıdır!', false);

        user.parol = yeni;
        yaz('istifadeciler', users);
        forgotForm.reset();
        goster('loginForm');
        mesaj(loginForm, '✅ Parol yeniləndi! Yeni parolla daxil olun.', true);
    });

    // Çıxış
    document.getElementById('logoutBtn').addEventListener('click', function () {
        localStorage.removeItem('aktivIstifadeci');
        window.location.reload();
    });

    girisGoster();
}

// ===== YUXARI QALX =====
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', function () {
    if (window.scrollY > 300) {
        backToTop.classList.add('show');
    } else {
        backToTop.classList.remove('show');
    }
});
backToTop.addEventListener('click', function () {
    window.scrollTo(0, 0);
});
