const { MongoClient } = require('mongodb');

async function main() {
  const uri = "mongodb://localhost:27017";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const database = client.db('pointage_db');
    const users = database.collection('users');

    const allUsers = await users.find({}).toArray();
    console.log("--- USERS IN DATABASE ---");
    console.log(JSON.stringify(allUsers, null, 2));

    const collections = await database.listCollections().toArray();
    console.log("\n--- COLLECTIONS ---");
    console.log(collections.map(c => c.name));

  } catch (e) {
    console.error(e);
  } finally {
    await client.close();
  }
}

main();
