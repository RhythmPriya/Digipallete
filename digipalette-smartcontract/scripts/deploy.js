const hre = require("hardhat");

async function main() {
  const DigiPalette = await hre.ethers.getContractFactory("DigiPalette");
  const digiPalette = await DigiPalette.deploy();

  await digiPalette.deployed();

  console.log("✅ DigiPalette deployed to:", digiPalette.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });


