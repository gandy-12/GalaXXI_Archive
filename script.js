/*==================================================
    GalaXXI Archive
    Version 1.6.3
==================================================*/

"use strict";

const App = {
    state: { albums: [], filteredAlbums: [], currentCategory: "Semua", keyword: "" },
    totalPhotosUnlimited: true,
    dom: {},

    async init() {
        this.cacheDOM();
        this.recordVisit();
        await this.loadAlbums();
        this.renderCategories();
        this.bindEvents();
        this.render();
        window.galaxxiAppInitialized = true;
        window.dispatchEvent(new Event("galaxxi:app-ready"));
        this.initObserver();
        this.hideLoader();
        if (typeof lucide !== "undefined") lucide.createIcons();
    },

    cacheDOM() {
        this.dom.albumContainer = document.getElementById("albumContainer");
        this.dom.albumTemplate = document.getElementById("albumTemplate");
        this.dom.searchInput = document.getElementById("searchInput");
        this.dom.categoryWrapper = document.querySelector(".category-wrapper");
        this.dom.emptyState = document.getElementById("emptyState");
        this.dom.loader = document.getElementById("loader");
        this.dom.progress = document.getElementById("scrollProgress");
        this.dom.backTop = document.getElementById("backToTop");
        this.dom.toast = document.getElementById("toast");
        this.dom.themeToggle = document.getElementById("themeToggle");
        this.dom.featuredCover = document.getElementById("featuredCover");
        this.dom.featuredTitle = document.getElementById("featuredTitle");
        this.dom.featuredDescription = document.getElementById("featuredDescription");
        this.dom.featuredDate = document.getElementById("featuredDate");
        this.dom.featuredPhotos = document.getElementById("featuredPhotos");
        this.dom.featuredLink = document.getElementById("featuredLink");
        this.dom.driveStat = document.getElementById("driveStat");
        this.dom.albumCount = document.getElementById("albumCount");
        this.dom.photoCount = document.getElementById("photoCount");
        this.dom.categoryCount = document.getElementById("categoryCount");
        this.dom.miniAlbum = document.getElementById("miniAlbum");
        this.dom.miniPhoto = document.getElementById("miniPhoto");
        this.dom.miniCategory = document.getElementById("miniCategory");
    },

    recordVisit() {
        try {
            if (sessionStorage.getItem("galaxxiVisitRecorded")) return;
            const visits = Number(localStorage.getItem("galaxxiVisits") || 0) + 1;
            localStorage.setItem("galaxxiVisits", String(visits));
            sessionStorage.setItem("galaxxiVisitRecorded", "1");
            localStorage.setItem("galaxxiLastVisit", new Date().toISOString());
        } catch (error) {
            console.warn("Statistik kunjungan tidak dapat disimpan.", error);
        }
    },

    async loadAlbums() {
        const localAlbums = (typeof albums !== "undefined" && Array.isArray(albums)) ? [...albums] : [];
        let remoteAlbums = [];
        const supabaseUrl = "https://jtrhxphcjkczrdsquycp.supabase.co/rest/v1";
        const supabaseKey = "sb_publishable_Y1m4gNHjiiS6SVwBVpfmng_NRA8uO_7";
        try {
            const headers = { apikey: supabaseKey, Authorization: "Bearer " + supabaseKey };
            const response = await fetch(supabaseUrl + "/archive_albums?select=id,title,category,description,event_date,photo_count,drive_url,cover_url,created_at&is_published=eq.true&order=event_date.desc.nullslast", { headers, signal: AbortSignal.timeout(10000) });
            if (!response.ok) throw new Error(await response.text());
            const rows = await response.json();
            let photosByAlbum = {};
            if (rows.length) {
                const ids = rows.map(row => row.id).join(",");
                const photoResponse = await fetch(supabaseUrl + "/archive_album_photos?select=album_id,public_url&album_id=in.(" + encodeURIComponent(ids) + ")&order=created_at.asc", { headers, signal: AbortSignal.timeout(10000) });
                if (photoResponse.ok) {
                    const photoRows = await photoResponse.json();
                    photoRows.forEach(photo => {
                        if (!photosByAlbum[photo.album_id]) photosByAlbum[photo.album_id] = [];
                        if (photo.public_url) photosByAlbum[photo.album_id].push(photo.public_url);
                    });
                }
            }
            remoteAlbums = rows.map(row => {
                const covers = photosByAlbum[row.id] || [];
                const date = row.event_date
                    ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(row.event_date + "T00:00:00Z"))
                    : "Tanggal belum ditentukan";
                return {
                    id: "supabase-" + row.id,
                    title: row.title || "Album tanpa judul",
                    category: row.category || "Lainnya",
                    description: row.description || "",
                    date,
                    photos: Number(row.photo_count || 0),
                    unlimited: false,
                    featured: false,
                    cover: row.cover_url || covers[0] || "",
                    covers: covers.length ? covers : (row.cover_url ? [row.cover_url] : []),
                    link: row.drive_url || "#",
                    access: "public",
                    source: "supabase"
                };
            });
        } catch (error) {
            console.warn("Album Supabase belum dapat dimuat. Album lokal tetap ditampilkan.", error);
        }
        this.state.albums = [...localAlbums, ...remoteAlbums];
        this.state.filteredAlbums = [...this.state.albums];
    },

    render() {
        this.renderCategories();
        this.renderAlbums();
        this.renderFeatured();
        this.updateStatistics();
        this.updateMiniStats();
    },

    hideLoader() {
        if (!this.dom.loader) return;
        setTimeout(() => this.dom.loader.classList.add("hide"), 500);
    },

    showToast(message) {
        if (!this.dom.toast) return;
        const text = this.dom.toast.querySelector("span");
        if (text) text.textContent = message;
        this.dom.toast.classList.add("show");
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => this.dom.toast.classList.remove("show"), 2200);
    },

    format(number) { return new Intl.NumberFormat("id-ID").format(number); },

    getPhotoLabel(album) {
        return album?.unlimited ? "∞ Foto" : `${this.format(Number(album?.photos || 0))} Foto`;
    },

    getAlbumCovers(album) {
        if (Array.isArray(album.covers) && album.covers.length > 0) return album.covers;
        return album.cover ? [album.cover] : [];
    },

    hasMultipleLinks(album) {
        return Array.isArray(album?.links) && album.links.length > 0;
    },

    openAlbumLinks(album) {
        if (!this.hasMultipleLinks(album)) {
            if (album?.link) window.open(album.link, "_blank", "noopener,noreferrer");
            return;
        }

        const existing = document.getElementById("albumLinkModal");
        existing?.remove();

        const modal = document.createElement("div");
        modal.id = "albumLinkModal";
        modal.className = "album-link-modal";
        modal.innerHTML = `
            <div class="album-link-modal-backdrop"></div>
            <div class="album-link-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="albumLinkModalTitle">
                <button type="button" class="album-link-modal-close" aria-label="Tutup">×</button>
                <div class="album-link-modal-icon">📂</div>
                <h3 id="albumLinkModalTitle">Pilih Album</h3>
                <p>${album.title}</p>
                <div class="album-link-options"></div>
            </div>
        `;

        const style = document.createElement("style");
        style.textContent = `
            .album-link-modal{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;font-family:inherit;}
            .album-link-modal-backdrop{position:absolute;inset:0;background:rgba(2,6,23,.72);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);}
            .album-link-modal-dialog{position:relative;width:min(100%,420px);padding:28px;border:1px solid rgba(255,255,255,.12);border-radius:24px;background:#0f172a;color:#f8fafc;box-shadow:0 24px 70px rgba(0,0,0,.45);animation:albumModalIn .2s ease-out;}
            .album-link-modal-icon{font-size:1.9rem;margin-bottom:8px;}
            .album-link-modal-dialog h3{margin:0;font-size:1.35rem;}
            .album-link-modal-dialog p{margin:6px 0 22px;color:#94a3b8;font-size:.9rem;}
            .album-link-modal-close{position:absolute;top:14px;right:16px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#e2e8f0;font-size:1.45rem;line-height:1;cursor:pointer;}
            .album-link-options{display:grid;gap:10px;}
            .album-link-option{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:1px solid rgba(255,255,255,.1);border-radius:16px;background:rgba(255,255,255,.04);color:#f8fafc;text-decoration:none;font-weight:700;transition:transform .18s ease,background .18s ease,border-color .18s ease;}
            .album-link-option:hover{transform:translateY(-2px);background:rgba(255,255,255,.08);border-color:rgba(148,163,184,.45);}
            .album-link-option span:first-child{font-size:1.2rem;}
            @keyframes albumModalIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
            body.light .album-link-modal-dialog{background:#fff;color:#0f172a;}
            body.light .album-link-modal-dialog p{color:#64748b;}
            body.light .album-link-modal-close{background:#eef2f7;color:#334155;}
            body.light .album-link-option{background:#f8fafc;color:#0f172a;border-color:#e2e8f0;}
            body.light .album-link-option:hover{background:#eef2f7;border-color:#cbd5e1;}
        `;
        modal.appendChild(style);

        const options = modal.querySelector(".album-link-options");
        album.links.forEach((item, index) => {
            if (!item?.link) return;
            const option = document.createElement("a");
            option.className = "album-link-option";
            option.href = item.link;
            option.target = "_blank";
            option.rel = "noopener noreferrer";
            option.innerHTML = `<span>📁</span><span>${item.title || `Walking Part ${index + 1}`}</span>`;
            options.appendChild(option);
        });

        const close = () => modal.remove();
        modal.querySelector(".album-link-modal-close")?.addEventListener("click", close);
        modal.querySelector(".album-link-modal-backdrop")?.addEventListener("click", close);
        document.addEventListener("keydown", function onKeydown(event) {
            if (event.key === "Escape") {
                close();
                document.removeEventListener("keydown", onKeydown);
            }
        });

        document.body.appendChild(modal);
    },

    renderAlbums() {
        if (!this.dom.albumContainer || !this.dom.albumTemplate) return;
        this.dom.albumContainer.innerHTML = "";
        if (this.state.filteredAlbums.length === 0) {
            this.dom.emptyState?.classList.remove("hidden");
            return;
        }
        this.dom.emptyState?.classList.add("hidden");

        this.state.filteredAlbums.forEach(album => {
            const clone = this.dom.albumTemplate.content.cloneNode(true);
            const cover = clone.querySelector(".cover-image");
            const placeholder = clone.querySelector(".cover-placeholder");
            const title = clone.querySelector(".album-title");
            const description = clone.querySelector(".album-description");
            const category = clone.querySelector(".album-category");
            const date = clone.querySelector(".album-date");
            const photoCount = clone.querySelector(".album-total");
            const button = clone.querySelector(".open-button");
            const coverBox = clone.querySelector(".album-cover");
            const prevButton = clone.querySelector(".cover-prev");
            const nextButton = clone.querySelector(".cover-next");
            const covers = this.getAlbumCovers(album);
            let currentIndex = 0;

            const setPlaceholderState = showPlaceholder => {
                if (cover) cover.style.display = showPlaceholder ? "none" : "block";
                if (placeholder) placeholder.style.display = showPlaceholder ? "flex" : "none";
            };

            const showCover = index => {
                if (!cover || covers.length === 0) {
                    setPlaceholderState(true);
                    return;
                }
                currentIndex = (index + covers.length) % covers.length;
                setPlaceholderState(false);
                cover.src = covers[currentIndex];
                cover.alt = `${album.title} - Foto ${currentIndex + 1}`;
            };

            if (cover) {
                cover.addEventListener("load", () => setPlaceholderState(false));
                cover.addEventListener("error", () => setPlaceholderState(true));
            }

            showCover(0);
            if (title) title.textContent = album.title;
            if (description) description.textContent = album.description;
            if (category) category.textContent = album.category;
            if (date) date.textContent = album.date;
            if (photoCount) photoCount.textContent = this.getPhotoLabel(album);
            if (button) {
                button.target = "_blank";
                button.rel = "noopener noreferrer";
                if (this.hasMultipleLinks(album)) {
                    button.href = "#";
                    button.addEventListener("click", event => {
                        event.preventDefault();
                        this.openAlbumLinks(album);
                    });
                } else {
                    button.href = album.link || "#";
                }
            }
            if (covers.length <= 1) {
                prevButton?.classList.add("hidden-cover-control");
                nextButton?.classList.add("hidden-cover-control");
            }

            prevButton?.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); showCover(currentIndex - 1); });
            nextButton?.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); showCover(currentIndex + 1); });

            if (coverBox && covers.length > 1) {
                let startX = 0, startY = 0;
                coverBox.addEventListener("touchstart", event => {
                    const touch = event.changedTouches[0];
                    startX = touch.clientX;
                    startY = touch.clientY;
                }, { passive: true });
                coverBox.addEventListener("touchend", event => {
                    const touch = event.changedTouches[0];
                    const deltaX = touch.clientX - startX;
                    const deltaY = touch.clientY - startY;
                    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
                        showCover(currentIndex + (deltaX < 0 ? 1 : -1));
                    }
                }, { passive: true });
                coverBox.addEventListener("dragstart", event => event.preventDefault());
            }
            this.dom.albumContainer.appendChild(clone);
        });
        if (typeof lucide !== "undefined") lucide.createIcons();
    },

    renderFeatured() {
        if (!this.dom.featuredCover) return;
        let featured = this.state.filteredAlbums.find(album => album.featured);
        if (!featured) featured = this.state.filteredAlbums[0];
        if (!featured) return;
        this.dom.featuredCover.src = featured.cover;
        this.dom.featuredCover.alt = featured.title;
        if (this.dom.featuredTitle) this.dom.featuredTitle.textContent = featured.title;
        if (this.dom.featuredDescription) this.dom.featuredDescription.textContent = featured.description;
        if (this.dom.featuredDate) this.dom.featuredDate.textContent = featured.date;
        if (this.dom.featuredPhotos) this.dom.featuredPhotos.textContent = this.getPhotoLabel(featured);
        if (this.dom.featuredLink) {
            if (this.hasMultipleLinks(featured)) {
                this.dom.featuredLink.href = "#";
                this.dom.featuredLink.target = "";
                this.dom.featuredLink.onclick = event => {
                    event.preventDefault();
                    this.openAlbumLinks(featured);
                };
            } else {
                this.dom.featuredLink.href = featured.link || "#";
                this.dom.featuredLink.target = "_blank";
                this.dom.featuredLink.rel = "noopener noreferrer";
                this.dom.featuredLink.onclick = null;
            }
        }
        if (this.dom.driveStat) {
            this.dom.driveStat.href = "drive.html";
            this.dom.driveStat.removeAttribute("target");
            this.dom.driveStat.title = "Lihat daftar seluruh Google Drive album";
            this.dom.driveStat.style.cursor = "pointer";
        }
    },

    updateStatistics() {
        if (this.state.albums.length === 0) return;
        const totalAlbum = this.state.albums.length;
        const totalPhoto = this.state.albums.reduce((sum, album) => sum + Number(album.photos || 0), 0);
        const categories = new Set(this.state.albums.map(album => album.category));
        this.animateCounter(this.dom.albumCount, totalAlbum);
        if (this.dom.photoCount) this.dom.photoCount.textContent = this.totalPhotosUnlimited ? "∞" : this.format(totalPhoto);
        this.animateCounter(this.dom.categoryCount, categories.size);
    },

    updateMiniStats() {
        if (this.state.albums.length === 0) return;
        const totalPhoto = this.state.albums.reduce((sum, album) => sum + Number(album.photos || 0), 0);
        const totalCategory = new Set(this.state.albums.map(album => album.category)).size;
        this.animateCounter(this.dom.miniAlbum, this.state.albums.length);
        if (this.dom.miniPhoto) this.dom.miniPhoto.textContent = this.totalPhotosUnlimited ? "∞" : this.format(totalPhoto);
        this.animateCounter(this.dom.miniCategory, totalCategory);
    },

    animateCounter(element, target) {
        if (!element) return;
        let current = 0;
        const increment = Math.max(1, Math.ceil(target / 80));
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = this.format(current);
        }, 15);
    },

    filterAlbums() {
        this.state.filteredAlbums = this.state.albums.filter(album => {
            const matchCategory = this.state.currentCategory === "Semua" || album.category === this.state.currentCategory;
            const keyword = this.state.keyword.toLowerCase();
            const matchKeyword = album.title.toLowerCase().includes(keyword) || album.description.toLowerCase().includes(keyword) || album.category.toLowerCase().includes(keyword);
            return matchCategory && matchKeyword;
        });
        this.renderAlbums();
        this.renderFeatured();
    },

    renderCategories() {
        if (!this.dom.categoryWrapper) return;
        const categories = ["Semua", ...new Set(this.state.albums.map(album => album.category))];
        this.dom.categoryWrapper.innerHTML = "";
        categories.forEach(category => {
            const button = document.createElement("button");
            button.className = "category";
            if (category === "Semua") button.classList.add("active");
            button.dataset.category = category;
            button.textContent = category;
            this.dom.categoryWrapper.appendChild(button);
        });
    },

    bindEvents() {
        window.addEventListener("scroll", () => {
            const scrollTop = window.scrollY;
            const height = document.documentElement.scrollHeight - window.innerHeight;
            const progress = height > 0 ? (scrollTop / height) * 100 : 0;
            if (this.dom.progress) this.dom.progress.style.width = progress + "%";
            if (this.dom.backTop) this.dom.backTop.classList.toggle("show", scrollTop > 400);
        });
        this.dom.backTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
        this.dom.searchInput?.addEventListener("input", event => {
            this.state.keyword = event.target.value.trim();
            this.filterAlbums();
        });
        this.dom.categoryWrapper?.addEventListener("click", event => {
            const button = event.target.closest(".category");
            if (!button) return;
            this.dom.categoryWrapper.querySelectorAll(".category").forEach(item => item.classList.remove("active"));
            button.classList.add("active");
            this.state.currentCategory = button.dataset.category;
            this.filterAlbums();
        });

        const goToAlbumList = event => {
            event?.preventDefault();
            const albumSection = document.getElementById("albums");
            if (!albumSection) return;
            albumSection.scrollIntoView({ behavior: "smooth", block: "start" });
            setTimeout(() => {
                const firstAlbum = albumSection.querySelector(".album-card");
                firstAlbum?.classList.add("album-focus");
                setTimeout(() => firstAlbum?.classList.remove("album-focus"), 900);
            }, 500);
        };
        const albumStat = this.dom.albumCount?.closest(".stat-card");
        const miniAlbumCard = this.dom.miniAlbum?.closest(".mini-card");
        [albumStat, miniAlbumCard].forEach(card => {
            if (!card) return;
            card.style.cursor = "pointer";
            card.setAttribute("role", "button");
            card.setAttribute("tabindex", "0");
            card.setAttribute("aria-label", "Lihat daftar album");
            card.addEventListener("click", goToAlbumList);
            card.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") goToAlbumList(event);
            });
        });
        this.dom.themeToggle?.addEventListener("click", () => {
            document.body.classList.toggle("light");
            localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark");
        });
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "light") document.body.classList.add("light");
    },

    initObserver() {
        if (!("IntersectionObserver" in window)) return;
        const observer = new IntersectionObserver(
            entries => entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add("active");
            }),
            { threshold: 0.15 }
        );
        document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
    }
};

window.GalaXXIApp = App;
document.addEventListener("DOMContentLoaded", () => App.init());
