const { Aedes } = require("aedes");
const net = require("net");
const mqtt = require("mqtt");
const crypto = require("crypto");
const { ethers } = require("ethers");
const contractArtifact = require("./artifacts/contracts/MistyHumidifier.sol/MistyHumidifier.json");

const CONTRACT_ADDRESS = "0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f";
const MQTT_PORT = 1883;

async function main() {
  // 1. Inisialisasi dan jalankan MQTT Broker Lokal
  const aedes = await Aedes.createBroker();
  const brokerServer = net.createServer((socket) => aedes.handle(socket));

  await new Promise((resolve) => {
    brokerServer.listen(MQTT_PORT, () => {
      console.log(`[MQTT BROKER] Berjalan di port ${MQTT_PORT}`);
      resolve();
    });
  });

  // 2. Hubungkan ke Hardhat Local Blockchain
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const signer = await provider.getSigner();
  const mistyContract = new ethers.Contract(
    CONTRACT_ADDRESS,
    contractArtifact.abi,
    signer
  );
  console.log("[BLOCKCHAIN] Terhubung ke Smart Contract:", CONTRACT_ADDRESS);

  // 3. Hubungkan Backend sebagai MQTT Client
  const client = mqtt.connect(`mqtt://localhost:${MQTT_PORT}`);
  let humidifierStatus = "OFF";
  let controlMode = "AUTO"; // "AUTO" atau "MANUAL"

  client.on("connect", () => {
    console.log("[BACKEND] Subscribe ke topik: misty/sensor & misty/mode\n");
    client.subscribe(["misty/sensor", "misty/mode"]);
  });

  client.on("message", async (topic, message) => {
    // Terima perintah tombol ON / OFF / AUTO dari Web Dashboard
    if (topic === "misty/mode") {
      try {
        const cmd = JSON.parse(message.toString());
        if (cmd.action === "AUTO") {
          controlMode = "AUTO";
          console.log(">>> [MODE] Kembali ke OTOMATIS (<40% ON, >=50% OFF) <<<\n");
        } else if (cmd.action === "ON" || cmd.action === "OFF") {
          controlMode = "MANUAL";
          humidifierStatus = cmd.action;
          client.publish(
            "misty/control",
            JSON.stringify({ status: humidifierStatus })
          );
          console.log(`>>> [MANUAL] Tombol Dashboard ditekan -> Mesin: ${humidifierStatus} <<<\n`);
        }
      } catch (err) {
        console.error("[ERROR MODE]", err.message);
      }
      return;
    }

    // Terima data kelembapan berkala dari Simulator
    if (topic === "misty/sensor") {
      try {
        const sensorData = JSON.parse(message.toString());
        const { deviceId, humidity } = sensorData;
        const timestamp = Math.floor(Date.now() / 1000);

        // Logika otomatis hanya berjalan jika mode sedang AUTO
        if (controlMode === "AUTO") {
          if (humidity < 40) {
            humidifierStatus = "ON";
          } else if (humidity >= 50) {
            humidifierStatus = "OFF";
          }
        }

        // Kirim status terkini ke simulator perangkat via MQTT
        client.publish(
          "misty/control",
          JSON.stringify({ status: humidifierStatus })
        );

        // Buat SHA256 Hash sebagai segel keaslian data
        const rawPayload = `${deviceId}|${humidity}|${humidifierStatus}|${timestamp}`;
        const dataHash = crypto
          .createHash("sha256")
          .update(rawPayload)
          .digest("hex");

        console.log(`[SENSOR] ${deviceId} | Kelembapan: ${humidity}% | Mesin: ${humidifierStatus} (${controlMode})`);
        console.log(`[SHA256] ${dataHash}`);

        // Simpan data dan hash ke Smart Contract Hardhat
        const tx = await mistyContract.storeData(
          deviceId,
          humidity,
          humidifierStatus,
          timestamp,
          dataHash
        );
        await tx.wait();

        console.log(`[BLOCKCHAIN] Tersimpan! Tx Hash: ${tx.hash}\n`);
      } catch (err) {
        console.error("[ERROR]", err.message);
      }
    }
  });
}

main().catch((err) => {
  console.error("[FATAL ERROR]", err);
});