// ===== STORAGE KEYS =====
const K = {
  bookings: "lch_bookings",
  rooms:    "lch_rooms",
  reviews:  "lch_reviews",
  activities:"lch_activities",
  gallery:  "lch_gallery",
  settings: "lch_settings"
};

function ld(k)    { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }
function ldO(k,d) { try { return JSON.parse(localStorage.getItem(k)) || d; }  catch { return d; } }
function sv(k,v)  { localStorage.setItem(k, JSON.stringify(v)); }
function uid()    { return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

// ===== SEED DEFAULT ROOMS =====
function ensureRooms() {
  if (!ld(K.rooms).length) {
    sv(K.rooms, [
      {id:"r1", name:"Dormitorio A — 4 Lugares", type:"dorm",    capacity:4, price:3500,  floor:"1 Andar",  status:"available", desc:"Dormitorio misto 4 camas."},
      {id:"r2", name:"Dormitorio B — 6 Lugares", type:"dorm",    capacity:6, price:2800,  floor:"1 Andar",  status:"available", desc:"Dormitorio misto 6 camas."},
      {id:"r3", name:"Dormitorio Feminino",       type:"dorm",    capacity:8, price:2500,  floor:"2 Andar",  status:"available", desc:"Exclusivo para mulheres."},
      {id:"r4", name:"Quarto Single 01",          type:"private", capacity:1, price:8500,  floor:"2 Andar",  status:"available", desc:"Quarto privado individual."},
      {id:"r5", name:"Quarto Double 01",          type:"private", capacity:2, price:12000, floor:"2 Andar",  status:"available", desc:"Quarto de casal."},
      {id:"r6", name:"Suite Vista Mar",           type:"suite",   capacity:2, price:18000, floor:"3 Andar",  status:"available", desc:"Suite com varanda e vista."},
    ]);
  }
}

// ===== HERO SLIDER =====
let slideIdx = 0;
function goSlide(n) {
  document.querySelectorAll(".hero-slide")[slideIdx].classList.remove("active");
  document.querySelectorAll(".hero-dot")[slideIdx].classList.remove("active");
  slideIdx = n;
  document.querySelectorAll(".hero-slide")[slideIdx].classList.add("active");
  document.querySelectorAll(".hero-dot")[slideIdx].classList.add("active");
}
setInterval(() => goSlide((slideIdx + 1) % 3), 5000);

// ===== NAVBAR SCROLL =====
window.addEventListener("scroll", () => {
  document.getElementById("navbar").classList.toggle("scrolled", window.scrollY > 60);
});

// ===== MOBILE NAV =====
function openMobileNav() {
  const n = document.getElementById("mobileNav");
  n.style.display = "flex";
  requestAnimationFrame(() => n.classList.add("open"));
}
function closeMobileNav() {
  const n = document.getElementById("mobileNav");
  n.classList.remove("open");
  setTimeout(() => { n.style.display = "none"; }, 320);
}

// ===== LANGUAGE =====
let lang = "pt";
function setLang(l) {
  lang = l;
  document.querySelectorAll("[data-pt]").forEach(el => {
    const v = el.getAttribute("data-" + l);
    if (v !== null) el.textContent = v;
  });
  document.querySelectorAll("option[data-pt]").forEach(el => {
    const v = el.getAttribute("data-" + l);
    if (v !== null) el.textContent = v;
  });
  document.querySelectorAll(".lang-btn").forEach(b =>
    b.classList.toggle("active", b.textContent.toLowerCase() === l)
  );
  document.documentElement.lang = l;
}

// ===== ROOM TABS =====
function switchTab(id) {
  document.querySelectorAll(".room-tab").forEach((t, i) =>
    t.classList.toggle("active", ["dorms","privates"][i] === id)
  );
  document.querySelectorAll(".room-panel").forEach(p =>
    p.classList.toggle("active", p.id === "panel-" + id)
  );
}

// ===== RENDER ROOMS =====
const ROOM_IMGS = {
  dorm:    ["https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1568495248636-6432b97bd949?w=600&auto=format&fit=crop"],
  private: ["https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&auto=format&fit=crop"],
  suite:   ["https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&auto=format&fit=crop"]
};

function roomCard(r, i) {
  const imgs = r.type === "dorm" ? ROOM_IMGS.dorm : r.type === "suite" ? ROOM_IMGS.suite : ROOM_IMGS.private;
  const img  = imgs[i % imgs.length];
  const lbl  = r.type === "dorm" ? "Dormitorio Partilhado" : r.type === "suite" ? "Suite" : "Quarto Privado";
  return `<div class="col-lg-4 col-md-6 reveal">
    <div class="room-card">
      <img src="${img}" alt="${r.name}" loading="lazy">
      <div class="room-card-body">
        <p class="room-type">${lbl}</p>
        <h3 class="room-name">${r.name}</h3>
        <div class="room-features">
          <span class="room-feature">WiFi</span>
          <span class="room-feature">${r.capacity} cama(s)</span>
          <span class="room-feature">${r.floor || ""}</span>
          <span class="room-feature">${r.status === "available" ? "Disponivel" : "Indisponivel"}</span>
        </div>
        <div class="room-price">
          <span class="price-amount">${(r.price || 0).toLocaleString("pt-PT")}</span>
          <span class="price-period">KZ / noite</span>
        </div>
        <a href="#reservas" class="btn-outline-gold" style="font-size:.72rem;padding:.52rem 1.2rem;"
           onclick="document.getElementById('bRoom').value='${r.id}';document.getElementById('bRoom').dispatchEvent(new Event('change'))">
           Reservar
        </a>
      </div>
    </div>
  </div>`;
}

function renderRooms() {
  ensureRooms();
  const rooms    = ld(K.rooms);
  const dorms    = rooms.filter(r => r.type === "dorm"    && r.status !== "maintenance");
  const privates = rooms.filter(r => r.type !== "dorm"    && r.status !== "maintenance");
  const dc = document.getElementById("dormsContainer");
  const pc = document.getElementById("privatesContainer");
  if (dc) dc.innerHTML = dorms.length
    ? dorms.map(roomCard).join("")
    : '<div class="col-12" style="padding:2rem;text-align:center;color:var(--muted)">Sem disponibilidade no momento.</div>';
  if (pc) pc.innerHTML = privates.length
    ? privates.map(roomCard).join("")
    : '<div class="col-12" style="padding:2rem;text-align:center;color:var(--muted)">Sem disponibilidade no momento.</div>';
  populateRoomSelect();
  reObserve();
}

function populateRoomSelect() {
  const sel = document.getElementById("bRoom");
  if (!sel) return;
  const avail = ld(K.rooms).filter(r => r.status === "available");
  sel.innerHTML = `<option value="">Selecionar...</option>` +
    avail.map(r => `<option value="${r.id}">${r.name} — ${(r.price||0).toLocaleString("pt-PT")} KZ/noite</option>`).join("");
}

// ===== RENDER REVIEWS =====
function renderReviews() {
  const container = document.getElementById("reviewsContainer");
  if (!container) return;
  const reviews = ld(K.reviews).filter(r => r.status === "published");

  const defaults = [
    { name:"Tiago Ferreira", origin:"Lisboa, Portugal", stars:5, text:"Um lugar incrivel! A equipa e super simpatica, o hostel e limpo e bem localizado. Recomendo a todos.", img:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&face" },
    { name:"Maria Santos",   origin:"Sao Paulo, Brasil", stars:5, text:"Fiquei 5 noites e adorei cada momento. O lounge e perfeito para conhecer outros viajantes.", img:"https://images.unsplash.com/photo-1494790108755-2616b612b786?w=80&auto=format&fit=crop&face" },
    { name:"James Okafor",   origin:"Lagos, Nigeria",    stars:4, text:"Excelente custo-beneficio. Dormitorio limpo, WiFi rapido e localizacao central.", img:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&auto=format&fit=crop&face" },
  ];

  const list = reviews.length ? reviews.slice(0, 3) : defaults;

  container.innerHTML = list.map((r, i) => {
    const stars = "★".repeat(r.stars || 5) + "☆".repeat(5 - (r.stars || 5));
    const avatarHtml = r.img
      ? `<img src="${r.img}" class="review-avatar" alt="${r.name}">`
      : `<div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--gold2));display:flex;align-items:center;justify-content:center;font-weight:700;color:#000;font-size:.85rem;flex-shrink:0;">${(r.name||"?")[0].toUpperCase()}</div>`;
    return `<div class="col-lg-4 col-md-6 reveal" style="transition-delay:${i*0.1}s">
      <div class="review-card">
        <div class="review-stars">${stars}</div>
        <p class="review-text">"${r.text}"</p>
        <div class="review-author">
          ${avatarHtml}
          <div>
            <div class="review-name">${r.name}</div>
            <div class="review-origin">${r.origin || ""}</div>
          </div>
        </div>
      </div>
    </div>`;
  }).join("");
  reObserve();
}

// ===== APPLY SETTINGS FROM ADMIN =====
function applySettings() {
  const s = ldO(K.settings, {
    name:    "Luanda City Hostel",
    phone:   "+244 923 000 222",
    email:   "info@luandacityhostel.com",
    hours:   "08:00 - 22:00",
    address: "Rua da Jaco, Luanda, Angola"
  });
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("nameDisplay",    s.name    || "Luanda City Hostel");
  set("addressDisplay", s.address || "Rua da Jaco, Luanda, Angola");
  set("hoursDisplay",   s.hours   || "08:00 - 22:00");
  set("hoursDisplay2",  s.hours   || "08:00 - 22:00");
  const ph  = document.getElementById("phoneDisplay");
  const ph2 = document.getElementById("phoneDisplay2");
  const em  = document.getElementById("emailDisplay");
  const em2 = document.getElementById("emailDisplay2");
  if (ph)  { ph.textContent  = s.phone || "+244 923 000 222"; ph.href  = "tel:"    + (s.phone || "").replace(/\s/g, ""); }
  if (ph2) { ph2.textContent = s.phone || "+244 923 000 222"; ph2.href = "tel:"    + (s.phone || "").replace(/\s/g, ""); }
  if (em)  { em.textContent  = s.email || "info@luandacityhostel.com"; em.href  = "mailto:" + (s.email || ""); }
  if (em2) { em2.textContent = s.email || "info@luandacityhostel.com"; em2.href = "mailto:" + (s.email || ""); }
}

// ===== BOOKING SUBMIT =====
function submitBooking() {
  const name    = document.getElementById("bName").value.trim();
  const email   = document.getElementById("bEmail").value.trim();
  const checkin = document.getElementById("bCheckin").value;
  const checkout= document.getElementById("bCheckout").value;
  const room    = document.getElementById("bRoom").value;
  const fb      = document.getElementById("bookingFeedback");

  if (!name || !email || !checkin || !checkout || !room) {
    fb.style.display    = "block";
    fb.style.background = "rgba(192,57,43,.08)";
    fb.style.border     = "1px solid #e74c3c";
    fb.style.color      = "#e74c3c";
    fb.textContent      = lang === "pt" ? "Por favor preenche todos os campos obrigatorios." : "Please fill in all required fields.";
    return;
  }
  if (checkin >= checkout) {
    fb.style.display    = "block";
    fb.style.background = "rgba(192,57,43,.08)";
    fb.style.border     = "1px solid #e74c3c";
    fb.style.color      = "#e74c3c";
    fb.textContent      = lang === "pt" ? "A data de check-out deve ser posterior ao check-in." : "Check-out must be after check-in.";
    return;
  }

  const rooms = ld(K.rooms);
  const rm    = rooms.find(r => r.id === room);
  const nights = Math.max(1, Math.round((new Date(checkout) - new Date(checkin)) / 864e5));
  const value  = rm ? (rm.price * nights) : 0;

  const booking = {
    id:          uid(),
    guestName:   name,
    guestEmail:  email,
    guestPhone:  "",
    guestCountry:"",
    checkin, checkout, room,
    guests:      parseInt(document.getElementById("bGuests").value) || 1,
    status:      "pending",
    value,
    notes:       document.getElementById("bNotes").value,
    createdAt:   Date.now(),
    source:      "website"
  };

  const list = ld(K.bookings);
  list.push(booking);
  sv(K.bookings, list);

  fb.style.display    = "block";
  fb.style.background = "rgba(201,168,76,.08)";
  fb.style.border     = "1px solid var(--gold)";
  fb.style.color      = "var(--gold)";
  fb.textContent      = (lang === "pt"
    ? "Reserva enviada com sucesso! Confirmacao para: "
    : "Booking sent successfully! Confirmation to: ") + email;

  ["bName","bEmail","bCheckin","bCheckout","bNotes"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  document.getElementById("bRoom").value = "";
  document.getElementById("bGuests").value = "1";

  showToast(
    lang === "pt" ? "Reserva recebida! Em breve sera contactado." : "Booking received! You will be contacted soon.",
    "success"
  );
}

// ===== TOAST =====
function showToast(msg, type) {
  const div = document.createElement("div");
  div.className = "site-toast";
  div.style.borderLeftColor = type === "error" ? "#e74c3c" : "var(--gold)";
  div.innerHTML = `<i class="bi bi-${type === "error" ? "x-circle" : "check-circle"}" style="color:${type==="error"?"#e74c3c":"var(--gold)"}"></i><span>${msg}</span>`;
  document.getElementById("siteToastStack").appendChild(div);
  setTimeout(() => div.remove(), 4500);
}

// ===== GALLERY LIGHTBOX =====
function initGallery() {
  document.querySelectorAll(".gallery-item").forEach(item => {
    item.addEventListener("click", () => {
      document.getElementById("lbImg").src = item.querySelector("img").src;
      document.getElementById("lightbox").classList.add("open");
    });
  });
}
function closeLightbox() {
  document.getElementById("lightbox").classList.remove("open");
}
document.getElementById("lightbox").addEventListener("click", e => {
  if (e.target === document.getElementById("lightbox")) closeLightbox();
});

// ===== SCROLL REVEAL =====
const revObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
}, { threshold: 0.1 });

function reObserve() {
  document.querySelectorAll(".reveal:not(.visible)").forEach(el => revObserver.observe(el));
}

// ===== LISTEN FOR ADMIN CHANGES =====
window.addEventListener("storage", e => {
  if (e.key === K.rooms)    { renderRooms(); }
  if (e.key === K.reviews)  { renderReviews(); }
  if (e.key === K.settings) { applySettings(); }
});

// ===== INIT =====
(function init() {
  ensureRooms();
  applySettings();
  renderRooms();
  renderReviews();
  initGallery();
  reObserve();

  const today = new Date().toISOString().split("T")[0];
  const ci = document.getElementById("bCheckin");
  const co = document.getElementById("bCheckout");
  if (ci) ci.min = today;
  if (co) co.min = today;
})();