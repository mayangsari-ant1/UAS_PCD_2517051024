// === REFERENSI ELEMEN HTML ===
const inputGambar1 = document.getElementById("inputGambar1");
const inputGambar2 = document.getElementById("inputGambar2");
const pilihKategori = document.getElementById("pilihKategori");
const pilihMetode = document.getElementById("pilihMetode");
const wrapMetode = document.getElementById("wrapMetode");

const wrapThreshold = document.getElementById("wrapThreshold");
const wrapBrightness = document.getElementById("wrapBrightness");
const wrapContrast = document.getElementById("wrapContrast");
const wrapGeometri = document.getElementById("wrapGeometri");
const wrapJpeg = document.getElementById("wrapJpeg");

const sliderThreshold = document.getElementById("sliderThreshold");
const valThreshold = document.getElementById("valThreshold");
const sliderBrightness = document.getElementById("sliderBrightness");
const valBrightness = document.getElementById("valBrightness");
const sliderContrast = document.getElementById("sliderContrast");
const valContrast = document.getElementById("valContrast");
const sliderTx = document.getElementById("sliderTx");
const valTx = document.getElementById("valTx");
const sliderTy = document.getElementById("sliderTy");
const valTy = document.getElementById("valTy");
const sliderRot = document.getElementById("sliderRot");
const valRot = document.getElementById("valRot");
const sliderScale = document.getElementById("sliderScale");
const valScale = document.getElementById("valScale");
const sliderQuality = document.getElementById("sliderQuality");
const valQuality = document.getElementById("valQuality");

const btnProses = document.getElementById("btnProses");
const infoOutput = document.getElementById("infoOutput");

const canvasAsli = document.getElementById("canvasAsli");
const ctxAsli = canvasAsli.getContext("2d");
const canvasHasil = document.getElementById("canvasHasil");
const ctxHasil = canvasHasil.getContext("2d");
const canvasPembanding = document.getElementById("canvasPembanding");
const ctxPembanding = canvasPembanding.getContext("2d");
const cardPembanding = document.getElementById("cardPembanding");
const judulHasil = document.getElementById("judulHasil");
const judulPembanding = document.getElementById("judulPembanding");

let citra1 = null;
let citra2 = null;

// Daftar metode tiap kategori sesuai ketentuan UAS
const daftarMetode = {
  warna: [
    { value: "grayscale_avg", label: "RGB ke Grayscale (Average)" },
    { value: "grayscale_lum", label: "RGB ke Grayscale (Luminance)" },
    { value: "biner", label: "RGB ke Biner (Thresholding)" },
    { value: "hsv", label: "RGB ke HSV (Visualisasi)" },
    { value: "ycbcr", label: "RGB ke YCbCr (Visualisasi)" }
  ],
  piksel: [
    { value: "add", label: "Aritmetika: Penjumlahan (Img1 + Img2)" },
    { value: "sub", label: "Aritmetika: Pengurangan (Img1 - Img2)" },
    { value: "mul", label: "Aritmetika: Perkalian (Img1 * Img2)" },
    { value: "div", label: "Aritmetika: Pembagian (Img1 / Img2)" },
    { value: "and", label: "Logika: AND" },
    { value: "or", label: "Logika: OR" },
    { value: "not", label: "Logika: NOT" },
    { value: "xor", label: "Logika: XOR" },
    { value: "brightness", label: "Intensitas: Brightness" },
    { value: "contrast", label: "Intensitas: Contrast" },
    { value: "negative", label: "Intensitas: Image Negative" },
    { value: "global_thresh", label: "Ambang: Global Thresholding" },
    { value: "adaptive_thresh", label: "Ambang: Adaptive Thresholding" }
  ],
  histogram: [
    { value: "hist_gray", label: "Analisis: Histogram Grayscale" },
    { value: "hist_rgb", label: "Analisis: Histogram RGB" },
    { value: "hist_norm", label: "Analisis: Histogram Normalisasi" },
    { value: "hist_stretch", label: "Pengolahan: Histogram Stretching" },
    { value: "hist_match", label: "Pengolahan: Histogram Matching (Specification)" }
  ],
  geometri: [
    { value: "translasi", label: "Translasi" },
    { value: "rotasi", label: "Rotasi" },
    { value: "scaling", label: "Scaling" },
    { value: "flip_h", label: "Flipping Horizontal" },
    { value: "flip_v", label: "Flipping Vertical" }
  ],
  tepi: [
    { value: "sobel_vs_prewitt", label: "Bandingkan: Sobel vs Prewitt" },
    { value: "sobel_vs_roberts", label: "Bandingkan: Sobel vs Roberts" },
    { value: "sobel", label: "Sobel Saja" },
    { value: "prewitt", label: "Prewitt Saja" },
    { value: "roberts", label: "Roberts Saja" }
  ],
  kompresi: [
    { value: "bandingkan_kompresi", label: "Bandingkan Lossy (JPEG) vs Lossless (RLE)" }
  ]
};

// === MUAT GAMBAR ===
function loadImage(file, callback) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => callback(img);
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

inputGambar1.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  loadImage(file, (img) => {
    const maxW = 420;
    const scale = Math.min(1, maxW / img.width);
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);

    canvasAsli.width = canvasHasil.width = canvasPembanding.width = w;
    canvasAsli.height = canvasHasil.height = canvasPembanding.height = h;
    ctxAsli.drawImage(img, 0, 0, w, h);
    citra1 = ctxAsli.getImageData(0, 0, w, h);
    proses();
  });
});

inputGambar2.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  loadImage(file, (img) => {
    if (!citra1) {
      infoOutput.textContent = "Pilih Gambar Utama terlebih dahulu.";
      return;
    }
    const temp = document.createElement("canvas");
    temp.width = citra1.width;
    temp.height = citra1.height;
    const tCtx = temp.getContext("2d");
    tCtx.drawImage(img, 0, 0, citra1.width, citra1.height);
    citra2 = tCtx.getImageData(0, 0, citra1.width, citra1.height);
    infoOutput.textContent = "Gambar Kedua berhasil dimuat.";
    proses();
  });
});

// === UPDATE UI KONTROL ===
pilihKategori.addEventListener("change", () => {
  const kat = pilihKategori.value;
  pilihMetode.innerHTML = "";
  if (kat === "asli") {
    wrapMetode.style.display = "none";
  } else {
    wrapMetode.style.display = "block";
    daftarMetode[kat].forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.value;
      opt.textContent = m.label;
      pilihMetode.appendChild(opt);
    });
  }
  updateParameterUI();
  proses();
});

pilihMetode.addEventListener("change", () => {
  updateParameterUI();
  proses();
});

function updateParameterUI() {
  const m = pilihMetode.value;
  wrapThreshold.style.display = ["biner", "global_thresh", "adaptive_thresh"].includes(m) ? "block" : "none";
  wrapBrightness.style.display = m === "brightness" ? "block" : "none";
  wrapContrast.style.display = m === "contrast" ? "block" : "none";
  wrapGeometri.style.display = ["translasi", "rotasi", "scaling"].includes(m) ? "block" : "none";
  wrapJpeg.style.display = m === "bandingkan_kompresi" ? "block" : "none";
}

// Sinkronisasi slider
[
  [sliderThreshold, valThreshold],
  [sliderBrightness, valBrightness],
  [sliderContrast, valContrast],
  [sliderTx, valTx],
  [sliderTy, valTy],
  [sliderRot, valRot],
  [sliderScale, valScale],
  [sliderQuality, valQuality]
].forEach(([slider, label]) => {
  slider.addEventListener("input", () => {
    label.textContent = slider.value;
    proses();
  });
});

btnProses.addEventListener("click", proses);

// === HELPER ===
function cloneImageData(imgData) {
  return new ImageData(new Uint8ClampedArray(imgData.data), imgData.width, imgData.height);
}

function toGray(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

// === PROSES UTAMA ===
function proses() {
  if (!citra1) return;
  const kat = pilihKategori.value;
  const metode = pilihMetode.value;
  cardPembanding.style.display = "none";
  judulHasil.textContent = "Hasil Pengolahan";

  const w = citra1.width;
  const h = citra1.height;
  canvasHasil.width = w;
  canvasHasil.height = h;

  if (kat === "asli") {
    ctxHasil.putImageData(citra1, 0, 0);
    infoOutput.textContent = "Menampilkan citra asli (RGB).";
    return;
  }

  // 1. KONVERSI WARNA
  if (kat === "warna") {
    const out = cloneImageData(citra1);
    const d = out.data;
    const T = parseInt(sliderThreshold.value);

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (metode === "grayscale_avg") {
        const y = (r + g + b) / 3;
        d[i] = d[i + 1] = d[i + 2] = y;
      } else if (metode === "grayscale_lum") {
        const y = toGray(r, g, b);
        d[i] = d[i + 1] = d[i + 2] = y;
      } else if (metode === "biner") {
        const y = toGray(r, g, b) >= T ? 255 : 0;
        d[i] = d[i + 1] = d[i + 2] = y;
      } else if (metode === "hsv") {
        const rn = r / 255, gn = g / 255, bn = b / 255;
        const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
        const delta = max - min;
        let hVal = 0;
        if (delta !== 0) {
          if (max === rn) hVal = 60 * (((gn - bn) / delta) % 6);
          else if (max === gn) hVal = 60 * ((bn - rn) / delta + 2);
          else hVal = 60 * ((rn - gn) / delta + 4);
        }
        if (hVal < 0) hVal += 360;
        const sVal = max === 0 ? 0 : delta / max;
        const vVal = max;
        d[i] = (hVal / 360) * 255;
        d[i + 1] = sVal * 255;
        d[i + 2] = vVal * 255;
      } else if (metode === "ycbcr") {
        const Y = 0.299 * r + 0.587 * g + 0.114 * b;
        const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        d[i] = clamp(Y);
        d[i + 1] = clamp(Cb);
        d[i + 2] = clamp(Cr);
      }
    }
    ctxHasil.putImageData(out, 0, 0);
    infoOutput.textContent = `Konversi warna selesai (${metode}).`;
    return;
  }

  // 2. OPERASI PIKSEL
  if (kat === "piksel") {
    const out = cloneImageData(citra1);
    const d = out.data;
    const d2 = citra2 ? citra2.data : d;
    const T = parseInt(sliderThreshold.value);
    const B = parseInt(sliderBrightness.value);
    const C = parseInt(sliderContrast.value);
    const factor = (259 * (C + 255)) / (255 * (259 - C));

    if (metode === "adaptive_thresh") {
      // Adaptive thresholding sederhana berbasis rata-rata blok 9x9
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        gray[i] = toGray(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      }
      const rWin = 4;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let sum = 0, cnt = 0;
          for (let dy = -rWin; dy <= rWin; dy++) {
            for (let dx = -rWin; dx <= rWin; dx++) {
              const nx = x + dx, ny = y + dy;
              if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                sum += gray[ny * w + nx];
                cnt++;
              }
            }
          }
          const idx = (y * w + x) * 4;
          const val = gray[y * w + x] >= (sum / cnt - 5) ? 255 : 0;
          d[idx] = d[idx + 1] = d[idx + 2] = val;
        }
      }
      ctxHasil.putImageData(out, 0, 0);
      infoOutput.textContent = "Adaptive Thresholding selesai (rata-rata lokal).";
      return;
    }

    for (let i = 0; i < d.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const p1 = d[i + c];
        const p2 = d2[i + c];
        if (metode === "add") d[i + c] = clamp(p1 + p2);
        else if (metode === "sub") d[i + c] = clamp(p1 - p2);
        else if (metode === "mul") d[i + c] = clamp((p1 * p2) / 255);
        else if (metode === "div") d[i + c] = clamp((p1 / (p2 + 1)) * 255);
        else if (metode === "and") d[i + c] = p1 & p2;
        else if (metode === "or") d[i + c] = p1 | p2;
        else if (metode === "not") d[i + c] = 255 - p1;
        else if (metode === "xor") d[i + c] = p1 ^ p2;
        else if (metode === "brightness") d[i + c] = clamp(p1 + B);
        else if (metode === "contrast") d[i + c] = clamp(factor * (p1 - 128) + 128);
        else if (metode === "negative") d[i + c] = 255 - p1;
      }
      if (metode === "global_thresh") {
        const g = toGray(citra1.data[i], citra1.data[i + 1], citra1.data[i + 2]);
        d[i] = d[i + 1] = d[i + 2] = g >= T ? 255 : 0;
      }
    }
    ctxHasil.putImageData(out, 0, 0);
    infoOutput.textContent = citra2 || !["add", "sub", "mul", "div", "and", "or", "xor"].includes(metode)
      ? `Operasi piksel selesai (${metode}).`
      : `Operasi ${metode} dijalankan (Gambar kedua belum dipilih, memakai gambar utama).`;
    return;
  }

  // 3. HISTOGRAM CITRA
  if (kat === "histogram") {
    const out = cloneImageData(citra1);
    const d = out.data;

    if (metode === "hist_stretch") {
      let min = 255, max = 0;
      for (let i = 0; i < d.length; i += 4) {
        const g = toGray(d[i], d[i + 1], d[i + 2]);
        if (g < min) min = g;
        if (g > max) max = g;
      }
      const range = max - min || 1;
      for (let i = 0; i < d.length; i += 4) {
        for (let c = 0; c < 3; c++) {
          d[i + c] = clamp(((d[i + c] - min) / range) * 255);
        }
      }
      ctxHasil.putImageData(out, 0, 0);
      infoOutput.textContent = `Histogram Stretching selesai (min=${Math.round(min)}, max=${Math.round(max)}).`;
      return;
    }

    if (metode === "hist_match") {
      // Histogram Equalization / Specification ke distribusi seragam
      const hist = new Array(256).fill(0);
      for (let i = 0; i < d.length; i += 4) {
        hist[Math.round(toGray(d[i], d[i + 1], d[i + 2]))]++;
      }
      const total = w * h;
      const cdf = new Array(256).fill(0);
      let acc = 0;
      for (let i = 0; i < 256; i++) {
        acc += hist[i] / total;
        cdf[i] = Math.round(acc * 255);
      }
      for (let i = 0; i < d.length; i += 4) {
        const g = Math.round(toGray(d[i], d[i + 1], d[i + 2]));
        d[i] = d[i + 1] = d[i + 2] = cdf[g];
      }
      ctxHasil.putImageData(out, 0, 0);
      infoOutput.textContent = "Histogram Matching (Specification/CDF) selesai.";
      return;
    }

    // Gambar grafik histogram di canvasHasil
    ctxHasil.fillStyle = "#ffffff";
    ctxHasil.fillRect(0, 0, w, h);

    if (metode === "hist_gray" || metode === "hist_norm") {
      const hist = new Array(256).fill(0);
      for (let i = 0; i < d.length; i += 4) {
        hist[Math.round(toGray(d[i], d[i + 1], d[i + 2]))]++;
      }
      const maxVal = Math.max(...hist) || 1;
      ctxHasil.fillStyle = "#1e3a8a";
      for (let i = 0; i < 256; i++) {
        const barH = (hist[i] / maxVal) * (h - 20);
        const x = (i / 256) * w;
        ctxHasil.fillRect(x, h - barH, Math.ceil(w / 256), barH);
      }
      infoOutput.textContent = metode === "hist_norm"
        ? "Histogram Normalisasi ditampilkan (skala 0.0 - 1.0 relatif terhadap maksimum)."
        : "Histogram Grayscale ditampilkan.";
    } else if (metode === "hist_rgb") {
      const hr = new Array(256).fill(0);
      const hg = new Array(256).fill(0);
      const hb = new Array(256).fill(0);
      for (let i = 0; i < d.length; i += 4) {
        hr[d[i]]++; hg[d[i + 1]]++; hb[d[i + 2]]++;
      }
      const maxVal = Math.max(...hr, ...hg, ...hb) || 1;
      const drawChannel = (arr, color) => {
        ctxHasil.strokeStyle = color;
        ctxHasil.beginPath();
        for (let i = 0; i < 256; i++) {
          const x = (i / 255) * w;
          const y = h - (arr[i] / maxVal) * (h - 20);
          if (i === 0) ctxHasil.moveTo(x, y);
          else ctxHasil.lineTo(x, y);
        }
        ctxHasil.stroke();
      };
      drawChannel(hr, "red");
      drawChannel(hg, "green");
      drawChannel(hb, "blue");
      infoOutput.textContent = "Histogram RGB (Merah, Hijau, Biru) ditampilkan.";
    }
    return;
  }

  // 4. TRANSFORMASI GEOMETRI
  if (kat === "geometri") {
    ctxHasil.fillStyle = "#f8fafc";
    ctxHasil.fillRect(0, 0, w, h);
    ctxHasil.save();
    if (metode === "translasi") {
      ctxHasil.translate(parseInt(sliderTx.value), parseInt(sliderTy.value));
    } else if (metode === "rotasi") {
      ctxHasil.translate(w / 2, h / 2);
      ctxHasil.rotate((parseInt(sliderRot.value) * Math.PI) / 180);
      ctxHasil.translate(-w / 2, -h / 2);
    } else if (metode === "scaling") {
      const s = parseFloat(sliderScale.value);
      ctxHasil.translate(w / 2, h / 2);
      ctxHasil.scale(s, s);
      ctxHasil.translate(-w / 2, -h / 2);
    } else if (metode === "flip_h") {
      ctxHasil.translate(w, 0);
      ctxHasil.scale(-1, 1);
    } else if (metode === "flip_v") {
      ctxHasil.translate(0, h);
      ctxHasil.scale(1, -1);
    }
    ctxHasil.drawImage(canvasAsli, 0, 0);
    ctxHasil.restore();
    infoOutput.textContent = `Transformasi geometri selesai (${metode}).`;
    return;
  }

  // 5. FITUR PILIHAN (NPM 4): PELACAKAN TEPI
  if (kat === "tepi") {
    const deteksi = (jenis) => {
      const src = citra1.data;
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        gray[i] = toGray(src[i * 4], src[i * 4 + 1], src[i * 4 + 2]);
      }
      const out = new ImageData(w, h);
      const dst = out.data;

      let kx, ky;
      if (jenis === "sobel") {
        kx = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
        ky = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
      } else if (jenis === "prewitt") {
        kx = [-1, 0, 1, -1, 0, 1, -1, 0, 1];
        ky = [-1, -1, -1, 0, 0, 0, 1, 1, 1];
      }

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          let gx = 0, gy = 0;
          if (jenis === "roberts") {
            const p00 = gray[y * w + x];
            const p01 = gray[y * w + (x + 1)];
            const p10 = gray[(y + 1) * w + x];
            const p11 = gray[(y + 1) * w + (x + 1)];
            gx = p00 - p11;
            gy = p01 - p10;
          } else {
            let k = 0;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const p = gray[(y + dy) * w + (x + dx)];
                gx += p * kx[k];
                gy += p * ky[k];
                k++;
              }
            }
          }
          const mag = clamp(Math.sqrt(gx * gx + gy * gy));
          const idx = (y * w + x) * 4;
          dst[idx] = dst[idx + 1] = dst[idx + 2] = mag;
          dst[idx + 3] = 255;
        }
      }
      return out;
    };

    if (metode === "sobel_vs_prewitt") {
      judulHasil.textContent = "Hasil Sobel";
      ctxHasil.putImageData(deteksi("sobel"), 0, 0);
      cardPembanding.style.display = "block";
      judulPembanding.textContent = "Hasil Prewitt";
      ctxPembanding.putImageData(deteksi("prewitt"), 0, 0);
      infoOutput.textContent = "Perbandingan Pelacakan Tepi: Sobel (bobot tengah 2) menghasilkan tepi sedikit lebih tegas dibanding Prewitt (bobot seragam 1).";
    } else if (metode === "sobel_vs_roberts") {
      judulHasil.textContent = "Hasil Sobel";
      ctxHasil.putImageData(deteksi("sobel"), 0, 0);
      cardPembanding.style.display = "block";
      judulPembanding.textContent = "Hasil Roberts";
      ctxPembanding.putImageData(deteksi("roberts"), 0, 0);
      infoOutput.textContent = "Perbandingan Pelacakan Tepi: Sobel (kernel 3x3) lebih tahan noise dibanding Roberts (kernel 2x2).";
    } else {
      judulHasil.textContent = `Hasil ${metode.toUpperCase()}`;
      ctxHasil.putImageData(deteksi(metode), 0, 0);
      infoOutput.textContent = `Pelacakan tepi ${metode.toUpperCase()} selesai.`;
    }
    return;
  }

  // 6. BONUS: PEMAMPATAN CITRA (Lossy JPEG vs Lossless RLE)
  if (kat === "kompresi") {
    const q = parseFloat(sliderQuality.value);
    const dataUrl = canvasAsli.toDataURL("image/jpeg", q);
    const imgJpeg = new Image();
    imgJpeg.onload = () => {
      judulHasil.textContent = `Lossy JPEG (Q=${q})`;
      ctxHasil.drawImage(imgJpeg, 0, 0);

      // Hitung perkiraan ukuran byte JPEG (dari base64)
      const jpegBytes = Math.round((dataUrl.length - "data:image/jpeg;base64,".length) * 0.75);

      // Hitung ukuran Lossless RLE pada data grayscale
      const d = citra1.data;
      const rawBytes = w * h;
      let rleRuns = 0;
      let prev = Math.round(toGray(d[0], d[1], d[2]));
      for (let i = 4; i < d.length; i += 4) {
        const cur = Math.round(toGray(d[i], d[i + 1], d[i + 2]));
        if (cur !== prev) {
          rleRuns++;
          prev = cur;
        }
      }
      rleRuns++;
      const rleBytes = rleRuns * 2; // 1 byte nilai + 1 byte jumlah

      infoOutput.innerHTML =
        `<b>Perbandingan Pemampatan:</b><br>` +
        `• Ukuran Mentah (Grayscale): ${rawBytes.toLocaleString()} bytes<br>` +
        `• Lossy (JPEG Q=${q}): ~${jpegBytes.toLocaleString()} bytes<br>` +
        `• Lossless (RLE Grayscale): ${rleBytes.toLocaleString()} bytes<br>` +
        `<i>Kesimpulan:</i> JPEG jauh lebih kecil untuk foto berwarna, sedangkan RLE lebih efisien untuk gambar dengan area warna seragam.`;
    };
    imgJpeg.src = dataUrl;
  }
}