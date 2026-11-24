// ===== CONFIGURACIÓN: cambiar por los datos reales del cliente =====
// Formato Argentina: 549 + código de área sin 0 + número sin 15 (ej: 549 3487 123456)
const WHATSAPP = "5493487536972"; // número de WhatsApp del cliente
// ====================================================================

const wa = (texto) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

document.getElementById("wa-directo").href = wa(
  "Hola Green Life, quiero hacer una consulta.",
);
document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = wa(a.dataset.wa);
  a.target = "_blank";
  a.rel = "noopener";
});
// Enlaces con la clase wa-link (botón del menú y "Consultar →" de cada producto)
document.querySelectorAll(".wa-link").forEach((a) => {
  a.href = wa(a.dataset.msg || "Hola Green Life, quiero hacer una consulta.");
  a.target = "_blank";
  a.rel = "noopener";
});

// ===== TAMAÑOS DE LAS FOTOS DE PRODUCTOS: se cambian acá y valen para todas =====
// Es el ancho aproximado que ocupa cada foto según la pantalla.
// Tiene que coincidir con las columnas de .grilla en styles.css
const SIZES_PRODUCTOS =
  "(max-width: 700px) 92vw, (max-width: 900px) 46vw, 360px";
// ================================================================================

document.querySelectorAll(".card .foto img").forEach((img) => {
  img.sizes = SIZES_PRODUCTOS;
});
// Menú del celular (botón ☰)
const burger = document.querySelector(".burger");
const menu = document.getElementById("menu");
burger.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  burger.setAttribute("aria-expanded", abierto);
  burger.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("abierto");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menú");
  }),
);

// Galerías de fotos de las tarjetas (puntos o clic en la foto)
document.querySelectorAll("[data-galeria]").forEach((g) => {
  const imgs = [...g.querySelectorAll("img")];
  const dots = [...g.querySelectorAll(".puntos button")];
  const ir = (n) => {
    imgs.forEach((im, k) => im.classList.toggle("activa", k === n));
    dots.forEach((d, k) => d.setAttribute("aria-current", k === n));
  };
  dots.forEach((d, k) =>
    d.addEventListener("click", (e) => {
      e.stopPropagation();
      ir(k);
    }),
  );
  g.addEventListener("click", () =>
    ir(
      (imgs.findIndex((i) => i.classList.contains("activa")) + 1) % imgs.length,
    ),
  );
});
document.getElementById("anio").textContent = new Date().getFullYear();

// Aparición suave de las secciones al hacer scroll
document.documentElement.classList.add("js");
const io = new IntersectionObserver(
  (items) => {
    items.forEach((i) => {
      if (i.isIntersecting) {
        i.target.classList.add("ver");
        io.unobserve(i.target);
      }
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".rv").forEach((el) => io.observe(el));

//REPETICION DE CINTA DE IMAGENES
document.querySelectorAll(".cinta").forEach((cinta) => {
  const pista = cinta.querySelector(".cinta__pista");
  const grupo = pista.querySelector(".cinta__grupo");
  const original = grupo.innerHTML;

  // Llenar el grupo hasta que sea más ancho que la pantalla
  while (grupo.scrollWidth < window.innerWidth) {
    grupo.insertAdjacentHTML("beforeend", original);
  }

  // Copia exacta para el loop
  pista.appendChild(grupo.cloneNode(true));
});

// Carrusel de plantas madres: foto central destacada, flechas, autoplay y contador
document.querySelectorAll(".carrusel").forEach((c) => {
  const pista = c.querySelector(".carrusel__pista");
  const items = [...pista.children];
  const panel = c.closest(".madres");
  const prev = panel.querySelector(".prev");
  const next = panel.querySelector(".next");
  const cuenta = panel.querySelector(".carrusel__cuenta b");
  const barra = panel.querySelector(".carrusel__barra span");
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAUSA_TRAS_USO = 6000; // ms sin autoplay después de que el usuario toca algo
  const CADA = 4500; // ms entre fotos en el autoplay
  let actual = 0,
    ultimoUso = 0,
    bloqueo = 0,
    visible = false,
    raf;

  const marcar = (n) => {
    actual = n;
    items.forEach((it, k) => it.classList.toggle("activa", k === n));
    cuenta.textContent = String(n + 1).padStart(2, "0");
    barra.style.width = ((n + 1) / items.length) * 100 + "%";
  };
  const ir = (n) => {
    n = (n + items.length) % items.length;
    const it = items[n];
    bloqueo = Date.now() + 700; // evita parpadeos del contador mientras se desplaza
    pista.scrollTo({
      left: it.offsetLeft + it.offsetWidth / 2 - pista.clientWidth / 2,
      behavior: reducido ? "auto" : "smooth",
    });
    marcar(n);
  };
  const masCercano = () => {
    const centro = pista.scrollLeft + pista.clientWidth / 2;
    let mejor = 0,
      dist = Infinity;
    items.forEach((it, k) => {
      const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - centro);
      if (d < dist) {
        dist = d;
        mejor = k;
      }
    });
    return mejor;
  };
  const uso = () => {
    ultimoUso = Date.now();
  };

  pista.addEventListener(
    "scroll",
    () => {
      if (Date.now() < bloqueo) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const n = masCercano();
        if (n !== actual) marcar(n);
      });
    },
    { passive: true },
  );

  items.forEach((it, k) =>
    it.addEventListener("click", () => {
      uso();
      ir(k);
    }),
  );
  prev.addEventListener("click", () => {
    uso();
    ir(actual - 1);
  });
  next.addEventListener("click", () => {
    uso();
    ir(actual + 1);
  });
  ["pointerdown", "wheel", "keydown"].forEach((e) =>
    pista.addEventListener(e, uso, { passive: true }),
  );
  window.addEventListener("resize", () => ir(actual));

  new IntersectionObserver(
    (e) => {
      visible = e[0].isIntersecting;
    },
    { threshold: 0.3 },
  ).observe(panel);
  if (!reducido) {
    setInterval(() => {
      if (!visible || document.hidden) return;
      if (panel.matches(":hover, :focus-within")) return;
      if (Date.now() - ultimoUso < PAUSA_TRAS_USO) return;
      ir(actual + 1);
    }, CADA);
  }
  marcar(0);
});

// Envío del formulario sin recargar la página
const form = document.getElementById("consulta");
const estado = document.getElementById("estado");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  estado.className = "estado";
  estado.textContent = "Enviando…";
  const datos = new FormData(form);
  const intereses = datos.getAll("interes").join(", ");
  datos.delete("interes");
  datos.append("interes", intereses || "Sin especificar");
  try {
    const r = await fetch(form.action, { method: "POST", body: datos });
    const j = await r.json();
    if (j.success) {
      estado.className = "estado ok";
      estado.textContent =
        "¡Gracias! Recibimos tu consulta y te respondemos pronto. Mientras tanto, seguinos en Instagram para ver trabajos nuevos.";
      form.reset();
    } else {
      throw new Error(j.message);
    }
  } catch (err) {
    estado.className = "estado error";
    estado.textContent =
      "No pudimos enviar el formulario. Probá de nuevo o escribinos por WhatsApp.";
  }
});
