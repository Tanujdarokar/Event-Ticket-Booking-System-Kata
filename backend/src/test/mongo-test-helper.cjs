const { MongoClient } = require("mongodb");

async function main() {
  const [uri, action, payloadJson] = process.argv.slice(2);

  if (!uri || !["ping", "drop", "find", "create"].includes(action)) {
    throw new Error("Expected a MongoDB URI and a valid action");
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();

    if (action === "ping") {
      await client.db().command({ ping: 1 });
      return;
    }

    if (action === "drop") {
      await client.db().dropDatabase();
      return;
    }

    const users = client.db().collection("users");

    if (action === "find") {
      const payload = JSON.parse(payloadJson);
      const user = await users.findOne({ email: payload.email });
      process.stdout.write(JSON.stringify(user));
      return;
    }

    if (action === "create") {
      const payload = JSON.parse(payloadJson);
      await users.insertOne(payload);
    }
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
