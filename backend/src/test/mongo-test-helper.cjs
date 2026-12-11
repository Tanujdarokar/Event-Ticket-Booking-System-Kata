const { MongoClient } = require("mongodb");

async function main() {
  const [uri, action] = process.argv.slice(2);

  if (!uri || !["ping", "drop"].includes(action)) {
    throw new Error("Expected a MongoDB URI and a valid action");
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();

    if (action === "ping") {
      await client.db().command({ ping: 1 });
      return;
    }

    await client.db().dropDatabase();
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
