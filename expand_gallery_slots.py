from pathlib import Path
import re
import shutil
import subprocess

GALLERY_CSS = """
  /* Gallery expansion: 25-slot capacity (5 existing + 20 uploads) with matching aesthetic */
  .gallery-capacity-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    margin-top: 0.65rem;
    font-size: 0.9rem;
    color: #fff3c4;
  }
  .gallery-capacity-meter {
    flex: 1 1 200px;
    height: 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.16);
    overflow: hidden;
  }
  .gallery-capacity-fill {
    height: 100%;
    width: 20%;
    border-radius: 999px;
    background: linear-gradient(90deg, #ff85b3, #ffd166);
    transition: width 0.25s ease;
  }
  #galleryGrid.gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 1.15rem;
    align-items: stretch;
  }
  .gallery-item.is-uploaded {
    position: relative;
  }
  .gallery-remove-btn {
    position: absolute;
    top: 0.55rem;
    right: 0.55rem;
    z-index: 3;
    border: 1px solid rgba(255, 240, 200, 0.7);
    background: rgba(20, 12, 28, 0.82);
    color: #fff3c4;
    border-radius: 999px;
    padding: 0.18rem 0.55rem;
    font-size: 0.76rem;
    font-weight: 700;
    cursor: pointer;
  }
  .gallery-slot-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 250px;
    padding: 1.25rem;
    border-radius: 16px;
    border: 1.5px dashed rgba(255, 224, 163, 0.48);
    background: rgba(22, 14, 32, 0.42);
    color: rgba(255, 246, 222, 0.86);
    text-align: center;
    cursor: pointer;
    animation: none !important;
  }
  .gallery-slot-placeholder:hover {
    border-color: rgba(255, 224, 163, 0.9);
    background: rgba(34, 20, 48, 0.58);
  }
  .gallery-slot-plus {
    font-size: 1.65rem;
    line-height: 1;
    color: #ffd79a;
    margin-bottom: 0.45rem;
  }
  .gallery-slot-label {
    font-size: 0.88rem;
    font-weight: 600;
  }
  .gallery-item,
  .gallery-item * {
    animation: none !important;
  }
"""

CAPACITY_HTML = """
    <div class="gallery-capacity-bar" aria-live="polite">
        <span id="galleryCapacityText">5 / 25 memory slots used (20 upload slots open)</span>
        <div class="gallery-capacity-meter" aria-hidden="true">
            <div id="galleryCapacityFill" class="gallery-capacity-fill"></div>
        </div>
    </div>
"""

MANAGER_SCRIPT = """<script id="gallery-20-slot-manager">
(() => {
  const MAX_UPLOAD_SLOTS = 20;
  const DB_NAME = "mebabe_gallery_db";
  const STORE_NAME = "memories";
  const grid = document.getElementById("galleryGrid");
  const input = document.getElementById("imageUpload");
  const categorySelect = document.getElementById("memoryCategory");
  const statusEl = document.getElementById("uploadStatus");
  const capacityText = document.getElementById("galleryCapacityText");
  const capacityFill = document.getElementById("galleryCapacityFill");
  if (!grid || !input) return;

  const CATEGORY_LABELS = {
    dates: "Our Dates",
    adventures: "Adventures",
    special: "Special Occasions",
    everyday: "Everyday Moments",
  };

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) return reject(new Error("IndexedDB unavailable"));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadSaved() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve((req.result || []).sort((a, b) => a.createdAt - b.createdAt));
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  async function saveRecord(rec) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(rec);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteRecord(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function createUploadedCard(rec) {
    const article = document.createElement("article");
    article.className = "gallery-item is-uploaded";
    article.dataset.category = rec.category || "everyday";
    article.dataset.uploadId = rec.id;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "gallery-remove-btn";
    removeBtn.setAttribute("aria-label", "Remove uploaded photo");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      await deleteRecord(rec.id);
      await renderGallery();
      if (statusEl) statusEl.textContent = "Removed uploaded memory.";
    });

    const img = document.createElement("img");
    img.src = rec.dataUrl;
    img.alt = rec.title || "Uploaded memory";
    img.loading = "lazy";
    img.decoding = "async";

    const caption = document.createElement("div");
    caption.className = "image-caption";
    const h3 = document.createElement("h3");
    h3.textContent = rec.title || "Uploaded Memory";
    const p = document.createElement("p");
    p.textContent = CATEGORY_LABELS[rec.category] || "Everyday Moments";
    caption.append(h3, p);

    article.append(removeBtn, img, caption);
    return article;
  }

  function createPlaceholderSlot(slotNumber) {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "gallery-slot-placeholder";
    slot.dataset.category = "all";
    slot.setAttribute("aria-label", `Upload photo into slot ${slotNumber}`);
    slot.innerHTML = `<span class="gallery-slot-plus">+</span><span class="gallery-slot-label">Upload Slot ${slotNumber}</span>`;
    slot.addEventListener("click", () => input.click());
    return slot;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function renderGallery() {
    const baseItems = Array.from(grid.querySelectorAll(".gallery-item:not(.is-uploaded)"));
    const saved = await loadSaved();
    const activeUploads = saved.slice(0, MAX_UPLOAD_SLOTS);

    grid.querySelectorAll(".is-uploaded, .gallery-slot-placeholder").forEach((el) => el.remove());

    activeUploads.forEach((rec) => {
      grid.appendChild(createUploadedCard(rec));
    });

    const remainingSlots = Math.max(0, MAX_UPLOAD_SLOTS - activeUploads.length);
    for (let i = 0; i < remainingSlots; i++) {
      grid.appendChild(createPlaceholderSlot(activeUploads.length + i + 1));
    }

    const totalUsed = baseItems.length + activeUploads.length;
    const totalCapacity = baseItems.length + MAX_UPLOAD_SLOTS;
    if (capacityText) {
      capacityText.textContent = `${totalUsed} / ${totalCapacity} memory slots used (${remainingSlots} upload slots open)`;
    }
    if (capacityFill) {
      capacityFill.style.width = `${Math.min(100, (totalUsed / totalCapacity) * 100).toFixed(1)}%`;
    }

    const activeFilter = document.querySelector(".filter-btn.active")?.dataset.filter || "all";
    const emptyMsg = document.getElementById("emptyMessage");
    let visibleCount = 0;
    grid.querySelectorAll(".gallery-item").forEach((item) => {
      const show = activeFilter === "all" || item.dataset.category === activeFilter;
      item.hidden = !show;
      if (show) visibleCount += 1;
    });
    grid.querySelectorAll(".gallery-slot-placeholder").forEach((slot) => {
      slot.hidden = activeFilter !== "all";
    });
    if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
  }

  input.addEventListener("change", async () => {
    const files = Array.from(input.files || []);
    if (!files.length) return;

    const existing = await loadSaved();
    const available = Math.max(0, MAX_UPLOAD_SLOTS - existing.length);
    if (available <= 0) {
      if (statusEl) statusEl.textContent = `All ${MAX_UPLOAD_SLOTS} extra upload slots are full. Remove one to add another.`;
      input.value = "";
      return;
    }

    const batch = files.slice(0, available);
    const category = categorySelect?.value || "everyday";

    for (const file of batch) {
      const dataUrl = await readFileAsDataUrl(file);
      const cleanName = file.name.replace(/\\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Our Memory";
      await saveRecord({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: cleanName,
        category,
        dataUrl,
        createdAt: Date.now(),
      });
    }

    input.value = "";
    await renderGallery();
    if (statusEl) {
      const skipped = files.length - batch.length;
      statusEl.textContent = skipped > 0
        ? `Added ${batch.length} photo(s); ${skipped} skipped because the 20-slot limit was reached.`
        : `Added ${batch.length} photo(s) to your gallery ❤️`;
    }
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      const emptyMsg = document.getElementById("emptyMessage");
      let visibleCount = 0;
      grid.querySelectorAll(".gallery-item").forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.hidden = !show;
        if (show) visibleCount += 1;
      });
      grid.querySelectorAll(".gallery-slot-placeholder").forEach((slot) => {
        slot.hidden = filter !== "all";
      });
      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
    });
  });

  document.addEventListener("DOMContentLoaded", renderGallery);
  renderGallery();
})();
</script>"""


def run(cmd: list[str], check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, check=check)


def main() -> None:
    target = Path("Memories&Galery.html")
    if not target.exists():
        raise SystemExit(f"Missing {target} in {Path.cwd()}")

    backup = target.with_suffix(".html.bak-gallery-20")
    shutil.copy2(target, backup)

    try:
        html = target.read_text(encoding="utf-8", errors="replace")

        html = re.sub(
            r"/\*\s*gallery-20-slots-start\s*\*/.*?/\*\s*gallery-20-slots-end\s*\*/\s*",
            "",
            html,
            flags=re.S,
        )
        style_tag = (
            '<style id="gallery-20-slots-style">'
            f"/* gallery-20-slots-start */{GALLERY_CSS}/* gallery-20-slots-end */"
            "</style>\n"
        )
        if re.search(r"</head>", html, flags=re.I):
            html = re.sub(r"</head>", f"{style_tag}</head>", html, count=1, flags=re.I)
        else:
            html = style_tag + html

        if 'id="galleryCapacityText"' not in html:
            html = re.sub(
                r'(<div class="gallery-upload-panel">.*?)(</div>\s*(?=<nav class="filter-buttons"))',
                rf"\1{CAPACITY_HTML}\2",
                html,
                count=1,
                flags=re.S | re.I,
            )

        html = re.sub(
            r'<script id="gallery-20-slot-manager">.*?</script>\s*',
            "",
            html,
            flags=re.S,
        )
        if re.search(r"</body>", html, flags=re.I):
            html = re.sub(r"</body>", f"{MANAGER_SCRIPT}\n</body>", html, count=1, flags=re.I)
        else:
            html = f"{html}\n{MANAGER_SCRIPT}\n"

        target.write_text(html, encoding="utf-8")
        print(f"Updated {target} with 20 IndexedDB upload slots and capacity bar.")
    finally:
        backup.unlink(missing_ok=True)

    if Path("package.json").exists():
        run(["npm", "run", "build"])

    run(["git", "add", str(target)])
    commit = run(
        ["git", "commit", "-m", "Add 20-photo upload slots and IndexedDB persistence to gallery"],
        check=False,
    )
    if commit.returncode == 0:
        stash = subprocess.run(
            ["git", "stash", "push", "-u", "-m", "auto-sync-before-rebase"],
            capture_output=True,
            text=True,
            check=False,
        )
        stashed = "Saved working directory" in (stash.stdout or "")
        run(["git", "pull", "--rebase", "origin", "main"])
        run(["git", "push", "origin", "main"])
        if stashed:
            run(["git", "stash", "pop"], check=False)

    run(["git", "status", "-s"])


if __name__ == "__main__":
    main()
