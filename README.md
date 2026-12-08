# Misty — Smart Humidifier (Local IoT & Blockchain Simulation)

Simulasi *end-to-end* perangkat *smart humidifier* berbasis **IoT (MQTT)** dan **Blockchain Lokal (Hardhat)** untuk mengotomatiskan kelembapan ruangan sekaligus menjamin keaslian log sensor menggunakan **SHA256 Hashing** dan **Solidity Smart Contract**.

## Arsitektur Sistem
`Simulator Humidifier (MQTT)` $\rightarrow$ `MQTT Broker Lokal (Aedes)` $\rightarrow$ `Backend Node.js (Threshold Logic + SHA256)` $\rightarrow$ `Hardhat Local Blockchain (Smart Contract)` $\rightarrow$ `Web Dashboard & Hash Verifier`

## Aturan Otomatisasi (*Threshold Logic*)
- **Humidity < 40%**: Mesin uap menyala (`ON`)
- **Humidity >= 50%**: Mesin uap mati (`OFF`)
- **40% – 49%**: Mempertahankan status terakhir (`HOLD`)

## Cara Menjalankan Proyek (4 Terminal)
1. **Install dependencies:**
   ```bash
   npm install