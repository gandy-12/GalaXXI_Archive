(function () {
  "use strict";

  const API = "https://jtrhxphcjkczrdsquycp.supabase.co/rest/v1";
  const KEY = "sb_publishable_Y1m4gNHjiiS6SVwBVpfmng_NRA8uO_7";
  const root = document.getElementById("memoryWall");
  if (!root) return;

  const viewport = root.querySelector(".memory-viewport");
  const canvas = root.querySelector(".memory-canvas");
  const modal = root.querySelector(".memory-note-modal");
  const form = root.querySelector("#memoryNoteForm");
  const status = root.querySelector(".memory-note-status");
  const colors = ["vanilla", "strawberry", "sky", "pistachio", "lavender", "peach"];

  const rand = (min, max) => Math.round(min + Math.random() * (max - min));
  const shuffle = (items) => items.map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort).map((entry) => entry.item);

  async function loadPhotos() {
    const photos = [];

    // Legacy albums are the primary source. Ignore only empty placeholder paths.
    (Array.isArray(window.albums) ? window.albums : []).forEach((album) => {
      const sources = [...new Set([album.cover, ...(album.covers || [])].filter(Boolean))];
      sources.forEach((src) => {
        if (!src || /(?:^|\/)\.JPG$/i.test(src) || /(?:^|\/)undefined$/i.test(src)) return;
        photos.push({ src, title: album.title || "GalaXXI" });
      });
    });

    // Add published Supabase albums if available. A failure here must not hide legacy photos.
    try {
      const response = await fetch(API + "/archive_albums?select=id,title,cover_url,is_published&is_published=eq.true", {
        headers: { apikey: KEY, Authorization: "Bearer " + KEY }
      });
      if (response.ok) {
        const albums = await response.json();
        albums.forEach((album) => {
          if (album.cover_url && !/(?:^|\/)\.JPG$/i.test(album.cover_url)) {
            photos.push({ src: album.cover_url, title: album.title || "GalaXXI" });
          }
        });
      }
    } catch (error) {
      console.info("Memory Wall: memakai foto arsip lokal.", error);
    }

    const unique = [...new Map(photos.map((photo) => [photo.src, photo])).values()];
    return shuffle(unique).slice(0, 14);
  }

  function makePhoto(album, index) {
    const frame = document.createElement("figure");
    frame.className = "memory-photo";
    const img = document.createElement("img");
    img.loading = index < 6 ? "eager" : "lazy";
    img.src = album.src;
    img.alt = album.title;

    const caption = document.createElement("figcaption");
    caption.textContent = album.title;

    img.addEventListener("load", () => {
      const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const maxWidth = 330;
      const maxHeight = 245;
      let width = Math.min(maxWidth, maxHeight * ratio);
      let height = width / ratio;
      if (height > maxHeight) {
        height = maxHeight;
        width = height * ratio;
      }
      frame.style.width = (width + 26) + "px";
      img.style.width = width + "px";
      img.style.height = height + "px";
      img.style.objectFit = "contain";
    });

    img.addEventListener("error", () => {
      console.warn("Foto Memory Wall gagal dimuat:", album.src);
      frame.remove();
    });

    frame.append(img, caption);

    // Randomized wall positions, with a safe margin above the cream trim.
    const columns = 5;
    const col = index % columns;
    const row = Math.floor(index / columns);
    const baseX = 160 + col * 790;
    const baseY = 90 + row * 260;
    frame.style.left = (baseX + rand(-110, 110)) + "px";
    frame.style.top = (baseY + rand(-35, 65)) + "px";
    frame.style.setProperty("--tilt", rand(-4, 4) + "deg");
    return frame;
  }

  function makeNote(note, index) {
    const el = document.createElement("article");
    el.className = "memory-note memory-note-" + (colors.includes(note.color) ? note.color : "vanilla");
    const x = Number(note.position_x ?? (360 + (index % 6) * 620));
    const y = Number(note.position_y ?? (340 + Math.floor(index / 6) * 130));
    el.style.left = x + "px";
    el.style.top = Math.max(25, Math.min(760, y)) + "px";
    el.style.setProperty("--tilt", Number(note.rotation ?? rand(-5, 5)) + "deg");

    const pin = document.createElement("i");
    pin.className = "memory-note-pin";
    const message = document.createElement("div");
    message.textContent = note.message || "";
    el.append(pin, message);

    if (note.name) {
      const name = document.createElement("small");
      name.textContent = "— " + note.name;
      el.append(name);
    }
    return el;
  }

  function addRoomDecor() {
    const decorations = [
      { kind: "crest", label: "GalaXXI", x: 520, y: 22, scale: 1 },
      { kind: "star", label: "✦", x: 1640, y: 35, scale: 1.3 },
      { kind: "orbit", label: "XXI", x: 2780, y: 18, scale: 1 }
    ];

    [760, 2050, 3500].forEach((x) => {
      const vase = document.createElement("div");
      vase.className = "memory-floor-vase";
      vase.style.left = x + "px";
      canvas.appendChild(vase);
    });

    decorations.forEach((decoration) => {
      const item = document.createElement("div");
      item.className = "memory-ornament memory-ornament-" + decoration.kind;
      item.style.left = decoration.x + "px";
      item.style.top = decoration.y + "px";
      item.style.setProperty("--ornament-scale", decoration.scale);
      item.textContent = decoration.label;
      canvas.appendChild(item);
    });
  }

  async function loadNotes() {
    const response = await fetch(API + "/archive_memory_notes?select=id,name,message,color,created_at,position_x,position_y,rotation&status=eq.approved&order=created_at.desc&limit=40", {
      headers: { apikey: KEY, Authorization: "Bearer " + KEY }
    });
    if (!response.ok) throw new Error("Catatan belum dapat dimuat. Periksa tabel Memory Wall di Supabase.");
    return response.json();
  }

  async function render() {
    canvas.querySelectorAll(".memory-photo,.memory-note,.memory-ornament,.memory-floor-vase").forEach((item) => item.remove());

    const photos = await loadPhotos();
    photos.forEach((photo, index) => canvas.appendChild(makePhoto(photo, index)));
    addRoomDecor();

    try {
      const notes = await loadNotes();
      notes.forEach((note, index) => canvas.appendChild(makeNote(note, index)));
    } catch (error) {
      console.warn(error);
      const warning = document.createElement("div");
      warning.className = "memory-load-warning";
      warning.textContent = "Catatan belum dapat dimuat. Galeri foto tetap tersedia.";
      canvas.appendChild(warning);
    }
  }

  root.querySelector("[data-memory-prev]").addEventListener("click", () => viewport.scrollBy({ left: -560, behavior: "smooth" }));
  root.querySelector("[data-memory-next]").addEventListener("click", () => viewport.scrollBy({ left: 560, behavior: "smooth" }));
  root.querySelector("[data-memory-add]").addEventListener("click", () => {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    setTimeout(() => form.elements.name.focus(), 250);
  });

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    status.textContent = "";
  }

  root.querySelectorAll("[data-memory-close]").forEach((button) => button.addEventListener("click", closeModal));
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    const name = form.elements.name.value.trim().slice(0, 40) || null;
    const message = form.elements.message.value.trim();
    const color = form.elements.color.value;
    const placement = form.elements.placement.value;
    const positions = {
      left: { x: 420, y: 410 },
      center: { x: 1900, y: 410 },
      right: { x: 3300, y: 410 },
      upper: { x: 1900, y: 170 },
      lower: { x: 1900, y: 690 }
    };
    const chosen = positions[placement] || positions.center;

    if (!message) {
      status.textContent = "Tulis sedikit kenanganmu terlebih dahulu.";
      return;
    }

    button.disabled = true;
    status.textContent = "Menerbitkan catatan...";
    try {
      const response = await fetch(API + "/archive_memory_notes", {
        method: "POST",
        headers: {
          apikey: KEY,
          Authorization: "Bearer " + KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          name, message, color, status: "approved",
          position_x: chosen.x + rand(-140, 140),
          position_y: chosen.y + rand(-55, 55)
        })
      });
      if (!response.ok) throw new Error("Catatan gagal dikirim. Periksa pengaturan database.");
      form.reset();
      status.textContent = "Catatanmu sudah terpajang di dinding. Terima kasih! ✨";
      await render();
    } catch (error) {
      status.textContent = error.message || "Ada kendala saat mengirim catatan.";
    } finally {
      button.disabled = false;
    }
  });

  render().catch((error) => {
    console.error("Memory Wall gagal dirender:", error);
    const warning = document.createElement("div");
    warning.className = "memory-load-warning";
    warning.textContent = "Galeri gagal dimuat. Buka Console browser untuk detail.";
    canvas.appendChild(warning);
  });
})();
