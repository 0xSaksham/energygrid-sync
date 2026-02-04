const { postDeviceQuery } = require("./client");
const { generateSerialNumbers, chunkArray } = require("./aggregator");

const TOTAL_DEVICES = 500;
const BATCH_SIZE = 10;
const RATE_LIMIT_DELAY = 1100;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runAggregator() {
  console.log("🚀 Initializing EnergyGrid Sync...");

  const allSNs = generateSerialNumbers(TOTAL_DEVICES);
  const batches = chunkArray(allSNs, BATCH_SIZE);
  const aggregatedResults = [];

  console.log(
    `📋 Processing ${TOTAL_DEVICES} devices in ${batches.length} batches.`,
  );

  for (let i = 0; i < batches.length; i++) {
    const currentBatch = batches[i];
    let success = false;
    let retries = 0;

    while (!success && retries < 3) {
      try {
        const response = await postDeviceQuery(currentBatch);
        aggregatedResults.push(...response.data.data);

        console.log(
          `[Batch ${i + 1}/${batches.length}] ✅ Successfully fetched ${currentBatch.length} items.`,
        );
        success = true;
      } catch (error) {
        retries++;
        const status = error.response ? error.response.status : "Network Error";
        console.error(
          `[Batch ${i + 1}] ⚠️ Attempt ${retries} failed (${status}).`,
        );

        if (status === 429) {
          console.log(
            "   -> Rate limit hit. Waiting 2 seconds before retry...",
          );
          await sleep(2000);
        } else {
          await sleep(1000);
        }
      }
    }

    if (i < batches.length - 1) {
      await sleep(RATE_LIMIT_DELAY);
    }
  }

  console.log("\n==============================");
  console.log("✅ AGGREGATION COMPLETE");
  console.log(`📦 Total Devices Processed: ${aggregatedResults.length}`);
  console.log("📦 Sample Data (First Device):", aggregatedResults[0]);
  console.log("==============================\n");
}

runAggregator().catch((err) => {
  console.error("FATAL ERROR:", err.message);
  process.exit(1);
});
