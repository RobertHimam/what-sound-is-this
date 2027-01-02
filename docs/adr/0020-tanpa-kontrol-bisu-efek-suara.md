# Tanpa kontrol bisu terpisah untuk Efek Suara

Efek Suara selalu aktif dan mengikuti volume serta mode senyap perangkat, sama seperti Klip Suara; tidak ada tombol bisu atau preferensi tersimpan khusus Efek Suara. UI tetap ringkas tanpa state preferensi baru, dan kontrol volume/senyap perangkat sudah berlaku sama untuk semua bunyi.

## Konsekuensi

- Tidak ada key localStorage baru dan tidak ada kontrol UI tambahan di Nav atau layar lain.
- Bila pemain memilih perangkat dalam mode senyap, Efek Suara ikut terdiam sesuai perilaku browser.
