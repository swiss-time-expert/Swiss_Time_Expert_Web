(function () {
  function initSteCamWidget(widget) {
    const cx = 220, cy = 230;
    const radii = { 31: 158, 30: 146, 29: 134, 28: 120 };
    const monthNames = [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ];
    const baseYear = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const months = [];
    for (let y = 1; y <= 4; y++) {
      for (let m = 0; m < 12; m++) {
        const days = (y === 4 && m === 1) ? 29 : baseYear[m];
        months.push({ index: months.length, year: y, month: monthNames[m], days, leap: y === 4 });
      }
    }

    const step = (2 * Math.PI) / 48;
    let d = "";
    for (let i = 0; i < 48; i++) {
      const r = radii[months[i].days];
      const a1 = -Math.PI / 2 + i * step;
      const a2 = -Math.PI / 2 + (i + 1) * step;
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2);
      const y2 = cy + r * Math.sin(a2);
      d += (i === 0 ? `M ${x1.toFixed(2)} ${y1.toFixed(2)}` : ` L ${x1.toFixed(2)} ${y1.toFixed(2)}`);
      d += ` A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
    }
    d += " Z";

    const pathEl = widget.querySelector(".ste-cam-path");
    if (pathEl) pathEl.setAttribute("d", d);

    const rotor = widget.querySelector(".ste-cam-rotor");
    const feeler = widget.querySelector(".ste-feeler-group");
    const readout = widget.querySelector(".ste-cam-readout");
    const listWrap = widget.querySelector(".ste-months-list");
    const tabs = Array.from(widget.querySelectorAll(".ste-year-tab"));

    let currentIndex = 1;
    let activeYear = 1;

    const noteByDays = {
      31: "Niveau haut (périphérie)",
      30: "Encoche légère (−1 jour)",
      29: "Encoche moyenne (−2 jours, bissextile)",
      28: "Encoche profonde (−3 jours)"
    };
    const angleByDays = { 31: 0, 30: -4.2, 29: -8.6, 28: -13.5 };

    function renderMonthsList(year) {
      activeYear = year;
      tabs.forEach((t) => t.classList.toggle("active", Number(t.dataset.year) === year));
      const slice = months.filter((m) => m.year === year);
      listWrap.innerHTML = slice.map((item) => {
        const cls = item.days === 28 ? "d28" : item.days === 29 ? "d29" : item.days === 30 ? "d30" : "";
        const isAct = item.index === currentIndex ? "active" : "";
        return `<button type="button" class="ste-month-row ${isAct}" data-idx="${item.index}">
          <span class="ste-month-name">${item.month}</span>
          <span class="ste-month-days ${cls}">${item.days} j</span>
        </button>`;
      }).join("");

      listWrap.querySelectorAll(".ste-month-row").forEach((row) => {
        row.addEventListener("click", () => update(Number(row.dataset.idx), true));
      });
    }

    function update(idx, userTriggered = false) {
      currentIndex = (idx + 48) % 48;
      const item = months[currentIndex];
      const rot = -(currentIndex + 0.5) * 7.5;
      if (rotor) rotor.setAttribute("transform", `rotate(${rot.toFixed(2)} ${cx} ${cy})`);
      if (feeler) feeler.setAttribute("transform", `rotate(${angleByDays[item.days]} 378 54)`);
      if (readout) readout.textContent = `Année ${item.year}${item.leap ? " (B)" : ""} — ${item.month} (${item.days} jours) • ${noteByDays[item.days]}`;

      if (item.year !== activeYear) {
        renderMonthsList(item.year);
      } else {
        listWrap.querySelectorAll(".ste-month-row").forEach((row) => {
          const isAct = Number(row.dataset.idx) === currentIndex;
          row.classList.toggle("active", isAct);
          if (isAct && userTriggered && listWrap) {
            listWrap.scrollTo({
              top: row.offsetTop - listWrap.clientHeight / 2 + row.clientHeight / 2,
              behavior: "smooth"
            });
          }
        });
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => renderMonthsList(Number(tab.dataset.year)));
    });

    widget.querySelector(".ste-cam-prev")?.addEventListener("click", () => update(currentIndex - 1, true));
    widget.querySelector(".ste-cam-next")?.addEventListener("click", () => update(currentIndex + 1, true));
    widget.querySelector(".ste-cam-feb28")?.addEventListener("click", () => update(1, true));
    widget.querySelector(".ste-cam-feb29")?.addEventListener("click", () => update(37, true));

    renderMonthsList(1);
    update(1, false);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-ste-cam]").forEach(initSteCamWidget);
  });
})();
