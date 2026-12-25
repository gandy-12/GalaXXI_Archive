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
  let activePhotoPositions = [];
  let selectedWallPosition = null;
  let isPickingPosition = false;
  let placementPreview = null;
  let photoPositionMap = new Map();

  const rand = (min, max) => Math.round(min + Math.random() * (max - min));
  const shuffle = (items) => items.map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort).map((entry) => entry.item);
  const OWNER_KEY = "galaxxi-memorywall-owner-tokens";
  const navType = performance.getEntriesByType("navigation")[0]?.type;
  if (navType !== "reload") sessionStorage.removeItem(OWNER_KEY);
  let ownerTokens = {};
  try { ownerTokens = JSON.parse(sessionStorage.getItem(OWNER_KEY) || "{}"); } catch (_) {}
  const saveOwnerTokens = () => sessionStorage.setItem(OWNER_KEY, JSON.stringify(ownerTokens));
  function createOwnerToken() {
    const bytes = new Uint8Array(32); crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  }

  function loadPhotos() {
    const photos = [];
    const albumData = (typeof albums !== "undefined" && Array.isArray(albums))
      ? albums
      : (Array.isArray(window.albums) ? window.albums : []);
    const sourceAlbums = albumData;

    sourceAlbums.forEach((album) => {
      const coverList = Array.isArray(album.covers) ? album.covers : [];
      const sources = [...new Set([album.cover, ...coverList].filter(Boolean))];

      sources.forEach((src) => {
        // Abaikan placeholder lama seperti ".JPG" dan path kosong/tidak valid.
        const cleanSrc = String(src || "").trim();
        const fileName = cleanSrc.split(/[?#]/, 1)[0].split("/").pop().toLowerCase();
        if (!cleanSrc || fileName === ".jpg" || fileName === "undefined") return;

        try {
          photos.push({
            src: new URL(cleanSrc, document.baseURI).href,
            title: album.title || "GalaXXI"
          });
        } catch (error) {
          console.warn("Sumber foto Memory Wall tidak valid:", cleanSrc, error);
        }
      });
    });

    const unique = [...new Map(photos.map((photo) => [photo.src, photo])).values()];
    return shuffle(unique).slice(0, 14);
  }

  // Dua baris dengan tujuh lajur menjaga foto tetap di dalam dinding.
  // Jarak vertikal disesuaikan agar baris bawah tidak masuk ke area lantai,
  // termasuk pada kanvas mobile yang lebih pendek.
  function createPhotoPositions(count) {
    const columns = 7;
    const laneWidth = 585;
    const rowTops = [190, 520];
    const positions = [];
    for (let i = 0; i < count; i++) {
      const column = i % columns;
      const row = Math.floor(i / columns);
      positions.push({
        x: Math.max(55, Math.min(4200 - 405, 70 + column * laneWidth + rand(-24, 24))),
        y: rowTops[row] ?? 500
      });
    }
    return positions;
  }

  function makePhoto(album, index, point) {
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
      if (frame.dataset.imageFallbackShown === "true") return;
      frame.dataset.imageFallbackShown = "true";
      frame.classList.add("memory-photo-unavailable");
      img.hidden = true;
      const fallback = document.createElement("div");
      fallback.className = "memory-photo-fallback";
      fallback.setAttribute("role", "img");
      fallback.setAttribute("aria-label", "Foto tidak tersedia");
      fallback.textContent = "FOTO TIDAK TERSEDIA";
      frame.insertBefore(fallback, caption);
    });

    frame.append(img, caption);

    frame.style.left = point.x + "px";
    frame.style.top = point.y + "px";
    frame.style.setProperty("--tilt", Number(point.rotation ?? rand(-7, 7)) + "deg");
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
    if (note.created_at && Date.now() - new Date(note.created_at).getTime() < 12000) el.classList.add("memory-note-pinned");

    const pin = document.createElement("i");
    pin.className = "memory-note-pin";
    const message = document.createElement("div");
    message.textContent = note.message || "";
    el.append(pin, message);
    const ownerToken = ownerTokens[String(note.id)];
    if (ownerToken) {
      el.classList.add("memory-note-owner");
      const controls = document.createElement("div");
      controls.className = "memory-note-owner-actions";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "memory-note-delete";
      remove.textContent = "🗑";
      remove.title = "Hapus sticky note ini";
      remove.addEventListener("click", async event => {
        event.stopPropagation();
        if (!confirm("Hapus sticky note milikmu?")) return;
        remove.disabled = true;
        try {
          const response = await fetch(API + "/rpc/delete_own_memory_note", {
            method: "POST",
            headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
            body: JSON.stringify({ p_id: note.id, p_owner_token: ownerToken })
          });
          if (!response.ok) throw new Error("Catatan gagal dihapus.");
          delete ownerTokens[String(note.id)];
          saveOwnerTokens();
          await render();
        } catch (error) { remove.disabled = false; alert(error.message); }
      });
      controls.append(remove);
      el.append(controls);
      let dragging = false, grabX = 0, grabY = 0;
      el.addEventListener("pointerdown", event => {
        if (event.target.closest("button") || (event.button !== undefined && event.button !== 0)) return;
        const wallRect = canvas.getBoundingClientRect();
        const scaleX = canvas.offsetWidth / wallRect.width;
        const scaleY = canvas.offsetHeight / wallRect.height;
        const noteRect = el.getBoundingClientRect();
        dragging = true;
        grabX = (event.clientX - noteRect.left) * scaleX;
        grabY = (event.clientY - noteRect.top) * scaleY;
        el.setPointerCapture(event.pointerId);
        el.classList.add("memory-note-dragging");
        event.preventDefault();
      });
      el.addEventListener("pointermove", event => {
        if (!dragging) return;
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.offsetWidth / rect.width;
        const scaleY = canvas.offsetHeight / rect.height;
        const nx = Math.max(0, Math.min(4000, (event.clientX - rect.left) * scaleX - grabX));
        const ny = Math.max(25, Math.min(760, (event.clientY - rect.top) * scaleY - grabY));
        el.style.left = nx + "px"; el.style.top = ny + "px";
      });
      const finish = async () => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove("memory-note-dragging");
        try {
          const response = await fetch(API + "/rpc/move_own_memory_note", {
            method: "POST",
            headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
            body: JSON.stringify({ p_id: note.id, p_owner_token: ownerToken,
              p_x: Math.round(parseFloat(el.style.left)), p_y: Math.round(parseFloat(el.style.top)) })
          });
          if (!response.ok) throw new Error("Posisi sticky note gagal disimpan.");
        } catch (error) { alert(error.message); await render(); }
      };
      el.addEventListener("pointerup", finish);
      el.addEventListener("pointercancel", finish);
    }

    if (note.name) {
      const name = document.createElement("small");
      name.textContent = "— " + note.name;
      el.append(name);
    }
    return el;
  }

  function addGalleryBarrier() {
    const barrier = document.createElement("div");
    barrier.className = "memory-gallery-barrier";
    const posts = [];
    for (let x = 0; x <= 4200; x += 250) {
      posts.push(`<g transform="translate(${x},0)"><ellipse cx="0" cy="150" rx="34" ry="8" fill="#000" opacity=".18"/><path d="M-12 145 L-8 20 Q0 8 8 20 L12 145Z" fill="url(#gold)" stroke="#8e6a35" stroke-width="2"/><ellipse cy="145" rx="29" ry="7" fill="url(#gold)"/><path d="M-8 18 Q0 -3 8 18Z" fill="url(#gold)" stroke="#8e6a35" stroke-width="1.5"/><circle cy="8" r="8" fill="url(#gold)" stroke="#8e6a35" stroke-width="1.5"/></g>`);
    }
    barrier.innerHTML = `<svg viewBox="0 0 4200 165" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gold" x1="0" x2="1"><stop stop-color="#805b2e"/><stop offset=".35" stop-color="#f5d58b"/><stop offset=".62" stop-color="#c29345"/><stop offset="1" stop-color="#76512b"/></linearGradient><linearGradient id="rope" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff7770"/><stop offset=".45" stop-color="#c40016"/><stop offset="1" stop-color="#78000b"/></linearGradient></defs><g fill="none" stroke="url(#rope)" stroke-width="11" stroke-linecap="round">${Array.from({length:17},(_,i)=>{const x=i*250;return `<path d="M ${x} 28 Q ${x+125} 92 ${x+250} 28"/>`}).join("")}</g>${posts.join("")}</svg>`;
    canvas.appendChild(barrier);
  }

  function addRoomDecor() {
    const hero = document.createElement("div");
    hero.className = "memory-wall-hero-title";
    hero.innerHTML = '<span>THE GALAXXI MEMORY WALL</span><strong>Where Every Moment<br>Becomes a Memory</strong><i>✦ &nbsp; EST. 2025 &nbsp; ✦</i>';
    canvas.appendChild(hero);

    const decorations = [
      { kind: "crest", label: "GalaXXI", x: 520, y: 22, scale: 1 },
      { kind: "star", label: "✦", x: 1120, y: 12, scale: .9 },
      { kind: "star", label: "✧", x: 1640, y: 22, scale: 1.1 },
      { kind: "orbit", label: "XXI", x: 2780, y: 18, scale: 1 },
      { kind: "star", label: "✦", x: 3460, y: 16, scale: 1.2 },
      { kind: "star", label: "✧", x: 3900, y: 34, scale: .8 }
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
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error("Supabase menolak pemuatan catatan (" + response.status + "). " + detail.slice(0, 180));
    }
    const rows = await response.json();
    return Array.isArray(rows) ? rows : [];
  }

  async function render() {
    canvas.querySelectorAll(".memory-photo,.memory-note,.memory-ornament,.memory-floor-vase,.memory-gallery-barrier").forEach((item) => item.remove());

    const photos = loadPhotos();
    try {
      const response = await fetch(API + "/archive_memory_photo_positions?select=photo_url,position_x,position_y,rotation", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } });
      if (response.ok) {
        const rows = await response.json();
        photoPositionMap = new Map((rows || []).map(row => [row.photo_url, row]));
      }
    } catch (error) { console.warn("Posisi foto belum dapat dimuat:", error); }
    const defaults = createPhotoPositions(photos.length);
    const photoPositions = photos.map((photo, index) => {
      const saved = photoPositionMap.get(photo.src);
      return saved ? { x: Number(saved.position_x), y: Number(saved.position_y), rotation: Number(saved.rotation || 0) } : { ...defaults[index], rotation: rand(-7, 7) };
    });
    activePhotoPositions = photoPositions;
    photos.forEach((photo, index) => {
      const frame = makePhoto(photo, index, photoPositions[index]);
      const saved = photoPositionMap.get(photo.src);
      if (saved) frame.style.setProperty("--tilt", Number(saved.rotation || 0) + "deg");
      canvas.appendChild(frame);
    });
    addRoomDecor();

    try {
      const notes = await loadNotes();
      notes.forEach((note, index) => canvas.appendChild(makeNote(note, index)));
    } catch (error) {
      console.warn(error);
      const warning = document.createElement("div");
      warning.className = "memory-load-warning";
      warning.textContent = "Catatan belum dapat dimuat dari Supabase. Galeri foto tetap tersedia.";
      canvas.appendChild(warning);
    }
  }

  root.querySelector("[data-memory-prev]").addEventListener("click", () => viewport.scrollBy({ left: -560, behavior: "smooth" }));
  root.querySelector("[data-memory-next]").addEventListener("click", () => viewport.scrollBy({ left: 560, behavior: "smooth" }));
  const addNoteButton = root.querySelector("[data-memory-add]");

  function openNoteForm(position) {
    selectedWallPosition = position;
    if (placementPreview) placementPreview.remove();
    placementPreview = null;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    status.textContent = "Sticky notes bisa digeser dan dihapus setelah ditempel.";
    window.setTimeout(() => form.elements.name.focus(), 120);
  }
  if (addNoteButton) addNoteButton.addEventListener("click", () => {
    status.textContent = "Klik area dinding untuk memilih tempat sticky note.";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });

  canvas.addEventListener("click", event => {
    if (event.target.closest(".memory-note")) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round((event.clientX - rect.left) * canvas.offsetWidth / rect.width);
    const y = Math.round((event.clientY - rect.top) * canvas.offsetHeight / rect.height);
    if (y < 25 || y > 760 || x < 0 || x > 4000) return;
    // Sisakan area plakat bagian atas-tengah agar foto/catatan tidak menimpanya.
    const plaqueLeft = (canvas.offsetWidth - 760) / 2;
    const plaqueRight = (canvas.offsetWidth + 760) / 2;
    if (x >= plaqueLeft && x <= plaqueRight && y <= 160) return;
    openNoteForm({ x, y });
  });

  const colorPreview = form.querySelector(".memory-note-color-preview");
  Array.from(form.querySelectorAll('input[name="color"]')).forEach(input => input.addEventListener("change", () => {
    if (!colorPreview) return;
    colorPreview.className = "memory-note-color-preview memory-note-" + input.value;
    colorPreview.textContent = "Pratinjau warna sticky note";
  }));
  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    status.textContent = "";
    if (placementPreview) placementPreview.remove();
    placementPreview = null;
    selectedWallPosition = null;
    isPickingPosition = false;
    if (addNoteButton) addNoteButton.focus();
  }

  // Keyboard users can dismiss the dialog without needing the mouse.
  modal.addEventListener("keydown", (event) => {
    if (!modal.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key === "Tab") {
      const focusable = Array.from(modal.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      )).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        form.elements.name.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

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
    if (!message) {
      status.textContent = "Tulis sedikit kenanganmu terlebih dahulu.";
      return;
    }

    button.disabled = true;
    status.textContent = "Menempelkan kenangan...";
    try {
      const ownerToken = createOwnerToken();
      const response = await fetch(API + "/rpc/create_memory_note", {
        method: "POST",
        headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ p_name: name, p_message: message, p_color: color, p_owner_token: ownerToken,
          p_x: Math.max(0, Math.min(4000, selectedWallPosition.x)),
          p_y: Math.max(25, Math.min(760, selectedWallPosition.y)) })
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error("Catatan gagal dikirim (" + response.status + "). " + detail.slice(0, 180));
      }
      const createdId = await response.json();
      ownerTokens[String(createdId)] = ownerToken;
      saveOwnerTokens();
      const newNote = {
        id: createdId, name, message, color, created_at: new Date().toISOString(),
        position_x: selectedWallPosition.x, position_y: selectedWallPosition.y, rotation: rand(-3, 3)
      };
      canvas.appendChild(makeNote(newNote, 0));
      form.reset();
      if (placementPreview) placementPreview.remove();
      placementPreview = null;
      selectedWallPosition = null;
      status.textContent = "Kenanganmu berhasil ditempel di dinding. Terima kasih! ✨";
      window.setTimeout(() => { closeModal(); }, 650);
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
