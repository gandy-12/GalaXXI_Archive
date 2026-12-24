/*==================================================
    GalaXXI Archive
    Album Database
==================================================*/

"use strict";

/*
    access:
    - tidak diisi = Link dengan akun belajar.id 🎓 (default)
    - "public"   = Link dengan akun bebas 🌐
*/


var albums = [
    {
        id: 1,
        title: "Pergantian Pangkat",
        category: "Angkatan",
        description: "GalaXXI go to kompi 1.",
        date: "29 July 2026",
        photos: 120,
        unlimited: false,
        featured: true,
        cover: "assets/covers/Pergantian Pangkat.jpg",
        covers: [
            "assets/covers/Pergantian Pangkat.jpg"
        ],
        link: "https://drive.google.com/drive/folders/1Orukhi1sVJvXJdeMssnmhlyiwCBg1bLt?usp=sharing"
    },
    {
        id: 2,
        title: "Pelantikan OSIS & PMR 2026",
        category: "Organisasi",
        description: "Dokumentasi kegiatan yang tersimpan di Google Drive.",
        date: "11 Maret 2026",
        photos: 85,
        unlimited: false,
        featured: false,
        cover: "assets/covers/Osis PMR.JPG",
        covers: [
            "assets/covers/Osis PMR.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1SF6vQenVT4lPm-8XMi-XFTpG4g22OBia?usp=drive_link"
    },
    {
        id: 3,
        title: "Ramadhan GalaXXI",
        category: "Angkatan",
        description: "GalaXXI Last Ramadhan.",
        date: "10 Maret 2026",
        photos: 167,
        unlimited: false,
        featured: false,
        cover: "assets/covers/Ramadhan.jpg",
        covers: [
            "assets/covers/Ramadhan.jpg"
        ],
        link: "https://drive.google.com/drive/folders/1s4jPLm-2uRg-u4EU_L9U3NzckBrX_sQm?usp=drive_link"
    },
    {
        id: 4,
        title: "GalaXXI Camping Part 1",
        category: "Angkatan",
        description: "One of GalaXXI's best moments..",
        date: "7-9 November 2025",
        photos: 309,
        unlimited: false,
        featured: false,
        cover: "assets/covers/pramuka a.JPG",
        covers: [
            "assets/covers/pramuka a.JPG",
            "assets/covers/pramuka b.JPG",
            "assets/covers/pramuka c.JPG",
            "assets/covers/pramuka d.JPG",
            "assets/covers/pramuka e.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1Bz7MBLhcFSi5iSd5wRbcZRw1yV_I3_96?usp=drive_link",
        access: "public"
    },
    {
        id: 5,
        title: "GalaXXI Camping Part 2",
        category: "Angkatan",
        description: "GalaXXI is organizing the camping trip..",
        date: "7-9 November 2025",
        photos: 109,
        unlimited: false,
        featured: false,
        cover: "assets/covers/pr a.JPG",
        covers: [
            "assets/covers/pr a.JPG",
            "assets/covers/pr b.JPG",
            "assets/covers/pr c.JPG",
            "assets/covers/pr d.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1CJGuYq175tQG0n3_fdAXaTNOd3nNGfCe?usp=drive_link",
        access: "public"
    },
    {
        id: 6,
        title: "Behind The Scene Camping GalaXXI",
        category: "Angkatan",
        description: "Behind the scenes of the most spectacular GalaXXI event..",
        date: "November 2K25",
        photos: 209,
        unlimited: false,
        featured: false,
        cover: "assets/covers/.JPG",
        covers: [
            "assets/covers/.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1Nx5mXzFnwk3QPumpugaf4ysqUMCuzsyw?usp=drive_link",
        access: "public"
    },
    {
        id: 7,
        title: "GalaXXI at perpisahan AleXXander",
        category: "Angkatan",
        description: "GalaXXI last time with AC'20",
        date: "24 Mei 2026",
        photos: 120,
        unlimited: false,
        featured: false,
        cover: "assets/covers/pps 1.JPG",
        covers: [
            "assets/covers/pps 1.JPG",
            "assets/covers/pps 2.JPG",
            "assets/covers/pps 3.JPG",
            "assets/covers/pps 4.JPG",
            "assets/covers/pps 5.JPG",
            "assets/covers/pps 6.JPG",
            "assets/covers/pps 7.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1FgHJNlvYc68pe2qyr5u-9C9EqLTx_5VX?usp=drive_link",
        access: "public"
    },
    {
        id: 8,
        title: "GalaXXI P5; Market Day",
        category: "Sekolah",
        description: "Themost unexpected actifity.",
        date: "15 Juni 2026",
        photos: 103,
        unlimited: false,
        featured: false,
        cover: "assets/covers/p51.JPG",
        covers: [
            "assets/covers/p51.JPG",
            "assets/covers/p52.JPG",
            "assets/covers/p53.JPG",
            "assets/covers/p54.JPG",
            "assets/covers/p55.JPG",
            "assets/covers/p56.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1ljKpjsU-VhX9kZTTGqYlCD9e0JxYH5Ay?usp=sharing"
    },
    {
        id: 9,
        title: "Before Cendekia's Pawai",
        category: "Sekolah",
        description: "Asal usul foto keren pawai cende.",
        date: "13 Agustus 2026",
        photos: 98,
        unlimited: false,
        featured: false,
        cover: "assets/covers/pw1.JPG",
        covers: [
            "assets/covers/pw1.JPG",
            "assets/covers/pw2.JPG",
            "assets/covers/pw3.JPG",
            "assets/covers/pw4.JPG",
            "assets/covers/pw5.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1JdO2LUDSLTzUWUpYyXo09fJyhpodp6l8?usp=sharing"
    },
    {
        id: 10,
        title: "Pawai Cendekia at Lubuk Basung",
        category: "Sekolah",
        description: "Wonderful performance cendekia at lubuk basung.",
        date: "18 Agustus 2026",
        photos: 385,
        unlimited: false,
        featured: false,
        cover: "assets/covers/lb1.JPG",
        covers: [
            "assets/covers/lb1.JPG",
            "assets/covers/lb2.JPG",
            "assets/covers/lb3.JPG",
            "assets/covers/lb4.jpg",
            "assets/covers/lb5.JPG",
            "assets/covers/lb6.JPG",
            "assets/covers/lb7.JPG",
            "assets/covers/lb8.JPG"
        ],
        link: "https://drive.google.com/drive/folders/1fOx6FNRHSVk1fxuLy_hwNYG10eJdAb1x?usp=sharing",
        access: "public"
    },
    {
        id: 11,
        title: "Last walking GalaXXI",
        category: "Angkatan",
        description: "Our last walking at cendekia.",
        date: "18 Agustus 2026",
        photos: 342,
        unlimited: false,
        featured: false,
        cover: "assets/covers/wk1.JPG",
        covers: [
            "assets/covers/wk2.JPG",
            "assets/covers/wk3.JPG",
            "assets/covers/wk4.JPG",
            "assets/covers/wk5.JPG",
            "assets/covers/wk6.JPG",
            "assets/covers/wk7.JPG",
            "assets/covers/wk8.JPG",
            "assets/covers/wk9.JPG"
        ],
        links: [
            {
                title: "Walking Part 1",
                link: "https://drive.google.com/drive/folders/14fUf4_BjTO8iHg8i6DTiQLE8cAT8Dgib?usp=drive_link"
            },
            {
                title: "Walking Part 2",
                link: "https://drive.google.com/drive/folders/1k_DWYAVJqakIzYRZyqrZ2RDaRqCah17L?usp=drive_link"
            },
            {
                title: "Walking Part 3",
                link: "https://drive.google.com/drive/folders/1qkd7hzTsb9sFxknt33Ju1bfWFL7da2L4?usp=drive_link"
            },
            {
                title: "Walking Part 4",
                link: "https://drive.google.com/drive/folders/19SM-jsV_CoUuz6WQSetgFaE8cxLRiwGQ"
            }
        ]
    },
    {
        id: 12,
        title: "Pawai Cendekia at Maninjau",
        category: "Sekolah",
        description: "Spectacular pawai Cendekia at Maninjau.",
        date: "20 Agustus 2026",
        photos: 274,
        unlimited: false,
        featured: false,
        cover: "assets/covers/mn1.JPG",
        covers: [
            "assets/covers/mn1.JPG",
            "assets/covers/mn2.JPG",
            "assets/covers/mn3.JPG",
            "assets/covers/mn4.JPG",
            "assets/covers/mn5.JPG",
            "assets/covers/mn6.JPG",
            "assets/covers/mn7.JPG",
            "assets/covers/mn8.JPG",
            "assets/covers/mn9.JPG",
            "assets/covers/mn10.jpg",
            "assets/covers/mn11.JPG",
            "assets/covers/mn12.JPG"
        ],
        link: "https://drive.google.com/drive/folders/17XFmsEJWzuGq97ALH4JKM3G8HJ75IFMX?usp=sharing",
        access: "public"
    },
    {
        id: 13,
        title: "Upacara Bendera",
        category: "Sekolah",
        description: "Flag Ceremony SMAN Agam Cendekia (foto upacara hanya bertahan 1 bulan, karena drive terus dibersihkan).",
        date: "July - Agustus 2026",
        photos: 208,
        unlimited: false,
        featured: false,
        cover: "assets/covers/.JPG",
        covers: [
            "assets/covers/.JPG",
            "assets/covers/.JPG",
            "assets/covers/.JPG",
            "assets/covers/.JPG",
            "assets/covers/.JPG"
        ],
        link: "https://drive.google.com/drive/folders/19LmHetvG1CTdUk9c6OvxDmSphPoKeYoq?usp=sharing",
        access: "public"
    },
    {
        id: 14,
        title: "Pelantikan Sispala 2026",
        category: "Organisasi",
        description: "The excitement of exploring nature with the Sispala during the 2026 membership induction ceremony.",
        date: "16 Mei 2026",
        photos: 589,
        unlimited: false,
        featured: false,
        cover: "assets/covers/ss1.JPG",
        covers: [
            "assets/covers/ss1.JPG",
            "assets/covers/ss2.JPG",
            "assets/covers/ss3.jpg",
            "assets/covers/ss4.JPG",
            "assets/covers/.JPG"
        ],
        link: "https://drive.google.com/drive/folders/15bMMpZ1kc_xXtNB6gcX8xxcmZcIbHiR_?usp=sharing",
        access: "public"
    },
    {
      id: 15,
        title: "Last Dance of Samapta",
        category: "Sekolah",
        description: "Last samapta test at Cende, officially done and dusted! 💪",
        date: "12 Desember 2026",
        photos: 813,
        unlimited: false,
        featured: false,
        cover: "assets/covers/ls1.JPG",
        covers: [
            "assets/covers/ls1.JPG",
            "assets/covers/ls2.JPG",
            "assets/covers/ls3.JPG",
            "assets/covers/ls4.JPG",
            "assets/covers/ls5.JPG"
             ],
        link: "https://drive.google.com/drive/folders/1NSlyeq5FH2sM-glNiYy_y-BPNDK4Y79g",
        access: "public"
    },
    {
      id: 16,
        title: "Sertijab MPK x Debat OSIS",
        category: "Organisasi",
        description: "Passing the torch of leadership and sparking bold visions for the future.",
        date: " November 2026",
        photos: 374,
        unlimited: false,
        featured: false,
        cover: "assets/covers/mpk1.JPG",
        covers: [
            "assets/covers/mpk1.JPG",
            "assets/covers/mpk2.JPG",
            "assets/covers/mpk3.JPG"
             ],
        link: "https://drive.google.com/drive/folders/1rrVse3MOzL0SWsEoAZwbV86wKfuaAiK4",
    },
    {
    id: 17,
        title: "Pemilos dan Pelantikan OSIS",
        category: "Organisasi",
        description: "One voice, one vote, shaping the next chapter of our school.",
        date: " November 2026",
        photos: 257,
        unlimited: false,
        featured: false,
        cover: "assets/covers/os1.JPG",
        covers: [
            "assets/covers/os1.JPG",
            "assets/covers/os2.JPG",
            "assets/covers/os3.JPG",
            "assets/covers/os4.JPG",
            "assets/covers/os5.JPG",
            "assets/covers/os6.JPG",
            "assets/covers/os7.JPG",
            "assets/covers/os8.JPG",
            "assets/covers/os9.JPG",
            "assets/covers/os10.JPG",
            "assets/covers/os11.JPG",
            "assets/covers/os12.JPG"
             ],
        links:[
            {
            title:"Pemilos",
            link:"https://drive.google.com/drive/folders/15n2HrIIj1ZZ2yH0Y-yqVEByrFyUJFqr3",
            },
            {
                title: "Pelantikan OSIS 27",
                link:"https://drive.google.com/drive/folders/1Ynvi0gho9Y8NYR87-Q1Rxn1iw7w1RipS",
            }
            ]
    },
    {
      id: 18,
        title: "Last Classmeet Olahraga x MTG",
        category: "Sekolah",
        description: "Bringing the energy, the laughs, and the best memories to the court! 🏆🔥",
        date: " Desember 2026",
        photos: 348,
        unlimited: false,
        featured: false,
        cover: "assets/covers/ol1.JPG",
        covers: [
            "assets/covers/ol1.JPG",
            "assets/covers/mt1.JPG",
            "assets/covers/ol2.JPG",
            "assets/covers/mt2.JPG",
            "assets/covers/ol3.JPG",
            "assets/covers/mt3.JPG",
            "assets/covers/ol4.JPG",
            "assets/covers/mt4.JPG",
            "assets/covers/ol5.JPG",
            "assets/covers/mt5.JPG"
             ],
        links:[ 
            {
                title:"Olahraga",
                link:"https://drive.google.com/drive/folders/1rrVse3MOzL0SWsEoAZwbV86wKfuaAiK4",
            },
            {
                title:"Multi Talent Games",
                link:"https://drive.google.com/drive/folders/15SxtIj7xzL8Epk9m8JKKFbTBXcuOpoEx",
            }
        ]
    }
];
window.albums = albums;
(function () {
    function addBadges() {
        var container = document.getElementById("albumContainer");
        if (!container) return;
        var cards = container.querySelectorAll(".album-card");
        var filtered = window.App && App.state && Array.isArray(App.state.filteredAlbums) ? App.state.filteredAlbums : albums;
        cards.forEach(function (card, index) {
            var content = card.querySelector(".album-content");
            var album = filtered[index];
            if (!content || !album || content.querySelector(".album-access-badge")) return;
            var isPublic = album.access === "public";
            var badge = document.createElement("span");
            badge.className = "album-access-badge " + (isPublic ? "access-public" : "access-belajar");
            badge.textContent = isPublic ? "🌐 Akun bebas" : "🎓 belajar.id";
            badge.title = isPublic ? "Link dapat dibuka dengan akun bebas" : "Link memerlukan akun belajar.id";
            content.appendChild(badge);
        });
    }
    function setupBadges() {
        var container = document.getElementById("albumContainer");
        if (!container) return;
        var style = document.createElement("style");
        style.id = "album-access-badge-style";
        if (!document.getElementById(style.id)) {
            style.textContent = ".album-content{position:relative}.album-access-badge{position:absolute;top:18px;right:18px;display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border:1px solid rgba(255,255,255,.12);border-radius:999px;background:rgba(15,23,42,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-size:.72rem;font-weight:700;line-height:1;color:#e2e8f0;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.12)}.album-access-badge.access-public{color:#93c5fd}.album-access-badge.access-belajar{color:#fcd34d}@media(max-width:560px){.album-access-badge{top:15px;right:15px;padding:6px 8px;font-size:.67rem}}";
            document.head.appendChild(style);
        }
        addBadges();
        new MutationObserver(function () { requestAnimationFrame(addBadges); }).observe(container, { childList:true, subtree:true });
    }
    function updateFooterCredit() {
        document.querySelectorAll(".footer-bottom span").forEach(function (el) { el.textContent = "Made by gamdih"; });
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { setTimeout(setupBadges, 0); updateFooterCredit(); });
    } else {
        setTimeout(setupBadges, 0); updateFooterCredit();
    }
})();

(function () {
    function fixAlbumLinks() {
        var container = document.getElementById("albumContainer");
        if (!container) return;
        container.querySelectorAll(".album-card").forEach(function (card) {
            var titleEl = card.querySelector(".album-title");
            var button = card.querySelector(".open-button");
            if (!titleEl || !button) return;
            var album = albums.find(function (item) { return item.title === titleEl.textContent.trim(); });
            if (!album) return;
            button.dataset.albumId = String(album.id);
            button.onclick = function (event) {
                event.preventDefault();
                var selected = albums.find(function (item) { return String(item.id) === button.dataset.albumId; });
                if (!selected) return;
                if (Array.isArray(selected.links) && selected.links.length) {
                    if (window.App && typeof App.openAlbumLinks === "function") App.openAlbumLinks(selected);
                } else if (selected.link) {
                    window.open(selected.link, "_blank", "noopener,noreferrer");
                }
            };
        });
    }
    function startFix() {
        fixAlbumLinks();
        var container = document.getElementById("albumContainer");
        if (!container) return;
        new MutationObserver(function () { requestAnimationFrame(fixAlbumLinks); }).observe(container, { childList:true, subtree:true });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(startFix, 50); });
    else setTimeout(startFix, 50);
})();
