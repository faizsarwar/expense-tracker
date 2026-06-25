/* eslint-disable no-console */
const mongoose = require('mongoose');
const config = require('./config');

const {
  MONGO_DATABASE_USERNAME,
  MONGO_DATABASE_PASSWORD,
  MONGO_DATABASE_HOST,
  MONGO_DATABASE_NAME
} = process.env;

// Support plain local MongoDB (no auth) as fallback for easy local dev
const hasAuth = MONGO_DATABASE_USERNAME && MONGO_DATABASE_PASSWORD;
const remoteDb = `${MONGO_DATABASE_HOST}/${MONGO_DATABASE_NAME}?authSource=%24external&authMechanism=MONGODB-AWS&retryWrites=true&w=majority`;
const localDbWithAuth = `mongodb://${MONGO_DATABASE_USERNAME}:${MONGO_DATABASE_PASSWORD}@${MONGO_DATABASE_HOST}:27017/${MONGO_DATABASE_NAME}`;
const localDbNoAuth = `mongodb://${MONGO_DATABASE_HOST}:27017/${MONGO_DATABASE_NAME}`;

let mongoURL;
if (process.env.ENV !== 'dev') {
  mongoURL = remoteDb;
} else if (hasAuth) {
  mongoURL = localDbWithAuth;
} else {
  mongoURL = localDbNoAuth;
}

// Allow override via MONGO_URI env var
const finalURL = process.env.MONGO_URI || mongoURL;

const connect = () =>
  mongoose
    .set('strictQuery', false)
    .connect(finalURL, config)
    .then(() => {
      console.log('[MongoDB] CONNECTED!');
    })
    .catch(err => {
      console.error(err);
      console.error(`[MongoDB] ERROR: NOT CONNECTED! -> ${finalURL}`);
    });

connect();

module.exports = mongoose.connection;