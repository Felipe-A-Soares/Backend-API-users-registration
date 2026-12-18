/* global use, db */
// MongoDB Playground
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.

const database = "Registers_users_API";
const collection = "users";
const validator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["name", "age", "email", "active"],
    properties: {
      name: { bsonType: "string" },
      age: { bsonType: ["int", "long"], minimum: 0 },
      email: { bsonType: "string" },
      active: { bsonType: "bool" },
    },
  },
};

use(database);

const existingCollection = db.getCollectionInfos({ name: collection })[0];
const existingValidator =
  existingCollection && existingCollection.options && existingCollection.options.validator;

let status;

if (!existingCollection) {
  db.createCollection(collection, {
    validator,
    validationLevel: "strict",
    validationAction: "error",
  });
  status = "created";
} else {
  const result = db.runCommand({
    collMod: collection,
    validator,
    validationLevel: "strict",
    validationAction: "error",
  });
  if (result.ok !== 1) {
    throw new Error(`Could not add document validation to ${database}.${collection}.`);
  }
  status = existingValidator ? "validator_updated" : "validator_added";
}

const collectionInfo = db.getCollectionInfos({ name: collection })[0];
({
  database,
  collection,
  status,
  validator: collectionInfo && collectionInfo.options && collectionInfo.options.validator,
});
