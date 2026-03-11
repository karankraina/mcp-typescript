import crypto from "node:crypto";
import snowflake, { Binds } from "snowflake-sdk";

const SNOWFLAKE_PRIVATE_KEY = process.env.SNOWFLAKE_PRIVATE_KEY || '';
const SNOWFLAKE_PASSPHRASE = process.env.SNOWFLAKE_PASSPHRASE || '';
const SNOWFLAKE_ACCOUNT = process.env.SNOWFLAKE_ACCOUNT || '';
const SNOWFLAKE_USERNAME = process.env.SNOWFLAKE_USERNAME || '';
const SNOWFLAKE_WAREHOUSE = process.env.SNOWFLAKE_WAREHOUSE || "default";
const SNOWFLAKE_DATABASE = process.env.SNOWFLAKE_DATABASE || '';


const privateKeyObject = crypto.createPrivateKey({
    key: SNOWFLAKE_PRIVATE_KEY,
    format: "pem",
    passphrase: SNOWFLAKE_PASSPHRASE,
});

const privateKey = privateKeyObject.export({
    format: "pem",
    type: "pkcs8",
});


const connectionObject = {
    account: SNOWFLAKE_ACCOUNT,
    username: SNOWFLAKE_USERNAME,
    authenticator: "SNOWFLAKE_JWT",
    privateKey: privateKey as string,
    database: SNOWFLAKE_DATABASE,
    warehouse: SNOWFLAKE_WAREHOUSE,
}


const poolOptions = {
    evictionRunIntervalMillis: 60 * 1000,
    max: 5,
    min: 0,
};

const pool = snowflake.createPool(connectionObject, poolOptions);


export async function executeQuery(query: string, binds?: Binds) {
    return new Promise((resolve, reject) => {
      pool.use(async (clientConnection) => {
        clientConnection.execute({
          sqlText: query,
          binds,
          complete: function (err, stmt, rows) {
            if (err) {
              console.error(
                { error: err?.message },
                "[SNOWFLAKE] Some error occurred",
              );
              reject(err);
            } else {
              console.log(
                { rowsLength: rows?.length ?? 0, query },
                "[SNOWFLAKE] Query executed successfully",
              );
              resolve(rows);
            }
          },
        });
      });
    });
  }