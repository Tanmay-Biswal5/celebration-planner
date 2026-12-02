document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  setText("dad-name", DAD_NAME);
  setText("intro-line", INTRO_LINE);
  setText("birthday-message", BIRTHDAY_MESSAGE);
  setText("note-message", NOTE_MESSAGE);
  setText("signature", "— With love, " + MY_NAME);
  setText("footer-credit", "Made with love by " + MY_NAME);

  // Use friendly placeholders whenever a personal photo has not been added yet.
  const heroImage = $("hero-photo");
  const heroFrame = heroImage.closest(".photo-frame");
  heroImage.addEventListener("error", () => { heroImage.hidden = true; heroFrame.classList.add("image-missing"); heroFrame.classList.remove("image-loaded"); });
  heroImage.addEventListener("load", () => { heroImage.hidden = false; heroFrame.classList.remove("image-missing"); heroFrame.classList.add("image-loaded"); });

  // Photo gallery and keyboard-accessible lightbox.
  const lightbox = $("lightbox");
  const closeLightbox = () => { lightbox.hidden = true; document.body.classList.remove("no-scroll"); };
  const memoryCards = [];
  PHOTOS.forEach((photo, index) => {
    const card = document.createElement("figure"); card.className = "memory-card reveal";
    const frame = document.createElement("div"); frame.className = "memory-frame";
    const img = document.createElement("img"); img.src = photo.src; img.alt = photo.alt || photo.caption || ("Family memory " + (index + 1)); img.loading = "lazy"; img.decoding = "async";
    img.addEventListener("error", () => { img.hidden = true; frame.classList.add("image-missing"); frame.classList.remove("image-loaded"); });
    img.addEventListener("load", () => { img.hidden = false; frame.classList.remove("image-missing"); frame.classList.add("image-loaded"); });
    const fallback = document.createElement("div"); fallback.className = "memory-fallback";
    const number = document.createElement("span"); number.textContent = String(index + 1).padStart(2, "0");
    const hint = document.createElement("p"); hint.textContent = "A photo from the family album goes here.";
    fallback.append(number, hint); frame.append(img, fallback);
    const button = document.createElement("button"); button.type = "button"; button.className = "memory-open"; button.setAttribute("aria-label", "Open photo: " + photo.caption); button.append(frame);
    const caption = document.createElement("figcaption"); caption.textContent = photo.caption;
    button.addEventListener("click", () => {
      if (!img.complete || !img.naturalWidth || img.hidden) return;
      $("lightbox-image").src = img.src; $("lightbox-image").alt = img.alt; $("lightbox-caption").textContent = caption.textContent;
      lightbox.hidden = false; document.body.classList.add("no-scroll"); $("lightbox-close").focus();
    });
    const controls = document.createElement("div"); controls.className = "inline-photo-controls";
    const fileInput = document.createElement("input"); fileInput.type = "file"; fileInput.accept = "image/jpeg,image/png,image/webp"; fileInput.hidden = true; fileInput.id = "memory-photo-input-" + index;
    const uploadLabel = document.createElement("label"); uploadLabel.className = "button button-quiet inline-upload-btn"; uploadLabel.htmlFor = fileInput.id; uploadLabel.textContent = "Upload photo";
    const removeBtn = document.createElement("button"); removeBtn.type = "button"; removeBtn.className = "button button-quiet inline-remove-btn"; removeBtn.textContent = "Remove"; removeBtn.hidden = true;
    controls.append(uploadLabel, fileInput, removeBtn);
    card.append(button, controls, caption); $("photo-grid").append(card);
    memoryCards.push({ index, defaultSrc: photo.src, frame, img, fileInput, removeBtn, caption });
  });
  $("lightbox-close").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !lightbox.hidden) closeLightbox(); });

  // Reasons cards.
  REASONS.forEach((reason, index) => {
    const card = document.createElement("article"); card.className = "reason-card reveal tone-" + ((index % 4) + 1);
    const emoji = document.createElement("span"); emoji.className = "reason-emoji"; emoji.setAttribute("aria-hidden", "true"); emoji.textContent = reason.emoji;
    const text = document.createElement("p"); text.textContent = reason.text;
    const count = document.createElement("small"); count.textContent = String(index + 1).padStart(2, "0");
    card.append(emoji, text, count); $("reasons-grid").append(card);
  });

  // Surprise note and optional confetti.
  const confettiReady = () => typeof window.confetti === "function";
  const celebrate = () => {
    if (reducedMotion || !confettiReady()) return;
    window.confetti({ particleCount: 55, spread: 62, startVelocity: 34, origin: { y: 0.68 }, colors: ["#9e5139", "#d9ad70", "#ece1cf", "#716b5c"] });
  };
  $("surprise-button").addEventListener("click", () => {
    $("surprise-message").textContent = SURPRISE_MESSAGE; $("surprise-message").hidden = false; $("surprise-button").hidden = true; celebrate();
  });
  if (!reducedMotion) window.addEventListener("load", () => {
    if (confettiReady()) window.confetti({ particleCount: 20, spread: 48, startVelocity: 24, origin: { y: 0.7 }, colors: ["#9e5139", "#d9ad70", "#716b5c"] });
  }, { once: true });

  // Vertical / alternating family timeline.
  TIMELINE.forEach((item) => {
    const card = document.createElement("article"); card.className = "timeline-item reveal";
    const marker = document.createElement("span"); marker.className = "timeline-marker"; marker.setAttribute("aria-hidden", "true");
    const year = document.createElement("p"); year.className = "timeline-year"; year.textContent = item.year;
    const title = document.createElement("h3"); title.textContent = item.title;
    const text = document.createElement("p"); text.textContent = item.text;
    card.append(marker, year, title, text); $("timeline-list").append(card);
  });

  // Five-question quiz with instant feedback and a restart screen.
  let quizIndex = 0, score = 0, answered = false, finished = false;
  const renderQuiz = () => {
    answered = false; finished = false; $("quiz-feedback").textContent = ""; $("quiz-feedback").className = "quiz-feedback";
    $("quiz-next").disabled = true; $("quiz-next").textContent = quizIndex === QUIZ.length - 1 ? "See my score" : "Next question";
    $("quiz-progress").textContent = "Question " + (quizIndex + 1) + " of " + QUIZ.length;
    $("quiz-progress-fill").style.width = (quizIndex / QUIZ.length * 100) + "%";
    const q = QUIZ[quizIndex], host = $("quiz-content"); host.replaceChildren();
    const heading = document.createElement("h3"); heading.className = "quiz-question"; heading.textContent = q.question;
    const options = document.createElement("div"); options.className = "quiz-options";
    q.options.forEach((option, optionIndex) => {
      const choice = document.createElement("button"); choice.type = "button"; choice.className = "quiz-option"; choice.textContent = option;
      choice.addEventListener("click", () => {
        if (answered) return; answered = true;
        const correct = optionIndex === q.answerIndex; if (correct) score++;
        [...options.children].forEach((button, i) => { button.disabled = true; if (i === q.answerIndex) button.classList.add("correct"); else if (i === optionIndex) button.classList.add("incorrect"); });
        $("quiz-feedback").textContent = (correct ? "That's right! " : "Not quite! ") + (q.funFact || "");
        $("quiz-feedback").classList.add(correct ? "is-correct" : "is-incorrect"); $("quiz-next").disabled = false;
      });
      options.append(choice);
    });
    host.append(heading, options);
  };
  const renderScore = () => {
    finished = true; $("quiz-progress").textContent = "All done"; $("quiz-progress-fill").style.width = "100%"; $("quiz-content").replaceChildren();
    const title = document.createElement("h3"); title.className = "quiz-question score-title"; title.textContent = "You scored " + score + " out of " + QUIZ.length + ".";
    const note = document.createElement("p"); note.className = "score-note";
    note.textContent = score === QUIZ.length ? "Full marks! You know Muna very well." : score >= Math.ceil(QUIZ.length / 2) ? "Not bad at all. You clearly know him pretty well." : "Looks like it's time for a few more family conversations.";
    $("quiz-content").append(title, note); $("quiz-feedback").textContent = "Thanks for playing. The real prize is getting to celebrate him.";
    $("quiz-next").disabled = false; $("quiz-next").textContent = "Try again";
  };
  $("quiz-next").addEventListener("click", () => {
    if (finished) { quizIndex = 0; score = 0; renderQuiz(); }
    else if (answered && quizIndex < QUIZ.length - 1) { quizIndex++; renderQuiz(); }
    else if (answered) renderScore();
  });
  renderQuiz();

  // Family wishes and optional Google Form button.
  WISHES.forEach((wish, index) => {
    const card = document.createElement("article"); card.className = "wish-card wish-" + ((index % 3) + 1) + " reveal";
    const message = document.createElement("p"); message.textContent = "“" + wish.message + "”";
    const name = document.createElement("p"); name.className = "wish-name"; name.textContent = "— " + wish.name;
    card.append(message, name); $("wishes-grid").append(card);
  });
  if (WISH_FORM_URL.trim()) { $("wish-form-button").href = WISH_FORM_URL; $("wish-form-button").hidden = false; }

  // Music is optional and never autoplays. Hide the toggle if no file exists.
  const music = $("background-music"), musicButton = $("music-toggle");
  music.src = MUSIC_FILE; music.load();
  music.addEventListener("canplay", () => { musicButton.hidden = false; }, { once: true });
  music.addEventListener("error", () => { musicButton.hidden = true; }, { once: true });
  musicButton.addEventListener("click", async () => {
    if (music.paused) { try { await music.play(); musicButton.textContent = "♪ Music: on"; } catch { musicButton.textContent = "♪ Music unavailable"; } }
    else { music.pause(); musicButton.textContent = "♪ Music: off"; }
  });

  // Share the live page through the phone's share sheet or WhatsApp Web.
  $("share-button").addEventListener("click", async () => {
    const share = { title: "A little something for " + DAD_NAME, text: "A birthday page made with love for " + DAD_NAME + " ♥", url: window.location.href };
    if (navigator.share) { try { await navigator.share(share); } catch { /* The share sheet was dismissed. */ } }
    else window.open("https://wa.me/?text=" + encodeURIComponent(share.text + " " + share.url), "_blank", "noopener,noreferrer");
  });

  // Fade items in on scroll unless reduced motion is enabled.
  const revealItems = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) revealItems.forEach((item) => item.classList.add("is-visible"));
  else {
    const observer = new IntersectionObserver((entries, activeObserver) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); activeObserver.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  }

  // Shared family photo wall. Uploads stay pending until a site owner approves them.
  const supabaseConfig = window.BIRTHDAY_SUPABASE_CONFIG;
  const sharedPhotoForm = $("shared-photo-form");
  if (sharedPhotoForm && window.supabase && supabaseConfig?.url && supabaseConfig?.key) {
    const db = window.supabase.createClient(supabaseConfig.url, supabaseConfig.key);
    const wall = $("shared-photo-grid");
    const status = $("photo-upload-status");
    const submitButton = $("photo-submit-button");
    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    const loadApprovedPhotos = async () => {
      const { data, error } = await db.from("birthday_photos")
        .select("id,uploader_name,caption,object_path,created_at")
        .eq("status", "approved").order("created_at", { ascending: false }).limit(60);
      if (error) { wall.innerHTML = '<p class="shared-wall-empty">The shared album is temporarily unavailable. Please try again later.</p>'; return; }
      wall.replaceChildren();
      if (!data?.length) { const empty = document.createElement("p"); empty.className = "shared-wall-empty"; empty.textContent = "No approved photos yet. Be the first to share a family memory."; wall.append(empty); return; }
      for (const item of data) {
        const { data: signedData, error: signedError } = await db.storage.from("birthday-photos").createSignedUrl(item.object_path, 3600);
        if (signedError || !signedData?.signedUrl) continue;
        const figure = document.createElement("figure"); figure.className = "shared-photo-card";
        const img = document.createElement("img"); img.src = signedData.signedUrl; img.alt = item.caption || "Shared family memory"; img.loading = "lazy";
        const caption = document.createElement("figcaption");
        const name = document.createElement("strong"); name.textContent = item.uploader_name;
        caption.append(name, document.createTextNode(item.caption || "A family memory"));
        figure.append(img, caption); wall.append(figure);
      }
      if (!wall.children.length) { const empty = document.createElement("p"); empty.className = "shared-wall-empty"; empty.textContent = "No approved photos yet. Be the first to share a family memory."; wall.append(empty); }
    };
    sharedPhotoForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = $("photo-uploader-name").value.trim();
      const caption = $("photo-caption").value.trim();
      const file = $("photo-file").files?.[0];
      if (!name || !file) { status.textContent = "Please add your name and choose a photo."; return; }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
        status.textContent = "Please choose a JPG, PNG or WebP image under 5 MB."; return;
      }
      submitButton.disabled = true; submitButton.textContent = "Sending…"; status.textContent = "Uploading your photo securely…";
      const extension = ({ "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp" })[file.type];
      const objectPath = crypto.randomUUID() + "." + extension;
      try {
        const { error: uploadError } = await db.storage.from("birthday-photos").upload(objectPath, file, {
          contentType: file.type, upsert: false
        });
        if (uploadError) throw uploadError;
        const { error: rowError } = await db.from("birthday_photos").insert({
          uploader_name: name, caption: caption, object_path: objectPath, status: "pending"
        });
        if (rowError) {
          await db.storage.from("birthday-photos").remove([objectPath]);
          throw rowError;
        }
        sharedPhotoForm.reset();
        status.textContent = "Thank you! Your photo has been submitted and will appear for everyone after approval.";
      } catch (error) {
        status.textContent = "Sorry, the upload could not be completed. Please try again later.";
        console.error("Shared photo submission failed:", error);
      } finally {
        submitButton.disabled = false; submitButton.textContent = "Send photo for approval";
      }
    });
    loadApprovedPhotos();
  } else if (sharedPhotoForm) {
    $("photo-upload-status").textContent = "The shared photo wall is not configured yet. Please try again later.";
  }

  // Inline text editing and direct image upload (persisted in localStorage).
  const EDIT_STORAGE_KEY = "dad_birthday_edits_v1";
  const loadEdits = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(EDIT_STORAGE_KEY) || "{}");
      return { texts: parsed.texts || {}, heroPhoto: parsed.heroPhoto || null, memoryPhotos: parsed.memoryPhotos || {} };
    } catch {
      return { texts: {}, heroPhoto: null, memoryPhotos: {} };
    }
  };
  let edits = loadEdits();
  const editToggleBtn = $("edit-toggle-button");
  const editResetBtn = $("edit-reset-button");
  const editBanner = $("edit-banner");
  const editSaveStatus = $("edit-save-status");
  let isEditing = !new URLSearchParams(window.location.search).has("preview");

  const setSaveStatus = (msg, isError = false) => {
    if (!editSaveStatus) return;
    editSaveStatus.textContent = msg;
    editSaveStatus.classList.toggle("is-error", isError);
  };

  const saveEdits = () => {
    try {
      localStorage.setItem(EDIT_STORAGE_KEY, JSON.stringify(edits));
      setSaveStatus("Saved");
    } catch {
      setSaveStatus("Storage full — try a smaller image", true);
    }
  };

  const compressImage = (file, maxDim = 1200, quality = 0.85) => new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) { reject(new Error("Please choose a valid image file.")); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image format."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) { height = Math.round((height * maxDim) / width); width = maxDim; }
          else { width = Math.round((width * maxDim) / height); height = maxDim; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        const outType = file.type === "image/png" ? "image/png" : "image/jpeg";
        resolve(canvas.toDataURL(outType, quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });

  const editableItems = [];
  const registerEditable = (el, key) => {
    if (!el) return;
    el.dataset.editable = key;
    if (edits.texts[key] !== undefined) el.textContent = edits.texts[key];
    el.addEventListener("input", () => {
      edits.texts[key] = el.textContent;
      saveEdits();
    });
    editableItems.push(el);
  };

  registerEditable($("intro-line"), "intro-line");
  registerEditable($("dad-name"), "dad-name");
  registerEditable($("birthday-message"), "birthday-message");
  registerEditable(document.querySelector(".photo-card figcaption"), "hero-caption");
  registerEditable(document.querySelector(".margin-note"), "margin-note");
  registerEditable(document.querySelector("#note .section-kicker"), "note-kicker");
  registerEditable(document.querySelector("#note h2"), "note-heading");
  registerEditable($("note-message"), "note-message");
  registerEditable($("signature"), "signature");
  registerEditable($("surprise-message"), "surprise-message");
  registerEditable($("footer-credit"), "footer-credit");

  document.querySelectorAll(".section-heading .section-kicker").forEach((el, i) => registerEditable(el, "sec-kicker-" + i));
  document.querySelectorAll(".section-heading h2").forEach((el, i) => registerEditable(el, "sec-h2-" + i));
  document.querySelectorAll(".section-aside").forEach((el, i) => registerEditable(el, "sec-aside-" + i));
  registerEditable(document.querySelector(".surprise-paper .section-kicker"), "surprise-kicker");
  registerEditable(document.querySelector(".surprise-paper h2"), "surprise-h2");
  registerEditable(document.querySelector(".wishes-note"), "wishes-note");

  document.querySelectorAll("#photo-grid .memory-card figcaption").forEach((el, i) => registerEditable(el, "memory-caption-" + i));
  document.querySelectorAll("#reasons-grid .reason-card p").forEach((el, i) => registerEditable(el, "reason-text-" + i));
  document.querySelectorAll("#timeline-list .timeline-item").forEach((item, i) => {
    registerEditable(item.querySelector(".timeline-year"), "timeline-year-" + i);
    registerEditable(item.querySelector("h3"), "timeline-title-" + i);
    registerEditable(item.querySelector("p:last-child"), "timeline-text-" + i);
  });
  document.querySelectorAll("#wishes-grid .wish-card").forEach((card, i) => {
    registerEditable(card.querySelector("p:first-child"), "wish-msg-" + i);
    registerEditable(card.querySelector(".wish-name"), "wish-name-" + i);
  });

  // Hero photo upload + drag-and-drop
  const heroInput = $("hero-photo-input");
  const heroRemove = $("hero-photo-remove");
  const defaultHeroSrc = heroImage.getAttribute("src");
  const applyHeroPhoto = () => {
    if (edits.heroPhoto) {
      heroImage.hidden = false;
      heroImage.src = edits.heroPhoto;
      if (heroRemove) heroRemove.hidden = false;
    } else {
      heroImage.src = defaultHeroSrc;
      if (heroRemove) heroRemove.hidden = true;
    }
  };
  applyHeroPhoto();

  const handleHeroUpload = async (file) => {
    try {
      edits.heroPhoto = await compressImage(file, 1200, 0.85);
      applyHeroPhoto();
      saveEdits();
    } catch (err) {
      alert(err.message || "Could not upload image.");
    }
  };
  if (heroInput) {
    heroInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) handleHeroUpload(file);
      heroInput.value = "";
    });
  }
  if (heroRemove) {
    heroRemove.addEventListener("click", () => {
      edits.heroPhoto = null;
      applyHeroPhoto();
      saveEdits();
    });
  }
  if (heroFrame) {
    heroFrame.addEventListener("click", () => {
      if (isEditing && heroInput && !edits.heroPhoto) heroInput.click();
    });
    ["dragenter", "dragover"].forEach((evt) => heroFrame.addEventListener(evt, (e) => { e.preventDefault(); if (isEditing) heroFrame.classList.add("drag-over"); }));
    ["dragleave", "drop"].forEach((evt) => heroFrame.addEventListener(evt, (e) => { e.preventDefault(); heroFrame.classList.remove("drag-over"); }));
    heroFrame.addEventListener("drop", (e) => {
      if (!isEditing) return;
      const file = e.dataTransfer?.files?.[0];
      if (file) handleHeroUpload(file);
    });
  }

  // Memory photos upload + drag-and-drop
  memoryCards.forEach(({ index, defaultSrc, frame, img, fileInput, removeBtn }) => {
    const applyMemoryPhoto = () => {
      const saved = edits.memoryPhotos[index];
      if (saved) {
        img.hidden = false;
        img.src = saved;
        removeBtn.hidden = false;
      } else {
        img.src = defaultSrc;
        removeBtn.hidden = true;
      }
    };
    applyMemoryPhoto();

    const handleMemoryUpload = async (file) => {
      try {
        edits.memoryPhotos[index] = await compressImage(file, 900, 0.82);
        applyMemoryPhoto();
        saveEdits();
      } catch (err) {
        alert(err.message || "Could not upload image.");
      }
    };
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) handleMemoryUpload(file);
      fileInput.value = "";
    });
    frame.addEventListener("click", () => {
      if (isEditing && !edits.memoryPhotos[index] && frame.classList.contains("image-missing")) {
        fileInput.click();
      }
    });
    removeBtn.addEventListener("click", () => {
      delete edits.memoryPhotos[index];
      applyMemoryPhoto();
      saveEdits();
    });
    ["dragenter", "dragover"].forEach((evt) => frame.addEventListener(evt, (e) => { e.preventDefault(); if (isEditing) frame.classList.add("drag-over"); }));
    ["dragleave", "drop"].forEach((evt) => frame.addEventListener(evt, (e) => { e.preventDefault(); frame.classList.remove("drag-over"); }));
    frame.addEventListener("drop", (e) => {
      if (!isEditing) return;
      const file = e.dataTransfer?.files?.[0];
      if (file) handleMemoryUpload(file);
    });
  });

  const applyEditMode = () => {
    document.body.classList.toggle("is-editing", isEditing);
    if (editBanner) editBanner.hidden = !isEditing;
    if (editResetBtn) editResetBtn.hidden = !isEditing;
    if (editToggleBtn) {
      editToggleBtn.textContent = isEditing ? "Preview mode" : "Edit text & photos";
      editToggleBtn.setAttribute("aria-pressed", String(isEditing));
    }
    editableItems.forEach((el) => el.setAttribute("contenteditable", isEditing ? "true" : "false"));
  };

  if (editToggleBtn) {
    editToggleBtn.addEventListener("click", () => {
      isEditing = !isEditing;
      applyEditMode();
    });
  }
  if (editResetBtn) {
    editResetBtn.addEventListener("click", () => {
      if (!confirm("Reset all edited text and uploaded photos back to defaults?")) return;
      localStorage.removeItem(EDIT_STORAGE_KEY);
      window.location.reload();
    });
  }
  applyEditMode();

});
