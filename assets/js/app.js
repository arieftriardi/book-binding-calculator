/* Kalkulator Ketebalan Punggung Buku
   Rumus: ketebalan (mm) = jumlah halaman x ketebalan per halaman (mm)
   Nilai ketebalan per halaman diambil dari atribut value pada pilihan kertas di index.html */

(function () {
  "use strict";

  var pagesInput = document.getElementById("pages");
  var pagesError = document.getElementById("pagesError");
  var resultEl   = document.getElementById("result");
  var formulaEl  = document.getElementById("formula");
  var resetBtn   = document.getElementById("resetBtn");
  var spineEl    = document.getElementById("spine");
  var papers     = document.querySelectorAll('input[name="paper"]');

  var DEFAULT_FORMULA = "Isi jumlah halaman dan pilih jenis kertas untuk melihat hasil.";
  var MAX_PAGES = 100000;
  var lastValue = null;

  function getSelectedPaper() {
    for (var i = 0; i < papers.length; i++) {
      if (papers[i].checked) return papers[i];
    }
    return null;
  }

  // Membulatkan ke 2 desimal tanpa galat floating point (mis. 15 x 0.06)
  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function format(n) {
    return round2(n).toFixed(2);
  }

  function readPages() {
    var raw = pagesInput.value.trim();
    if (raw === "") return { empty: true };
    var n = Number(raw);
    var valid = Number.isInteger(n) && n > 0 && n <= MAX_PAGES;
    return { empty: false, valid: valid, value: n };
  }

  function showEmpty() {
    resultEl.textContent = "\u2014";
    resultEl.classList.add("is-empty");
    spineEl.style.width = "4px";
    spineEl.classList.remove("is-active");
    lastValue = null;
  }

  function calculate() {
    var pages = readPages();
    var paper = getSelectedPaper();

    var showError = !pages.empty && !pages.valid;
    pagesError.hidden = !showError;
    pagesInput.classList.toggle("has-error", showError);

    if (pages.empty || !pages.valid || !paper) {
      showEmpty();
      if (pages.valid && !paper) {
        formulaEl.textContent = "Pilih jenis kertas untuk melihat hasil.";
      } else if (pages.empty && paper) {
        formulaEl.textContent = "Isi jumlah halaman untuk melihat hasil.";
      } else {
        formulaEl.textContent = DEFAULT_FORMULA;
      }
      return;
    }

    var perPage = parseFloat(paper.value);
    // Hitung dengan bilangan bulat (satuan 0.0001 mm) agar bebas galat desimal
    var units = Math.round(perPage * 10000);
    var thickness = Math.round((pages.value * units) / 100) / 100;
    var text = format(thickness);

    resultEl.textContent = text;
    resultEl.classList.remove("is-empty");
    if (lastValue !== text) {
      resultEl.classList.remove("pop");
      void resultEl.offsetWidth; // memicu ulang animasi
      resultEl.classList.add("pop");
    }
    lastValue = text;

    formulaEl.innerHTML =
      pages.value.toLocaleString("id-ID") + " halaman &times; " +
      paper.value + " mm (" + paper.getAttribute("data-name") + ") = " +
      "<strong>" + text + " mm</strong>";

    // Ilustrasi: 4px per mm, dibatasi 4px - 240px
    var px = Math.max(4, Math.min(240, thickness * 4));
    spineEl.style.width = px + "px";
    spineEl.classList.add("is-active");
  }

  pagesInput.addEventListener("input", calculate);
  pagesInput.addEventListener("keydown", function (e) {
    // Cegah karakter yang tidak relevan untuk jumlah halaman
    if (["e", "E", "+", "-", ".", ","].indexOf(e.key) !== -1) e.preventDefault();
  });

  for (var i = 0; i < papers.length; i++) {
    papers[i].addEventListener("change", calculate);
  }

  resetBtn.addEventListener("click", function () {
    pagesInput.value = "";
    for (var i = 0; i < papers.length; i++) papers[i].checked = false;
    calculate();
    pagesInput.focus();
  });

  calculate();
})();
