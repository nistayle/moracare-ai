# MoraCare AI

MoraCare is a browser-based hackathon MVP for **Zero-App-Switching Service Recovery**.
It demonstrates a complete MyRepublic Fiber service recovery journey inside a
WhatsApp-inspired interface.

## Demo journey

1. Open the application and select **Laporkan Masalah Internet**.
2. Select **MyRepublic Fiber**.
3. Select **Internet mati**.
4. Follow the router power, indicator, and device checks.
5. Select **Masih bermasalah** and **Buat Tiket**.
6. Open **Perjalanan Layanan** and use **Lanjutkan tahap demo**.
7. Continue through incident verification, technician scheduling, and technician progress.
8. Select **Simulasikan pemulihan**.
9. Confirm **Ya, sudah normal** or demonstrate **Belum, masih bermasalah**.
10. Submit feedback after a confirmed resolution.

The **Cek Insiden Area** menu displays verified mock incident data. The
**Lacak Tiket Saya** menu and `cek tiket` command display the active ticket
tracker in chat.

## Demo mode

This MVP uses local mock data and localStorage. It does not connect to
MyRepublic, Meta, WhatsApp Business Platform, or a real network monitoring API.
All incident, technician, and service status data is simulated.

## Development

```powershell
npm install
npm run dev
```

Validation:

```powershell
npm test
npm run lint
npm run build
```
