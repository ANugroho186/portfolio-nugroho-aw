// Navbar fixed
window.addEventListener("scroll", function () {
    const header = document.querySelector("header");
    if (window.scrollY > 50) {
        header.classList.add('navbar-fixed');
    } else {
        header.classList.add("bg-transparent");
        header.classList.remove('navbar-fixed');

    }
});

// Hamburger menu
const hamburger = document.querySelector('#hamburger');
const navMenu = document.querySelector('#nav-menu');

function aturMenu(buka) {
    hamburger.classList.toggle('hamburger-active', buka);
    navMenu.classList.toggle('hidden', !buka);
    hamburger.setAttribute('aria-expanded', buka ? 'true' : 'false');
}

hamburger.addEventListener('click', function () {
    aturMenu(navMenu.classList.contains('hidden'));
});

// Menu HP ditutup lagi setelah tautannya diketuk, dengan Escape, atau dengan
// ketukan di luar menu. Dulu tetap terbuka dan menutupi +-250x320px isi
// halaman sampai tombolnya diketuk lagi. Di desktop menu selalu tampil
// (lg:block), jadi kelas hidden di sini tidak berpengaruh.
navMenu.addEventListener('click', function (e) {
    if (e.target.closest('a')) aturMenu(false);
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !navMenu.classList.contains('hidden')) {
        aturMenu(false);
        hamburger.focus();
    }
});

document.addEventListener('click', function (e) {
    if (!navMenu.classList.contains('hidden') &&
        !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
        aturMenu(false);
    }
});
// ============================================================
// Animasi muncul saat scroll (IntersectionObserver, tanpa library)
// ============================================================
(function () {
    var root = document.documentElement;
    var els = document.querySelectorAll('.cp-reveal');

    // Kalau browser tidak mendukung, atau pengguna minta kurangi animasi:
    // batalkan penyembunyian supaya konten tetap terlihat penuh.
    var kurangiGerak = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!('IntersectionObserver' in window) || kurangiGerak || !els.length) {
        root.classList.remove('cp-reveal-on');
        window.cpRevealAmati = function () {};   // versi kosong, aman dipanggil
        return;
    }

    // Beri jeda bertahap untuk elemen bersaudara (kartu muncul berurutan)
    var hitung = {};
    els.forEach(function (el) {
        var kunci = el.parentElement ? el.parentElement.className : 'x';
        hitung[kunci] = (hitung[kunci] || 0) + 1;
        var urutan = hitung[kunci] - 1;
        if (urutan > 0) el.style.transitionDelay = (urutan * 90) + 'ms';
    });

    var pengamat = new IntersectionObserver(function (entri) {
        entri.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('cp-in');
                pengamat.unobserve(e.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(function (el) { pengamat.observe(el); });

    // Elemen yang dibuat JavaScript SETELAH ini (misalnya kartu sertifikat)
    // tidak ikut terdaftar di atas. Fungsi ini dipakai untuk mendaftarkannya,
    // kalau tidak, elemen itu akan tersembunyi permanen di opacity 0.
    window.cpRevealAmati = function (baru) {
        Array.prototype.forEach.call(baru, function (el, i) {
            if (i > 0) el.style.transitionDelay = (i * 90) + 'ms';
            pengamat.observe(el);
        });
    };

    // Jaring pengaman: kalau setelah 4 detik masih ada elemen yang sudah
    // berada di dalam layar tapi belum muncul, tampilkan paksa.
    setTimeout(function () {
        document.querySelectorAll('.cp-reveal:not(.cp-in)').forEach(function (el) {
            if (el.getBoundingClientRect().top < window.innerHeight) {
                el.classList.add('cp-in');
            }
        });
    }, 4000);
})();

// ============================================================
// Glitch foto profil: pemisahan kanal RGB + sobekan horizontal
// Durasi 1,5 detik | tiap ~3 detik | nilai diacak ulang tiap 110 ms
// ============================================================
(function () {
    var foto = document.querySelector('.cp-face');
    if (!foto) return;
    var gambar = foto.querySelector('img');
    if (!gambar) return;
    // URL dari <img> sudah absolut, jadi bebas dari masalah path relatif
    var sumber = 'url("' + (gambar.currentSrc || gambar.src) + '")';
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var DURASI = 1500;   // lama satu glitch (ms)
    var JEDA = 3000;     // jarak antar glitch (ms)
    var LANGKAH = 110;   // seberapa sering nilai diacak saat glitch

    function acak(a, b) { return Math.random() * (b - a) + a; }

    // --- bangun lapisan lewat JS, supaya kalau JS mati HTML tetap bersih ---
    // 2 lapisan pemisah kanal warna (memecah SELURUH isi gambar)
    var kanal = ['url(#cp-chan-r)', 'url(#cp-chan-gb)'].map(function (f) {
        var el = document.createElement('span');
        el.className = 'cp-face__ghost';
        el.style.backgroundImage = sumber;
        el.style.filter = f;
        el.style.mixBlendMode = 'screen';
        foto.appendChild(el);
        return el;
    });

    // 3 lapisan potongan horizontal yang tergeser (efek layar sobek)
    var sobek = [0, 1, 2].map(function () {
        var el = document.createElement('span');
        el.className = 'cp-face__ghost';
        el.style.backgroundImage = sumber;
        foto.appendChild(el);
        return el;
    });

    var statis = document.createElement('span');
    statis.className = 'cp-face__noise';
    statis.style.webkitMaskImage = sumber;
    statis.style.maskImage = sumber;
    foto.appendChild(statis);

    function acakkan() {
        // pemisahan kanal: merah ke satu arah, cyan ke arah berlawanan
        var d = acak(3, 11);
        kanal[0].style.transform = 'translate(' + (-d).toFixed(1) + 'px,' + acak(-2, 2).toFixed(1) + 'px)';
        kanal[1].style.transform = 'translate(' + d.toFixed(1) + 'px,' + acak(-2, 2).toFixed(1) + 'px)';
        kanal[0].style.opacity = kanal[1].style.opacity = acak(0.30, 0.60).toFixed(2);

        // potongan horizontal acak: posisi, tebal, dan jarak geser
        sobek.forEach(function (el) {
            if (Math.random() < 0.25) { el.style.opacity = 0; return; }  // kadang tidak muncul
            var atas = acak(2, 78);
            var tebal = acak(4, 18);
            el.style.clipPath = 'inset(' + atas.toFixed(1) + '% 0 ' +
                Math.max(0, 100 - atas - tebal).toFixed(1) + '% 0)';
            el.style.transform = 'translateX(' + acak(-28, 28).toFixed(1) + 'px)';
            el.style.opacity = acak(0.55, 0.85).toFixed(2);
        });

        statis.style.opacity = acak(0.15, 0.4).toFixed(2);
    }

    function bersihkan() {
        kanal.concat(sobek).forEach(function (el) {
            el.style.opacity = 0;
            el.style.transform = 'none';
            el.style.clipPath = 'none';
        });
        statis.style.opacity = 0;
    }

    function mulai() {
        acakkan();
        var jitter = setInterval(acakkan, LANGKAH);
        setTimeout(function () { clearInterval(jitter); bersihkan(); }, DURASI);
    }

    (function jadwalkan() {
        setTimeout(function () { mulai(); jadwalkan(); }, JEDA + acak(-600, 600));
    })();
})();

// ============================================================
// SECTION SERTIFIKAT
//
// >>> CARA MENAMBAH SERTIFIKAT BARU <<<
// 1. Simpan gambarnya dua ukuran:
//      src/img/cert/thumb/<nama-file>.webp  (lebar 600 px, untuk kartu; WebP lebih kecil ~40%)
//      src/img/cert/full/<nama-file>.jpg    (lebar 1500 px, untuk perbesar; sengaja tetap
//                                           JPEG supaya teks sertifikat tetap tajam dibaca)
// 2. Salin satu blok { ... } di bawah, letakkan di mana saja dalam daftar.
//    Urutannya diatur otomatis dari tanggal terbaru, jadi tidak perlu
//    dipindah-pindah sendiri.
// 3. Simpan file ini. Selesai - tidak perlu menyentuh index.html.
//
// Keterangan kolom:
//    berkas   : nama file tanpa .jpg (harus sama di folder thumb dan full)
//    judul    : nama sertifikatnya
//    penerbit : lembaga yang mengeluarkan
//    tanggal  : format YYYY-MM-DD (dipakai untuk mengurutkan)
//    kategori : bebas, misalnya Akademik / Profesi / Kursus
// ============================================================
var DAFTAR_SERTIFIKAT = [
    {
        berkas: 'google-data-ask-2026',
        judul: 'Ask Questions to Make Data-Driven Decisions',
        penerbit: 'Google - Coursera',
        tanggal: '2026-09-17',
        kategori: 'Kursus'
    },
    {
        berkas: 'google-data-foundations-2026',
        judul: 'Foundations: Data, Data, Everywhere',
        penerbit: 'Google - Coursera',
        tanggal: '2026-09-10',
        kategori: 'Kursus'
    },
    {
        berkas: 'hackerrank-swe-2026',
        judul: 'Software Engineer',
        penerbit: 'HackerRank',
        tanggal: '2026-07-01',
        kategori: 'Profesi'
    },
    {
        berkas: 'bnsp-swe-2026',
        judul: 'Sertifikat Kompetensi - Perekayasa Perangkat Lunak',
        penerbit: 'BNSP - LSP Universitas Mercu Buana',
        tanggal: '2026-01-07',
        kategori: 'Profesi'
    },
    {
        berkas: 'udemy-feature-eng-2025',
        judul: 'Feature Engineering For Machine Learning 101',
        penerbit: 'Udemy',
        tanggal: '2025-11-22',
        kategori: 'Kursus'
    },
    {
        berkas: 'phkm-inotech-2025',
        judul: 'Peserta PHKM - INOTECH 40',
        penerbit: 'Fakultas Ilmu Komputer, Universitas Mercu Buana',
        tanggal: '2025-07-18',
        kategori: 'Akademik'
    },
    {
        berkas: 'pkm-umb-2025',
        judul: 'Lolos Seleksi Internal PKM 2025',
        penerbit: 'Universitas Mercu Buana',
        tanggal: '2025-02-26',
        kategori: 'Akademik'
    },
    {
        berkas: 'hackerrank-react-2024',
        judul: 'Frontend Developer (React)',
        penerbit: 'HackerRank',
        tanggal: '2024-10-19',
        kategori: 'Profesi'
    },
    {
        berkas: 'cisco-ccna-2023',
        judul: 'CCNAv7: Introduction to Networks',
        penerbit: 'Cisco Networking Academy',
        tanggal: '2023-07-10',
        kategori: 'Kursus'
    }
];

(function () {
    var wadah = document.querySelector('#cert-grid');
    if (!wadah) return;

    var BULAN = ['January', 'February', 'March', 'April', 'May', 'June',
                 'July', 'August', 'September', 'October', 'November', 'December'];

    function tanggalTampil(iso) {
        var p = iso.split('-');
        return parseInt(p[2], 10) + ' ' + BULAN[parseInt(p[1], 10) - 1] + ' ' + p[0];
    }

    function amankan(t) {
        return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ---- urutan & saringan ----
    // Panel kendalinya dibiarkan tersembunyi sampai JavaScript menyalakannya,
    // supaya tanpa JS tidak ada tombol mati yang menggantung (gridnya sendiri
    // memang dibangun oleh JS).
    // Nilai `kategori` di data tetap berbahasa Indonesia karena dipakai sebagai
    // kunci saringan; yang tampil di layar diterjemahkan lewat peta ini supaya
    // label chip dan badge kartu tidak berbeda.
    var LABEL_KATEGORI = {
        Profesi:  'Professional',
        Kursus:   'Course',
        Akademik: 'Academic'
    };

    var URUT = {
        baru:  function (a, b) { return b.tanggal.localeCompare(a.tanggal); },
        lama:  function (a, b) { return a.tanggal.localeCompare(b.tanggal); },
        judul: function (a, b) { return a.judul.localeCompare(b.judul, 'id'); }
    };

    var bar = document.querySelector('#cert-bar');
    var hitung = document.querySelector('#cert-hitung');
    var pilihUrut = 'baru';
    var pilihKategori = '';

    function kartuHtml(s) {
        return '<div class="cert-item cp-reveal">' +
               '<button type="button" class="cert-card"' +
               ' data-full="src/img/cert/full/' + amankan(s.berkas) + '.jpg"' +
               ' data-judul="' + amankan(s.judul) + '"' +
               ' data-penerbit="' + amankan(s.penerbit) + '"' +
               ' data-tanggal="' + amankan(tanggalTampil(s.tanggal)) + '">' +
                 '<span class="cert-card__shot">' +
                   '<span class="cert-card__tag">' + amankan(LABEL_KATEGORI[s.kategori] || s.kategori) + '</span>' +
                   '<img src="src/img/cert/thumb/' + amankan(s.berkas) + '.webp" loading="lazy"' +
                   ' alt="' + amankan(s.judul) + ' certificate from ' + amankan(s.penerbit) + '">' +
                 '</span>' +
                 '<span class="cert-card__body">' +
                   '<span class="cert-card__title">' + amankan(s.judul) + '</span>' +
                   '<span class="cert-card__org">' + amankan(s.penerbit) + '</span>' +
                   '<span class="cert-card__date">' + amankan(tanggalTampil(s.tanggal)) + '</span>' +
                 '</span>' +
                 '<span class="cert-card__zoom">[ click to enlarge ]</span>' +
               '</button>' +
               '</div>';
    }

    function gambar() {
        var daftar = DAFTAR_SERTIFIKAT.filter(function (s) {
            return !pilihKategori || s.kategori === pilihKategori;
        }).sort(URUT[pilihUrut]);

        wadah.innerHTML = daftar.length
            ? daftar.map(kartuHtml).join('')
            : '<p class="cert-kosong">No certificate in this category yet.</p>';

        if (hitung) {
            hitung.textContent = daftar.length + ' of ' + DAFTAR_SERTIFIKAT.length + ' shown';
        }

        // Kartu baru dibuat ulang tiap kali, jadi harus didaftarkan lagi ke
        // pengamat animasi scroll - kalau tidak, kartunya tidak pernah muncul.
        if (typeof window.cpRevealAmati === 'function') {
            window.cpRevealAmati(wadah.querySelectorAll('.cp-reveal'));
        }
    }

    if (bar) {
        document.documentElement.classList.add('js-cert');

        bar.addEventListener('click', function (e) {
            var t = e.target.closest('.cert-chip');
            if (!t) return;

            var jenis = t.hasAttribute('data-urut') ? 'data-urut' : 'data-kategori';
            if (jenis === 'data-urut') {
                pilihUrut = t.getAttribute('data-urut');
            } else {
                pilihKategori = t.getAttribute('data-kategori');
            }

            // hanya tandai tombol dalam kelompok yang sama
            var sekelompok = t.parentNode.querySelectorAll('.cert-chip');
            Array.prototype.forEach.call(sekelompok, function (b) {
                b.classList.toggle('is-active', b === t);
                b.setAttribute('aria-pressed', b === t ? 'true' : 'false');
            });

            gambar();
        });

        Array.prototype.forEach.call(bar.querySelectorAll('.cert-chip'), function (b) {
            b.setAttribute('aria-pressed', b.classList.contains('is-active') ? 'true' : 'false');
        });
    }

    gambar();

    // ---- jendela perbesar ----
    var box = document.querySelector('#cert-box');
    var boxImg = box.querySelector('.cert-box__img');
    var boxCap = box.querySelector('.cert-box__cap');
    var pemicuTerakhir = null;

    function buka(tombol) {
        pemicuTerakhir = tombol;
        boxImg.src = tombol.getAttribute('data-full');
        boxImg.alt = tombol.getAttribute('data-judul') + ' certificate';
        boxCap.innerHTML = '<b>' + tombol.getAttribute('data-judul') + '</b><br>' +
                           tombol.getAttribute('data-penerbit') + ' &middot; ' +
                           tombol.getAttribute('data-tanggal');
        box.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        box.querySelector('.cert-box__close').focus();
    }

    function tutup() {
        box.classList.remove('is-open');
        document.body.style.overflow = '';
        boxImg.removeAttribute('src');
        if (pemicuTerakhir) pemicuTerakhir.focus();
    }

    wadah.addEventListener('click', function (e) {
        var t = e.target.closest('.cert-card');
        if (t) buka(t);
    });

    box.addEventListener('click', function (e) {
        // klik latar atau tombol tutup
        if (e.target === box || e.target.closest('.cert-box__close')) tutup();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && box.classList.contains('is-open')) tutup();
    });
})();

// ============================================================
// NAVIGASI AKTIF + TOMBOL KEMBALI KE ATAS
// ============================================================
(function () {
    // ---------- 1) Menandai section yang sedang dibuka ----------
    var tautan = document.querySelectorAll('#nav-menu a[href^="#"]');
    var peta = {}, adaSection = false;
    Array.prototype.forEach.call(tautan, function (a) {
        var id = a.getAttribute('href').slice(1);
        var sec = id && document.getElementById(id);
        if (sec) { peta[id] = a; adaSection = true; }
    });

    if (adaSection && 'IntersectionObserver' in window) {
        function bersihkan() {
            Array.prototype.forEach.call(tautan, function (a) { a.classList.remove('is-active'); });
        }
        // Pita setebal 1 baris tepat di tengah layar: hanya section yang
        // sedang melintasi tengah yang dianggap aktif, jadi tidak pernah
        // ada dua penanda menyala bersamaan.
        var pengamat = new IntersectionObserver(function (entri) {
            entri.forEach(function (e) {
                if (e.isIntersecting) {
                    bersihkan();
                    var a = peta[e.target.id];
                    if (a) a.classList.add('is-active');
                }
            });
        }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });

        Object.keys(peta).forEach(function (id) {
            pengamat.observe(document.getElementById(id));
        });
    }

    // ---------- 2) Tombol kembali ke atas ----------
    var tombol = document.querySelector('#ke-atas');
    if (tombol) {
        // Perilaku sembunyi-muncul hanya aktif kalau JavaScript berjalan;
        // tanpa JS tombolnya tetap tampil dan tetap berfungsi sebagai anchor.
        document.documentElement.classList.add('js-atas');

        var AMBANG = 600, tampil = false, menunggu = false;

        function periksa() {
            var perlu = window.scrollY > AMBANG;
            if (perlu !== tampil) {
                tampil = perlu;
                tombol.classList.toggle('terlihat', perlu);
            }
            menunggu = false;
        }

        window.addEventListener('scroll', function () {
            if (!menunggu) { menunggu = true; requestAnimationFrame(periksa); }
        }, { passive: true });

        periksa();
    }
})();

// ============================================================
// KARTU AKSES: MIRING MENGIKUTI KURSOR
// ============================================================
(function () {
    var bungkus = document.querySelector('#idc');
    if (!bungkus) return;

    var kartu = bungkus.querySelector('.idc__in');
    if (!kartu) return;

    // Hormati pengaturan sistem: kalau pengguna minta animasi dikurangi,
    // kartunya dibiarkan diam saja.
    var kurangiGerak = window.matchMedia &&
                       window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (kurangiGerak) return;

    var MIRING = 11;          // derajat maksimal
    var menunggu = false;
    var x = 0, y = 0;

    function terapkan() {
        menunggu = false;
        // x dan y bernilai -0.5 .. 0.5 relatif tengah kartu
        kartu.style.setProperty('--ry', (x * MIRING * 2).toFixed(2) + 'deg');
        kartu.style.setProperty('--rx', (-y * MIRING * 2).toFixed(2) + 'deg');
        kartu.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%');
        kartu.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
    }

    bungkus.addEventListener('pointermove', function (e) {
        var k = kartu.getBoundingClientRect();
        x = (e.clientX - k.left) / k.width - 0.5;
        y = (e.clientY - k.top) / k.height - 0.5;
        bungkus.classList.add('is-aktif');
        kartu.classList.remove('is-pulang');
        if (!menunggu) { menunggu = true; requestAnimationFrame(terapkan); }
    });

    function pulang() {
        bungkus.classList.remove('is-aktif');
        kartu.classList.add('is-pulang');
        kartu.style.setProperty('--rx', '0deg');
        kartu.style.setProperty('--ry', '0deg');
    }

    bungkus.addEventListener('pointerleave', pulang);
    bungkus.addEventListener('pointercancel', pulang);
    // Di layar sentuh tidak ada pointerleave saat jari diangkat.
    bungkus.addEventListener('pointerup', pulang);
})();

// ============================================================
// TOMBOL CV: PILIHAN BAHASA
// "Download CV" terbelah jadi ID / EN / x di tempat yang sama, dan utuh lagi
// setelah salah satunya dipilih, dibatalkan dengan x atau Escape, diketuk di
// luar, atau saat fokus keyboard pindah. Unduhannya sendiri tetap tautan biasa.
// Gaya dan transisi glitch-nya di blok 40 src/cyberpunk.css.
// ============================================================
(function () {
    // Pilihan muncul tepat di bawah kursor. Tanpa jeda ini, klik ganda pada
    // tombolnya langsung mengunduh salah satu CV, dan klik ganda pada
    // pilihannya langsung membuka tombolnya lagi.
    var JEDA_KLIK_GANDA = 400;   // ms

    document.querySelectorAll('.cv').forEach(function (cv) {
        var tombol = cv.querySelector('.cv-tombol');
        var pilihan = cv.querySelector('.cv-pilihan');
        var diubahPada = -JEDA_KLIK_GANDA;

        function terbuka() { return cv.classList.contains('is-buka'); }

        // detail 0 = klik dari keyboard atau pembaca layar, bukan klik ganda.
        function terlaluCepat(e) {
            return e.detail > 0 && performance.now() - diubahPada < JEDA_KLIK_GANDA;
        }

        function atur(buka) {
            var fokusDiDalam = cv.contains(document.activeElement);
            cv.classList.toggle('is-buka', buka);
            // Hanya setelah pernah dibuka, supaya glitch menutup tidak ikut
            // terputar saat halaman baru dimuat.
            cv.classList.toggle('is-tutup', !buka);
            tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
            diubahPada = performance.now();
            // Yang tadinya difokus kini tersembunyi; pindahkan supaya pengguna
            // keyboard tidak terlempar ke awal halaman.
            if (buka) pilihan.querySelector('a').focus({ preventScroll: true });
            else if (fokusDiDalam) tombol.focus({ preventScroll: true });
        }

        tombol.addEventListener('click', function (e) {
            if (!terlaluCepat(e)) atur(true);
        });

        pilihan.addEventListener('click', function (e) {
            if (!e.target.closest('a, .cv-batal')) return;
            if (terlaluCepat(e)) { e.preventDefault(); return; }
            atur(false);
        });

        // Enter yang ditahan jangan sampai membuka lalu langsung mengunduh.
        cv.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && e.repeat) e.preventDefault();
        });

        // Di document, bukan di cv: setelah klik ganda fokusnya bisa di luar.
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && terbuka()) atur(false);
        });

        cv.addEventListener('focusout', function (e) {
            if (terbuka() && e.relatedTarget && !cv.contains(e.relatedTarget)) atur(false);
        });

        document.addEventListener('pointerdown', function (e) {
            if (terbuka() && !cv.contains(e.target)) atur(false);
        });
    });

    document.documentElement.classList.add('js-cv');
})();

// ============================================================
// POSISI SCROLL SETELAH REFRESH
// Pemulihan bawaan browser dimatikan di <head> (scrollRestoration = 'manual')
// karena tidak bisa diandalkan di halaman ini: terukur, refresh dari section
// Certificate ke bawah sering kembali ke paling atas. Gantinya: saat halaman
// ditinggalkan, simpan section yang sedang di tepi atas layar beserta jaraknya,
// lalu setelah refresh (atau kembali lewat Back) gulir ke sana lagi. Disimpan
// per section, bukan angka piksel mentah, supaya tetap tepat walau tinggi
// bagian di atasnya berubah. Terjadi di balik layar pembuka, jadi tidak
// terlihat melompat.
// ============================================================
(function () {
    var KUNCI = 'naw-posisi';
    var root = document.documentElement;

    // Section terakhir yang tepi atasnya sudah melewati tepi atas layar.
    function sectionDiAtas() {
        var semua = document.querySelectorAll('section[id]'), pilih = null;
        for (var i = 0; i < semua.length; i++) {
            if (semua[i].getBoundingClientRect().top <= 1) pilih = semua[i];
        }
        return pilih;
    }

    window.addEventListener('pagehide', function () {
        try {
            var sec = sectionDiAtas();
            sessionStorage.setItem(KUNCI, JSON.stringify({
                alamat: location.pathname,
                id: sec ? sec.id : '',
                jarak: sec ? Math.round(-sec.getBoundingClientRect().top) : 0,
                y: Math.round(window.pageYOffset)
            }));
        } catch (e) {}
    });

    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var jenis = nav ? nav.type :
        (performance.navigation && ['navigate', 'reload', 'back_forward'][performance.navigation.type]);
    if (jenis !== 'reload' && jenis !== 'back_forward') return;

    var simpanan = null;
    try { simpanan = JSON.parse(sessionStorage.getItem(KUNCI)); } catch (e) {}
    if (!simpanan || simpanan.alamat !== location.pathname) return;

    // Begitu pengunjung bergerak sendiri (roda, sentuh, tombol, klik termasuk
    // scrollbar dan menu), jangan ditarik balik. Batas waktu menjaga kasus
    // 'load' yang telat karena gambar luar lambat: tanpa ini, pengunjung yang
    // sudah menggulir lewat cara lain bisa dilempar balik belasan detik kemudian.
    var BATAS_WAKTU = 4000;   // ms sejak navigasi dimulai
    var dibatalkan = false;
    function batal() { dibatalkan = true; }
    ['wheel', 'touchmove', 'keydown', 'pointerdown', 'mousedown'].forEach(function (p) {
        window.addEventListener(p, batal, { passive: true, capture: true, once: true });
    });

    function pulihkan() {
        if (dibatalkan || performance.now() > BATAS_WAKTU) return;
        var sec = simpanan.id && document.getElementById(simpanan.id);
        var y = sec ? sec.getBoundingClientRect().top + window.pageYOffset + simpanan.jarak : simpanan.y;
        var semula = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';   // <html> memakai scroll-smooth; pemulihan harus instan
        window.scrollTo(0, Math.round(y));
        root.style.scrollBehavior = semula;
    }

    // Dijalankan di DOMContentLoaded lalu diulang di load: lompatan ke #hash
    // bawaan browser dan gambar yang baru termuat bisa menggeser posisinya.
    document.addEventListener('DOMContentLoaded', pulihkan);
    window.addEventListener('load', pulihkan);
})();
