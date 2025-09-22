/**
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
// import { google } from "googleapis";
// import fs from "fs";
// import path from "path";
// import readline from "readline";

// const SCOPES = ["https://www.googleapis.com/auth/drive"];

// // Use environment variables for file paths
// const TOKEN_PATH = process.env.GOOGLE_TOKEN_PATH || path.join(process.cwd(), "src/etc/secrets", "token.json");
// const CREDENTIALS_PATH = process.env.GOOGLE_CREDENTIALS_PATH || path.join(process.cwd(), "src/etc/secrets", "client_secret.json");

// // Read credentials from the file
// const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));

// const { client_secret, client_id, redirect_uris } = credentials.web;
// const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

// /**
//  * Get and store a new token after prompting for user authorization.
//  */
// async function getNewToken() {
//     const authUrl = oAuth2Client.generateAuthUrl({
//         access_type: "offline",
//         scope: SCOPES,
//     });

//     console.log("Authorize this app by visiting this URL:", authUrl);

//     const rl = readline.createInterface({
//         input: process.stdin,
//         output: process.stdout,
//     });

//     rl.question("Enter the code from that page here: ", (code) => {
//         rl.close();

//         oAuth2Client.getToken(code, (err, token) => {
//             if (err) {
//                 console.error("Error retrieving access token:", err);
//                 return;
//             }

//             // Store the token to disk for later program executions
//             fs.writeFileSync(TOKEN_PATH, JSON.stringify(token));
//             console.log("Token stored to", TOKEN_PATH);
//         });
//     });
// }

// // Check if we have a token, otherwise generate a new one
// if (fs.existsSync(TOKEN_PATH)) {
//     const token = JSON.parse(fs.readFileSync(TOKEN_PATH));
//     oAuth2Client.setCredentials(token);
// } else {
//     getNewToken();
// }
import { google } from "googleapis";
import fs from "fs";
import path from "path";
import readline from "readline";

const SCOPES = ["https://www.googleapis.com/auth/drive"];

// Use environment variables for file paths
const TOKEN_PATH = process.env.GOOGLE_TOKEN_PATH || path.join(process.cwd(), "src/etc/secrets", "token.json");
const CREDENTIALS_PATH = process.env.GOOGLE_CREDENTIALS_PATH || path.join(process.cwd(), "src/etc/secrets", "client_secret.json");

// Read credentials from the file
const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));

const { client_secret, client_id, redirect_uris } = credentials.web;
const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

/**
 * Get and store a new token after prompting for user authorization.
 */
async function getNewToken() {
    const authUrl = oAuth2Client.generateAuthUrl({
        access_type: "offline",
        scope: SCOPES,
    });

    console.log("Authorize this app by visiting this URL:", authUrl);

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    rl.question("Enter the code from that page here: ", (code) => {
        rl.close();

        oAuth2Client.getToken(code, (err, token) => {
            if (err) {
                console.error("Error retrieving access token:", err);
                return;
            }

            // Store the token to disk for later program executions
            fs.writeFileSync(TOKEN_PATH, JSON.stringify(token));
            console.log("Token stored to", TOKEN_PATH);
        });
    });
}

// Function to check if the token is expired or about to expire
async function checkAndRefreshToken() {
    if (fs.existsSync(TOKEN_PATH)) {
        const token = JSON.parse(fs.readFileSync(TOKEN_PATH));

        // Check if the token is expired or near expiry (e.g., within 10 minutes)
        if (token.expiry_date < Date.now() + 10 * 60 * 1000) {
            console.log("Token is about to expire, refreshing...");

            // Delete the existing token file
            fs.unlinkSync(TOKEN_PATH);
            console.log("Deleted the expired token.");

            // Trigger new token authorization
            await getNewToken();
        } else {
            oAuth2Client.setCredentials(token);
            console.log("Token is still valid.");
        }
    } else {
        console.log("No token found, obtaining a new one...");
        await getNewToken();
    }
}

// Check and refresh token before running any operations
checkAndRefreshToken();
