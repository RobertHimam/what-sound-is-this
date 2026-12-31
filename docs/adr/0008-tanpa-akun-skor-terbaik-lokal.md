# Tanpa akun; Skor Terbaik disimpan di perangkat

MVP tidak punya akun, login, atau leaderboard global. Skor Terbaik (Skor tertinggi pemain) disimpan di localStorage browser dan ditampilkan di layar awal. Data ini lokal per perangkat/browser sehingga tidak ada backend autentikasi atau database pengguna.

## Konsekuensi

- Tidak ada data pribadi yang dikumpulkan.
- Skor Terbaik hilang jika storage browser dibersihkan atau pemain ganti perangkat.
- Leaderboard lintas pemain hanya bisa ditambahkan nanti jika ada backend/akun.
