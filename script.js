// Atlantic City - Script (estable y sin choques)

document.addEventListener("DOMContentLoaded", () => {
  // ===============================
  // 1) Guard de sesión (solo páginas privadas)
  // ===============================
  const logged = localStorage.getItem("ac_logged") === "1";
  const currentPage = ((window.location.pathname.split("/").pop() || "index.html") + "").toLowerCase();

  // Páginas públicas: se pueden abrir sin login
  const publicPages = ["index.html", "login.html", "sobre-nosotros.html"];

  // Si no hay sesión y no es página pública, manda a login
  if (!logged && !publicPages.includes(currentPage)) {
    window.location.href = "./login.html";
    return;
  }

  // ===============================
  // 2) Modales Login / Registro (si existen en la página)
  // ===============================
  const loginModal = document.getElementById("loginModal");
  const registerModal = document.getElementById("registerModal");

  window.closeModals = function () {
    if (loginModal) loginModal.classList.remove("active");
    if (registerModal) registerModal.classList.remove("active");
  };

  window.openLogin = function () {
    window.closeModals();
    if (loginModal) loginModal.classList.add("active");
  };

  window.openRegister = function () {
    window.closeModals();
    if (registerModal) registerModal.classList.add("active");
  };

  // Cerrar al clickear fuera
  window.addEventListener("click", (e) => {
    if (loginModal && e.target === loginModal) window.closeModals();
    if (registerModal && e.target === registerModal) window.closeModals();
  });

  // Cerrar con ESC
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") window.closeModals();
  });

  // ===============================
// 3) Login / Registro (con backend /api)
// ===============================
const loginForm = document.getElementById("loginForm");
const loginMsg = document.getElementById("loginMsg");

// LOGIN FORM (login.html)
if (loginForm) {
  if (logged && loginMsg) {
    loginMsg.textContent =
      "Sesión activa. Puedes entrar de nuevo si deseas cambiar de cuenta.";
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const user = document.getElementById("loginUser")?.value.trim();
    const pass = document.getElementById("loginPass")?.value.trim();

    if (loginMsg) loginMsg.textContent = "";

    if (!user || !pass) {
      if (loginMsg) loginMsg.textContent = "Completa usuario y contraseña";
      return;
    }

    try {
      const resp = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, pass }),
      });

      const data = await resp.json();

      if (data.ok) {
        localStorage.setItem("ac_logged", "1");
        localStorage.setItem("ac_user", JSON.stringify(data.user));
        if (loginMsg) loginMsg.textContent = "✅ Entrando...";
        window.location.href = "./index.html";
      } else {
        if (loginMsg) {
          loginMsg.textContent =
            "❌ " + (data.msg || "Usuario o contraseña incorrectos");
        }
      }
    } catch (err) {
      if (loginMsg) loginMsg.textContent = "❌ Error de conexión con el servidor";
    }
  });
}

// ===============================
// 3.1) Registro dentro de login.html
// ===============================
const registerInline = document.getElementById("registerInline");
const btnShowRegister = document.getElementById("loginRegisterBtn");
const registerForm = document.getElementById("registerForm");
const registerMsg = document.getElementById("registerMsg");

function showRegister() {
  if (registerInline) registerInline.hidden = false;
  if (registerInline)
    registerInline.scrollIntoView({ behavior: "smooth", block: "start" });
}

function showLogin() {
  if (registerInline) registerInline.hidden = true;
  const top = document.querySelector(".login-card");
  if (top) top.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Para links "Crear cuenta" / "Inicia sesión"
window.showRegisterFromLogin = showRegister;
window.showLoginFromRegister = showLogin;

// Para el botón X del registro (tu HTML debe llamar a esto)
window.closeRegisterFromLogin = function () {
  showLogin();
};

if (btnShowRegister) btnShowRegister.addEventListener("click", showRegister);

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const user = document.getElementById("regUser")?.value.trim();
    const dni = document.getElementById("regDni")?.value.trim();
    const pass = document.getElementById("regPass")?.value.trim();
    const pass2 = document.getElementById("regPass2")?.value.trim();
    const termsOk = document.getElementById("regTerms")?.checked;

    if (registerMsg) registerMsg.textContent = "";

    if (!user || !dni || !pass || !pass2) {
      if (registerMsg) registerMsg.textContent = "Completa todos los campos";
      return;
    }
    if (!termsOk) {
      if (registerMsg) registerMsg.textContent = "Debes aceptar los términos";
      return;
    }
    if (pass !== pass2) {
      if (registerMsg) registerMsg.textContent = "Las claves no coinciden";
      return;
    }

    try {
      const resp = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, pass, dni }),
      });

      const data = await resp.json();

      if (data.ok) {
        // Autocompleta login
        const u = document.getElementById("loginUser");
        const p = document.getElementById("loginPass");
        if (u) u.value = user;
        if (p) p.value = pass;

        if (loginMsg)
          loginMsg.textContent = "✅ Cuenta creada. Ahora inicia sesión.";
        showLogin();
        registerForm.reset();
      } else {
        if (registerMsg) {
          registerMsg.textContent = "❌ " + (data.msg || "Error registrando");
        }
      }
    } catch (err) {
      if (registerMsg)
        registerMsg.textContent = "❌ Error de conexión con el servidor";
    }
  });
}

// ===============================
  // 4) Logout global
  // ===============================
  window.salir = function () {
    localStorage.removeItem("ac_logged");
    localStorage.removeItem("ac_user");
    window.location.href = "./login.html";
  };

  // ===============================
  // 5) SOPORTE (FAQ + filtro + WhatsApp + animaciones)
  // ===============================
  const faqSearch = document.querySelector(".support-search");
  const faqItems = Array.from(document.querySelectorAll("#faqList .faq-item"));

  if (faqSearch && faqItems.length) {
    faqSearch.addEventListener("input", () => {
      const q = faqSearch.value.trim().toLowerCase();
      faqItems.forEach((item) => {
        const text = item.innerText.toLowerCase();
        item.style.display = text.includes(q) ? "" : "none";
      });
    });
  }

  if (faqItems.length) {
    faqItems.forEach((d) => {
      d.addEventListener("toggle", () => {
        if (d.open) {
          faqItems.forEach((other) => {
            if (other !== d) other.open = false;
          });
        }
      });
    });
  }

  const supportFormEl = document.getElementById("supportForm");
  if (supportFormEl) {
    supportFormEl.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("supportName")?.value.trim();
      const email = document.getElementById("supportEmail")?.value.trim();
      const msg = document.getElementById("supportMsg")?.value.trim();

      if (!name || !email || !msg) return;

      const phone = "51999888777";
      const text =
        `Hola, necesito ayuda con Atlantic City.\n\n` +
        `Nombre: ${name}\n` +
        `Correo: ${email}\n` +
        `Mensaje: ${msg}`;

      const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank");

      supportFormEl.reset();
    });
  }

  const revealEls = document.querySelectorAll(".support-header, .support-card");
  if (revealEls.length) {
    revealEls.forEach((el) => el.classList.add("reveal"));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => io.observe(el));
  }

  // ===============================
  // 6) Carrusel Promociones
  // ===============================
  const promoTrack = document.getElementById("promoPromoCarousel");
  const leftBtn = document.querySelector(".promo-arrow.left");
  const rightBtn = document.querySelector(".promo-arrow.right");

  if (promoTrack && leftBtn && rightBtn) {
    function getStep() {
      const first = promoTrack.querySelector(".promo-card");
      if (!first) return 320;
      const styles = window.getComputedStyle(promoTrack);
      const gap = parseFloat(styles.getPropertyValue("gap")) || 0;
      return first.getBoundingClientRect().width + gap;
    }

    function updateButtons() {
      const maxScroll = promoTrack.scrollWidth - promoTrack.clientWidth;
      const x = promoTrack.scrollLeft;
      leftBtn.disabled = x <= 2;
      rightBtn.disabled = x >= maxScroll - 2;
    }

    leftBtn.addEventListener("click", (e) => {
      e.preventDefault();
      promoTrack.scrollBy({ left: -getStep(), behavior: "smooth" });
    });

    rightBtn.addEventListener("click", (e) => {
      e.preventDefault();
      promoTrack.scrollBy({ left: getStep(), behavior: "smooth" });
    });

    promoTrack.addEventListener("scroll", updateButtons);
    window.addEventListener("resize", updateButtons);
    updateButtons();
  }

  // ===============================
  // 7) Carrusel Juegos
  // ===============================
  (function () {
    const track = document.getElementById("gamesCarousel");
    const btnPrev = document.getElementById("gamesPrev");
    const btnNext = document.getElementById("gamesNext");

    if (!track || !btnPrev || !btnNext) return;

    function getStep() {
      const first = track.querySelector(".slot-item, .game-card");
      if (!first) return 300;

      const cardW = first.getBoundingClientRect().width;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.getPropertyValue("gap")) || 0;
      return (cardW + gap) * 3;
    }

    function updateButtons() {
      const maxScroll = track.scrollWidth - track.clientWidth;
      const x = track.scrollLeft;

      btnPrev.disabled = x <= 2;
      btnNext.disabled = x >= maxScroll - 2;
    }

    btnPrev.addEventListener("click", () => {
      track.scrollBy({ left: -getStep(), behavior: "smooth" });
    });

    btnNext.addEventListener("click", () => {
      track.scrollBy({ left: getStep(), behavior: "smooth" });
    });

    track.addEventListener("scroll", updateButtons);
    window.addEventListener("resize", updateButtons);

    updateButtons();
  })();
});