# Misty — Smart Humidifier (Local IoT & Blockchain Simulation)

Simulasi *end-to-end* perangkat *smart humidifier* berbasis **IoT (MQTT)** dan **Blockchain Lokal (Hardhat)** untuk mengotomatiskan kelembapan ruangan sekaligus menjamin keaslian log sensor menggunakan **SHA256 Hashing** dan **Solidity Smart Contract**.

## Arsitektur Sistem
`Simulator Humidifier (MQTT)` → `MQTT Broker Lokal (Aedes)` → `Backend Node.js (Threshold Logic + SHA256)` → `Hardhat Local Blockchain (Smart Contract)` → `Web Dashboard & Hash Verifier`

## Aturan Otomatisasi (*Threshold Logic*)
- **Humidity < 40%**: Mesin uap menyala (`ON`)
- **Humidity >= 50%**: Mesin uap mati (`OFF`)
- **40% – 49%**: Mempertahankan status terakhir (`HOLD`)

## Cara Menjalankan Proyek (4 Terminal)
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Terminal 1 — Jalankan Blockchain Lokal Hardhat:**
   ```bash
   npx hardhat node
   ```
3. **Terminal 2 — Deploy Smart Contract & Jalankan Backend:**
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   node backend.js
   ```
4. **Terminal 3 — Jalankan Simulator Sensor Misty:**
   ```bash
   node simulator.js
   ```
5. **Terminal 4 — Jalankan Web Dashboard:**
   ```bash
   node dashboard.js
   ```
   Buka browser dan akses `http://localhost:3000`.
