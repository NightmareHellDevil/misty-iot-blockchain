const hre = require("hardhat");

async function main() {
  const MistyHumidifier = await hre.ethers.getContractFactory("MistyHumidifier");
  const misty = await MistyHumidifier.deploy();
  await misty.waitForDeployment();

  const address = await misty.getAddress();
  console.log("MistyHumidifier berhasil di-deploy ke alamat:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});