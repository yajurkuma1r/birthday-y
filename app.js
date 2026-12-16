(() => {
  const content = window.BIRTHDAY_CONTENT;
  if (!content) return;

  // Stage elements
  const splashEl = document.getElementById("intro-splash");
  const profileGateEl = document.getElementById("profile-gate");
  const mainAppEl = document.getElementById("main-app");
  const profileBtn = document.getElementById("profile-yashasvi");

  // Navbar & navigation actions
  const navbar = document.getElementById("navbar");
  const replayIntroBtn = document.getElementById("replay-intro-btn");
  const switchProfileBtn = document.getElementById("switch-profile-btn");
  const navLinks = document.querySelectorAll(".nav-link");

  // Hero elements
  const heroVideo = document.getElementById("hero-video");
  const heroPlayBtn = document.getElementById("hero-play-btn");
  const heroPlayIcon = document.getElementById("hero-play-icon");
  const heroPlayLabel = document.getElementById("hero-play-label");
  const heroMuteBtn = document.getElementById("hero-mute-btn");
  const heroMuteIcon = document.getElementById("hero-mute-icon");
  const heroMuteLabel = document.getElementById("hero-mute-label");
  const heroProgressBar = document.getElementById("hero-progress-bar");
  const heroFullscreenBtn = document.getElementById("hero-fullscreen-btn");

  // Rows & Notebook Message
  const memoriesRow = document.getElementById("memories-row");
  const momentsRow = document.getElementById("moments-row");
  const notebookPagesEl = document.getElementById("notebook-pages");
  const notebookLeftCover = document.getElementById("notebook-left-cover");
  const notebookPrevBtn = document.getElementById("notebook-prev-btn");
  const notebookNextBtn = document.getElementById("notebook-next-btn");
  const notebookPageStatus = document.getElementById("notebook-page-status");

  // Video Modal
  const videoModal = document.getElementById("video-modal");
  const closeVideoModalBtn = document.getElementById("close-video-modal");
  const prevVideoBtn = document.getElementById("prev-video-btn");
  const nextVideoBtn = document.getElementById("next-video-btn");
  const modalVideoPlayer = document.getElementById("modal-video-player");
  const modalVideoPlaceholder = document.getElementById("modal-video-placeholder");
  const modalVideoTag = document.getElementById("modal-video-tag");
  const modalVideoDuration = document.getElementById("modal-video-duration");
  const modalVideoTitle = document.getElementById("modal-video-title");
  const modalVideoDesc = document.getElementById("modal-video-desc");

  // Photo Modal
  const photoModal = document.getElementById("photo-modal");
  const closePhotoModalBtn = document.getElementById("close-photo-modal");
  const prevPhotoBtn = document.getElementById("prev-photo-btn");
  const nextPhotoBtn = document.getElementById("next-photo-btn");
  const modalPhotoImg = document.getElementById("modal-photo-img");
  const modalPhotoPlaceholder = document.getElementById("modal-photo-placeholder");
  const modalPlaceholderTitle = document.getElementById("modal-placeholder-title");
  const modalPhotoTag = document.getElementById("modal-photo-tag");
  const modalPhotoDate = document.getElementById("modal-photo-date");
  const modalPhotoTitle = document.getElementById("modal-photo-title");
  const modalPhotoCaption = document.getElementById("modal-photo-caption");

  let splashTimer = null;
  let activeVideoIndex = 0;
  let activePhotoIndex = 0;
  let currentNotebookPage = 0;

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "";
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  /* ---------------------------------------------------------
     1. POPULATE CONTENT FROM data/content.js
     --------------------------------------------------------- */
  function hydrateContent() {
    document.getElementById("profile-name-text").textContent = content.profileName;
    document.getElementById("hero-series-label").textContent = content.hero.seriesLabel;
    document.getElementById("hero-title").textContent = content.hero.title;
    document.getElementById("hero-description").textContent = content.hero.description;

    const metaEl = document.getElementById("hero-meta");
    metaEl.innerHTML = `
      <span class="meta-match">${escapeHtml(content.hero.matchLabel)}</span>
      <span class="meta-year">${escapeHtml(content.hero.year)}</span>
      <span class="meta-badge">${escapeHtml(content.hero.badge)}</span>
      <span class="meta-genre">${escapeHtml(content.hero.genre)}</span>
    `;

    if (content.hero.videoSrc) {
      const source = heroVideo.querySelector("source");
      source.src = content.hero.videoSrc;
      heroVideo.load();
    }

    renderMemories();
    renderMoments();
    renderLetter();
  }

  function renderMemories() {
    memoriesRow.innerHTML = "";
    content.memories.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card";
      card.setAttribute("aria-label", `Watch ${item.title}`);

      const thumbHtml = item.videoSrc
        ? `<video src="${escapeAttr(item.videoSrc)}" muted playsinline preload="metadata"></video>`
        : `<div class="memory-placeholder-art">
             <div class="memory-placeholder-icon">▶</div>
             <span style="font-size:0.78rem;letter-spacing:0.08em;text-transform:uppercase;">Add Video</span>
           </div>`;

      const badgeClass = item.placeholder ? "card-badge-top" : "card-badge-top live";

      card.innerHTML = `
        <div class="memory-thumb">
          ${thumbHtml}
          <div class="memory-play-overlay">
            <span class="play-circle">▶</span>
          </div>
          <span class="${badgeClass}">${escapeHtml(item.tag)}</span>
          <span class="card-duration">${escapeHtml(item.duration)}</span>
        </div>
        <div class="memory-body">
          <h3 class="memory-title">${escapeHtml(item.title)}</h3>
          <p class="memory-sub">${escapeHtml(item.subtitle)}</p>
        </div>
      `;

      const thumbVideo = card.querySelector("video");
      const durationEl = card.querySelector(".card-duration");
      if (thumbVideo && durationEl) {
        thumbVideo.addEventListener("loadedmetadata", () => {
          const formatted = formatDuration(thumbVideo.duration);
          if (formatted) {
            item.duration = formatted;
            durationEl.textContent = formatted;
          }
        });
      }

      card.addEventListener("click", () => openVideoModal(index));
      memoriesRow.appendChild(card);
    });
  }

  function renderMoments() {
    momentsRow.innerHTML = "";
    content.moments.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "moment-card";
      card.setAttribute("aria-label", `View ${item.title}`);

      const numLabel = String(index + 1).padStart(2, "0");
      const visualHtml = item.photoSrc
        ? `<img class="moment-img" src="${escapeAttr(item.photoSrc)}" alt="${escapeAttr(item.title)}" loading="lazy" />`
        : `<div class="moment-placeholder-art">
             <span class="moment-number">${numLabel}</span>
           </div>`;

      card.innerHTML = `
        ${visualHtml}
        <div class="moment-overlay">
          <span class="moment-tag">${escapeHtml(item.tag)}</span>
          <h3 class="moment-title">${escapeHtml(item.title)}</h3>
          <span class="moment-date">${escapeHtml(item.date)}</span>
        </div>
      `;

      card.addEventListener("click", () => openPhotoModal(index));
      momentsRow.appendChild(card);
    });
  }

  function renderLetter() {
    document.getElementById("letter-eyebrow").textContent = content.letter.eyebrow;
    document.getElementById("letter-heading").textContent = content.letter.heading;
    document.getElementById("letter-subtitle").textContent = content.letter.subtitle;
    document.getElementById("letter-date").textContent = content.letter.dateLabel;

    const pages = content.letter.pages || [];
    notebookPagesEl.innerHTML = "";

    pages.forEach((page, index) => {
      const sheet = document.createElement("div");
      sheet.className = "notebook-sheet";
      sheet.dataset.index = String(index);

      const paragraphsHtml = page.paragraphs
        .map((text) => `<p>${escapeHtml(text)}</p>`)
        .join("");

      const stampHtml = page.stamp
        ? `<span class="final-stamp">${escapeHtml(page.stamp)}</span>`
        : "";

      const frontHint = index < pages.length - 1 ? "Click page to flip →" : "Click to close / restart ↺";

      sheet.innerHTML = `
        <div class="sheet-face sheet-front">
          <div class="sheet-header">
            <span class="sheet-part-tag">${escapeHtml(page.label)}</span>
            <span class="sheet-page-num">${index + 1} / ${pages.length}</span>
          </div>
          <div class="sheet-body ${page.isFinal ? "final-body" : ""}">
            ${paragraphsHtml}
            ${stampHtml}
          </div>
          <div class="sheet-footer">
            <span>For Yashasvi</span>
            <span class="page-curl-hint">${frontHint}</span>
          </div>
        </div>
        <div class="sheet-face sheet-back">
          <div class="sheet-back-content">
            <span class="sheet-part-tag">${escapeHtml(page.label)}</span>
            <p class="sheet-back-quote">“Happy 23rd, Yashasvi”</p>
            <span style="font-size:0.78rem;font-weight:700;">‹ Click to flip back</span>
          </div>
        </div>
      `;

      sheet.addEventListener("click", () => {
        if (sheet.classList.contains("flipped")) {
          // Clicking a flipped sheet on the left flips back to that sheet
          setNotebookPage(index);
        } else if (index < pages.length - 1) {
          // Clicking the active right sheet flips it to reveal the next part
          setNotebookPage(index + 1);
        } else {
          // Clicking the final page flips smoothly back to page 1
          setNotebookPage(0);
        }
      });

      notebookPagesEl.appendChild(sheet);
    });

    setNotebookPage(0);
  }

  function setNotebookPage(targetPage) {
    const pages = content.letter.pages || [];
    const total = pages.length;
    if (!total) return;

    currentNotebookPage = Math.max(0, Math.min(targetPage, total - 1));
    const sheets = notebookPagesEl.querySelectorAll(".notebook-sheet");

    sheets.forEach((sheet, i) => {
      if (i < currentNotebookPage) {
        sheet.classList.add("flipped");
        sheet.style.zIndex = String(10 + i);
      } else {
        sheet.classList.remove("flipped");
        sheet.style.zIndex = String(total - i);
      }
    });

    notebookPageStatus.textContent = `Page ${currentNotebookPage + 1} of ${total}`;
    notebookPrevBtn.disabled = currentNotebookPage === 0;
    notebookNextBtn.textContent =
      currentNotebookPage === total - 1 ? "Read Again ↺" : "Flip Page ›";
  }

  notebookPrevBtn.addEventListener("click", () => {
    if (currentNotebookPage > 0) setNotebookPage(currentNotebookPage - 1);
  });

  notebookNextBtn.addEventListener("click", () => {
    const total = (content.letter.pages || []).length;
    if (currentNotebookPage < total - 1) {
      setNotebookPage(currentNotebookPage + 1);
    } else {
      setNotebookPage(0);
    }
  });

  notebookLeftCover.addEventListener("click", () => {
    if (currentNotebookPage > 0) setNotebookPage(currentNotebookPage - 1);
  });

  /* ---------------------------------------------------------
     2. STAGE TRANSITIONS (SPLASH -> PROFILE -> HERO VIDEO)
     --------------------------------------------------------- */
  function startIntroSplash() {
    clearTimeout(splashTimer);
    heroVideo.pause();

    mainAppEl.classList.add("hidden");
    profileGateEl.classList.add("hidden");
    splashEl.classList.remove("hidden", "fade-out");

    // Re-trigger SVG animations cleanly when replayed
    const svg = splashEl.querySelector(".y-ribbon-svg");
    if (svg) {
      const clone = svg.cloneNode(true);
      svg.parentNode.replaceChild(clone, svg);
    }

    splashTimer = setTimeout(() => {
      splashEl.classList.add("fade-out");
      profileGateEl.classList.remove("hidden");
      setTimeout(() => {
        splashEl.classList.add("hidden");
      }, 560);
    }, 2900);
  }

  async function enterAsYashasvi() {
    profileGateEl.classList.add("hidden");
    mainAppEl.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });

    // Start the attached intro video right away upon clicking the profile!
    heroVideo.currentTime = 0;
    heroVideo.muted = false;
    try {
      await heroVideo.play();
      syncHeroControls();
    } catch {
      // Fallback if browser policy blocks unmuted playback
      heroVideo.muted = true;
      try {
        await heroVideo.play();
      } catch {
        // Ignore if autoplay is strictly blocked
      }
      syncHeroControls();
    }
  }

  function returnToProfileGate() {
    heroVideo.pause();
    mainAppEl.classList.add("hidden");
    profileGateEl.classList.remove("hidden");
  }

  /* ---------------------------------------------------------
     3. HERO VIDEO CONTROLS
     --------------------------------------------------------- */
  function syncHeroControls() {
    if (heroVideo.paused) {
      heroPlayIcon.textContent = "▶";
      heroPlayLabel.textContent = "Play";
    } else {
      heroPlayIcon.textContent = "❚❚";
      heroPlayLabel.textContent = "Pause";
    }

    if (heroVideo.muted) {
      heroMuteIcon.textContent = "🔇";
      heroMuteLabel.textContent = "Muted";
    } else {
      heroMuteIcon.textContent = "🔊";
      heroMuteLabel.textContent = "Sound On";
    }
  }

  heroPlayBtn.addEventListener("click", async () => {
    if (heroVideo.paused) {
      await heroVideo.play();
    } else {
      heroVideo.pause();
    }
    syncHeroControls();
  });

  heroMuteBtn.addEventListener("click", () => {
    heroVideo.muted = !heroVideo.muted;
    syncHeroControls();
  });

  heroVideo.addEventListener("timeupdate", () => {
    if (!heroVideo.duration) return;
    const pct = (heroVideo.currentTime / heroVideo.duration) * 100;
    heroProgressBar.style.width = `${pct}%`;
  });

  heroVideo.addEventListener("play", syncHeroControls);
  heroVideo.addEventListener("pause", syncHeroControls);

  heroFullscreenBtn.addEventListener("click", () => {
    openVideoModal(0);
  });

  /* ---------------------------------------------------------
     4. MODALS (VIDEO & PHOTO LIGHTBOX)
     --------------------------------------------------------- */
  function openVideoModal(index) {
    activeVideoIndex = typeof index === "number" ? index : 0;
    heroVideo.pause();
    syncHeroControls();
    renderVideoModal();
    videoModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function renderVideoModal() {
    const item = content.memories[activeVideoIndex];
    if (!item) return;

    modalVideoTag.textContent = item.tag || "MEMORY";
    modalVideoDuration.textContent = item.duration || "";
    modalVideoTitle.textContent = item.title;
    modalVideoDesc.textContent = item.description || "";

    if (item.videoSrc) {
      modalVideoPlaceholder.classList.add("hidden");
      modalVideoPlayer.classList.remove("hidden");
      modalVideoPlayer.src = item.videoSrc;
      modalVideoPlayer.currentTime = 0;
      modalVideoPlayer.play().catch(() => {});
    } else {
      modalVideoPlayer.pause();
      modalVideoPlayer.removeAttribute("src");
      modalVideoPlayer.classList.add("hidden");
      modalVideoPlaceholder.classList.remove("hidden");
    }
  }

  function stepVideo(delta) {
    const total = content.memories.length;
    activeVideoIndex = (activeVideoIndex + delta + total) % total;
    renderVideoModal();
  }

  function closeVideoModal() {
    modalVideoPlayer.pause();
    modalVideoPlayer.removeAttribute("src");
    videoModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function openPhotoModal(index) {
    activePhotoIndex = index;
    renderPhotoModal();
    photoModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function renderPhotoModal() {
    const item = content.moments[activePhotoIndex];
    if (!item) return;

    modalPhotoTag.textContent = item.tag || "MOMENT";
    modalPhotoDate.textContent = item.date || "";
    modalPhotoTitle.textContent = item.title;
    modalPhotoCaption.textContent = item.caption || "";

    if (item.photoSrc) {
      modalPhotoPlaceholder.classList.add("hidden");
      modalPhotoImg.classList.remove("hidden");
      modalPhotoImg.src = item.photoSrc;
      modalPhotoImg.alt = item.title;
    } else {
      modalPhotoImg.classList.add("hidden");
      modalPhotoImg.removeAttribute("src");
      modalPlaceholderTitle.textContent = `${item.title} — Frame Ready`;
      modalPhotoPlaceholder.classList.remove("hidden");
    }
  }

  function closePhotoModal() {
    photoModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function stepPhoto(delta) {
    const total = content.moments.length;
    activePhotoIndex = (activePhotoIndex + delta + total) % total;
    renderPhotoModal();
  }

  closeVideoModalBtn.addEventListener("click", closeVideoModal);
  prevVideoBtn.addEventListener("click", () => stepVideo(-1));
  nextVideoBtn.addEventListener("click", () => stepVideo(1));
  closePhotoModalBtn.addEventListener("click", closePhotoModal);
  prevPhotoBtn.addEventListener("click", () => stepPhoto(-1));
  nextPhotoBtn.addEventListener("click", () => stepPhoto(1));

  videoModal.addEventListener("click", (e) => {
    if (e.target === videoModal) closeVideoModal();
  });

  photoModal.addEventListener("click", (e) => {
    if (e.target === photoModal) closePhotoModal();
  });

  document.addEventListener("keydown", (e) => {
    if (!videoModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeVideoModal();
      if (e.key === "ArrowLeft") stepVideo(-1);
      if (e.key === "ArrowRight") stepVideo(1);
    } else if (!photoModal.classList.contains("hidden")) {
      if (e.key === "Escape") closePhotoModal();
      if (e.key === "ArrowLeft") stepPhoto(-1);
      if (e.key === "ArrowRight") stepPhoto(1);
    }
  });

  /* ---------------------------------------------------------
     5. CAROUSEL ARROWS & NAVBAR SCROLL STATE
     --------------------------------------------------------- */
  document.querySelectorAll(".row-arrow-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.scrollTarget;
      const dir = Number(btn.dataset.dir) || 1;
      const row = document.getElementById(targetId);
      if (row) {
        row.scrollBy({ left: dir * 480, behavior: "smooth" });
      }
    });
  });

  window.addEventListener("scroll", () => {
    if (window.scrollY > 30) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }

    const sections = ["hero", "memories", "moments", "message"];
    let current = "hero";
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 180) {
        current = id;
      }
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${current}`);
    });
  });

  /* ---------------------------------------------------------
     6. HELPERS & INIT
     --------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  profileBtn.addEventListener("click", enterAsYashasvi);
  replayIntroBtn.addEventListener("click", startIntroSplash);
  switchProfileBtn.addEventListener("click", returnToProfileGate);

  hydrateContent();
  startIntroSplash();
})();
