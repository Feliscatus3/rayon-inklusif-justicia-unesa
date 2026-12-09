document.addEventListener("DOMContentLoaded", function () {
  if (typeof sal === "function") {
    sal({
      threshold: 0.1, // Animasi muncul saat elemen 10% terlihat di layar
      once: true, // Animasi muncul sekali agar kartu berita tidak hilang/berkedip saat scroll
    });
  }
});