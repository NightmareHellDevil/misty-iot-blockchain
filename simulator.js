const mqtt = require("mqtt");

const client = mqtt.connect("mqtt://localhost:1883");
const DEVICE_ID = "MISTY-01";

let currentHumidity = 43; // Kelembapan awal ruangan (%)
let machineStatus = "OFF";

client.on("connect", () => {
  console.log(`[DEVICE ${DEVICE_ID}] Terhubung ke MQTT Broker!`);
  client.subscribe("misty/control");

  // Kirim data sensor setiap 7 detik
  setInterval(() => {
    // Simulasi perubahan kelembapan ruangan
    if (machineStatus === "ON") {
      currentHumidity += 1; // Uap menyala -> kelembapan naik
    } else {
      currentHumidity -= 1; // Uap mati -> udara mengering perlahan
    }

    const payload = JSON.stringify({
      deviceId: DEVICE_ID,
      humidity: currentHumidity,
    });

    console.log(`[PUBLISH] Mengirim kelembapan: ${currentHumidity}% (Status Mesin: ${machineStatus})`);
    client.publish("misty/sensor", payload);
  }, 7000);
});

// Menerima perintah ON/OFF dari Backend Node.js
client.on("message", (topic, message) => {
  if (topic === "misty/control") {
    const command = JSON.parse(message.toString());
    if (command.status !== machineStatus) {
      machineStatus = command.status;
      console.log(`>>> [PERINTAH DITERIMA] Mesin Uap diubah menjadi: ${machineStatus} <<<\n`);
    }
  }
});