(function () {
  'use strict';

  // 1. Tahun semasa di footer
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Kesan bayangan header semasa skrol
  var header = document.getElementById('header');
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // 3. Menu mudah alih (mobile navigation)
  var menuToggle = document.getElementById('menu-toggle');
  var siteNav = document.getElementById('site-nav');

  function closeMenu() {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    siteNav.classList.remove('is-open');
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });
  }

  // 4. Penanda bahagian aktif pada navigasi
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var activeId = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  // 5. Pra-pilih topik pada borang apabila pengguna klik pautan perkhidmatan
  var topicSelect = document.getElementById('topik');
  document.querySelectorAll('[data-select-topic]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      if (!topicSelect) return;
      var targetTopic = trigger.getAttribute('data-select-topic');
      Array.prototype.forEach.call(topicSelect.options, function (option) {
        if (option.value === targetTopic) {
          topicSelect.value = option.value;
        }
      });
    });
  });

  // 6. Animasi muncul lembut semasa skrol
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // 7. Borang Hubungi -> simpan ke Google Sheets / Excel webhook & buka WhatsApp serentak
  var contactForm = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');

  function sendLeadToSpreadsheet(webhookUrl, payload) {
    if (!webhookUrl) return;

    var isGoogleAppsScript = webhookUrl.indexOf('script.google.com') !== -1;

    try {
      if (isGoogleAppsScript) {
        var formBody = new URLSearchParams();
        Object.keys(payload).forEach(function (key) {
          formBody.append(key, payload[key]);
        });

        fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          body: formBody
        }).catch(function () {});
      } else {
        fetch(webhookUrl, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(function () {});
      }
    } catch (_) {
      // Abaikan ralat rangkaian agar pautan WhatsApp tetap dibuka
    }
  }

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var nama = contactForm.nama.value.trim();
      var telefon = contactForm.telefon.value.trim();
      var lokasi = contactForm.lokasi.value.trim();
      var topik = contactForm.topik.value;
      var mesej = contactForm.mesej.value.trim();

      if (!nama || !telefon || !mesej) {
        formStatus.textContent = 'Sila lengkapkan ruangan Nama Penuh, No. WhatsApp/Telefon, dan Butiran Pertanyaan.';
        formStatus.classList.add('error');
        return;
      }

      formStatus.classList.remove('error');

      // 1) Hantar data serentak ke Google Sheets / Excel Online (jika webhook dikonfigurasi)
      var webhookUrl = (contactForm.getAttribute('data-sheet-webhook') || '').trim();
      if (webhookUrl) {
        sendLeadToSpreadsheet(webhookUrl, {
          tarikh: new Date().toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' }),
          nama: nama,
          telefon: telefon,
          lokasi: lokasi || '-',
          urusan: topik,
          butiran: mesej,
          sumber: window.location.href
        });
      }

      // 2) Buka WhatsApp serentak dalam klik yang sama (elak disekat popup blocker)
      var phoneNumber = (contactForm.getAttribute('data-whatsapp') || '60107715714').replace(/\D/g, '') || '60107715714';
      var textLines = [
        'Assalamualaikum & Salam Sejahtera Dr. Nik Mohd Izual (VPProperty — IQI ACE VP Group),',
        '',
        'Nama: ' + nama,
        'No. Telefon: ' + telefon,
        lokasi ? 'Lokasi / Negeri: ' + lokasi : null,
        'Urusan: ' + topik,
        'Butiran: ' + mesej
      ].filter(Boolean);

      var waUrl = 'https://wa.me/' + phoneNumber + '?text=' + encodeURIComponent(textLines.join('\n'));
      formStatus.textContent = webhookUrl
        ? 'Terima kasih! Rekod pertanyaan disimpan & membuka WhatsApp...'
        : 'Terima kasih! Membuka WhatsApp dengan maklumat pertanyaan anda...';
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      contactForm.reset();
    });
  }
})();
