const http = require("http");
const fs = require("fs");
const path = require("path");
const mqtt = require("mqtt");
const { ethers } = require("ethers");
const contractArtifact = require("./artifacts/contracts/MistyHumidifier.sol/MistyHumidifier.json");

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const PORT = 3000;

const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
const mistyContract = new ethers.Contract(
  CONTRACT_ADDRESS,
  contractArtifact.abi,
  provider
);

// Hubungkan dashboard ke MQTT Broker lokal untuk mengirim perintah tombol ON/OFF
const mqttClient = mqtt.connect("mqtt://localhost:1883");

const server = http.createServer(async (req, res) => {
  // Endpoint untuk tombol kontrol ON / OFF / AUTO dari tampilan web
  if (req.url === "/api/control" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const { action } = JSON.parse(body);
        if (["ON", "OFF", "AUTO"].includes(action)) {
          mqttClient.publish("misty/mode", JSON.stringify({ action }));
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true, action }));
        } else {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Perintah tidak valid" }));
        }
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Endpoint API untuk mengambil data & Tx Hash dari Blockchain
  if (req.url === "/api/records") {
    try {
      const events = await mistyContract.queryFilter("DataStored");
      const records = events.map((ev) => ({
        index: Number(ev.args[0]),
        deviceId: ev.args[1],
        humidity: Number(ev.args[2]),
        humidifierStatus: ev.args[3],
        timestamp: Number(ev.args[4]),
        dataHash: ev.args[5],
        txHash: ev.transactionHash,
        blockNumber: ev.blockNumber,
      }));

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ contractAddress: CONTRACT_ADDRESS, records }));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // Tampilkan halaman utama Web Dashboard
  const htmlPath = path.join(__dirname, "public", "index.html");
  fs.readFile(htmlPath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end("Gagal memuat index.html");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`[DASHBOARD] Misty Web Dashboard berjalan di http://localhost:${PORT}`);
});