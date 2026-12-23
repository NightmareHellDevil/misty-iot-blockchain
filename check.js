// Digunakan untuk debugging mengecek jumlah blok terakhir dan ketersediaan contract
const { ethers } = require("ethers");
const artifact = require("./artifacts/contracts/MistyHumidifier.sol/MistyHumidifier.json");

const ADDR = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

(async () => {
  const p = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  console.log("Block terakhir        :", await p.getBlockNumber());

  const code = await p.getCode(ADDR);
  console.log("Contract ada?         :", code !== "0x");

  const c = new ethers.Contract(ADDR, artifact.abi, p);
  const events = await c.queryFilter("DataStored");
  console.log("Jumlah event tersimpan:", events.length);
})();