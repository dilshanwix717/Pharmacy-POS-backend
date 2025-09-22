/**
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
// import { google } from "googleapis";
// import fs from "fs";
// import path from "path";

// const SCOPES = ["https://www.googleapis.com/auth/drive"];

// const TOKEN_PATH = process.env.GOOGLE_TOKEN_PATH || path.join(process.cwd(), "src/etc/secrets", "token.json");
// const CREDENTIALS_PATH = process.env.GOOGLE_CREDENTIALS_PATH || path.join(process.cwd(), "src/etc/secrets", "client_secret.json");

// const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));

// const { client_secret, client_id, redirect_uris } = credentials.web;
// const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

// // Load or refresh the OAuth token
// async function authorize() {
//     try {
//         if (fs.existsSync(TOKEN_PATH)) {
//             const token = JSON.parse(fs.readFileSync(TOKEN_PATH));
//             oAuth2Client.setCredentials(token);

//             // Check if the token has expired
//             if (oAuth2Client.isTokenExpiring()) {
//                 // If the token is expiring soon, refresh it using the refresh token
//                 const { credentials: newCredentials } = await oAuth2Client.refreshAccessToken();
//                 // Save the new credentials to the token file
//                 fs.writeFileSync(TOKEN_PATH, JSON.stringify(newCredentials));
//                 oAuth2Client.setCredentials(newCredentials);
//             }
//         } else {
//             throw new Error("OAuth token not found. Please authenticate first.");
//         }
//     } catch (err) {
//         console.error("Error loading or refreshing OAuth token:", err.message);
//         throw new Error(`Failed to load or refresh OAuth token: ${err.message}`);
//     }
// }

// /**
//  * Create a folder in Google Drive.
//  * @param {string} folderName - Name of the folder.
//  * @param {string} parentFolderId - ID of the parent folder (optional).
//  * @returns {string} - The folder ID.
//  */
// export const createFolder = async (folderName, parentFolderId = null) => {
//     try {
//         await authorize();
//         const drive = google.drive({ version: "v3", auth: oAuth2Client });

//         const fileMetadata = {
//             name: folderName,
//             mimeType: "application/vnd.google-apps.folder",
//             parents: parentFolderId ? [parentFolderId] : [],
//         };

//         const response = await drive.files.create({
//             resource: fileMetadata,
//             fields: "id",
//         });

//         return response.data.id;
//     } catch (err) {
//         console.error("Error creating folder in Google Drive:", err.message);
//         throw new Error(`Failed to create folder in Google Drive: ${err.message}`);
//     }
// };

// /**
//  * Upload a file to Google Drive.
//  * @param {object} file - The file object from Multer or similar.
//  * @param {string} folderId - The ID of the folder to upload the file to.
//  * @returns {string} - The file link.
//  */
// export const uploadFileToDrive = async (file, folderId) => {
//     try {
//         await authorize();
//     const drive = google.drive({ version: "v3", auth: oAuth2Client });

//     const fileMetadata = {
//         name: file.originalname,
//         parents: [folderId],
//     };

//     const media = {
//         mimeType: file.mimetype,
//         body: fs.createReadStream(file.path),
//     };

//     const response = await drive.files.create({
//         resource: fileMetadata,
//         media: media,
//         fields: "id",
//     });

//     // Make the file publicly accessible
//     await drive.permissions.create({
//         fileId: response.data.id,
//         requestBody: {
//             role: "reader",
//             type: "anyone",
//         },
//     });

//     // Return the file link
//     return `https://drive.google.com/uc?export=view&id=${response.data.id}`;
//     } catch (err) {
//         console.error("Error uploading to Google Drive:", err.message);
//         throw new Error(`Failed to upload file to Google Drive ${err.message}`);
//     }
// };

/**
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! 2025-02-18 !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
// import { google } from "googleapis";
// import fs from "fs";
// import path from "path";

// const SCOPES = ["https://www.googleapis.com/auth/drive"];

// // Use environment variables for file paths
// const TOKEN_PATH = process.env.GOOGLE_TOKEN_PATH || path.join(process.cwd(), "src/etc/secrets", "token.json");
// const CREDENTIALS_PATH = process.env.GOOGLE_CREDENTIALS_PATH || path.join(process.cwd(), "src/etc/secrets", "client_secret.json");

// // Read credentials from the file
// const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));

// const { client_secret, client_id, redirect_uris } = credentials.web;
// const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

// // Load or refresh the OAuth token
// async function authorize() {
//     try {
//         const token = process.env.GOOGLE_ACCESS_TOKEN;

//         if (!token) {
//             throw new Error("OAuth token not found in environment variables.");
//         }

//         oAuth2Client.setCredentials(JSON.parse(token));

//         // Check if the token is expiring and refresh it
//         if (oAuth2Client.isTokenExpiring()) {
//             await refreshAccessToken();
//         }
//     } catch (err) {
//         console.error("Error loading OAuth token:", err.message);
//         throw new Error(`Failed to load OAuth token: ${err.message}`);
//     }
// }


// // Refresh the access token using the refresh token
// async function refreshAccessToken() {
//     try {
//         const { credentials } = await oAuth2Client.refreshAccessToken();
//         oAuth2Client.setCredentials(credentials);

//         // Save the new token in an environment variable
//         process.env.GOOGLE_ACCESS_TOKEN = JSON.stringify(credentials);

//         console.log("Access token refreshed successfully.");
//     } catch (error) {
//         console.error("Error refreshing access token:", error.message);
//         throw new Error("Failed to refresh access token.");
//     }
// }



// /**
//  * Create a folder in Google Drive.
//  * @param {string} folderName - Name of the folder.
//  * @param {string} parentFolderId - ID of the parent folder (optional).
//  * @returns {string} - The folder ID.
//  */
// export const createFolder = async (folderName, parentFolderId = null) => {
//     try {
//         await authorize(); // Ensure that the token is valid and refreshed if necessary
//         const drive = google.drive({ version: "v3", auth: oAuth2Client });

//         const fileMetadata = {
//             name: folderName,
//             mimeType: "application/vnd.google-apps.folder",
//             parents: parentFolderId ? [parentFolderId] : [],
//         };

//         const response = await drive.files.create({
//             resource: fileMetadata,
//             fields: "id",
//         });

//         return response.data.id;
//     } catch (err) {
//         console.error("Error creating folder in Google Drive:", err.message);
//         throw new Error(`Failed to create folder in Google Drive: ${err.message}`);
//     }
// };

// /**
//  * Upload a file to Google Drive.
//  * @param {object} file - The file object from Multer or similar.
//  * @param {string} folderId - The ID of the folder to upload the file to.
//  * @returns {string} - The file link.
//  */
// export const uploadFileToDrive = async (file, folderId) => {
//     try {
//         await authorize(); // Ensure that the token is valid and refreshed if necessary
//         const drive = google.drive({ version: "v3", auth: oAuth2Client });

//         const fileMetadata = {
//             name: file.originalname,
//             parents: [folderId],
//         };

//         const media = {
//             mimeType: file.mimetype,
//             body: fs.createReadStream(file.path),
//         };

//         const response = await drive.files.create({
//             resource: fileMetadata,
//             media: media,
//             fields: "id",
//         });

//         // Make the file publicly accessible
//         await drive.permissions.create({
//             fileId: response.data.id,
//             requestBody: {
//                 role: "reader",
//                 type: "anyone",
//             },
//         });

//         // Return the file link
//         return `https://drive.google.com/uc?export=view&id=${response.data.id}`;
//     } catch (err) {
//         console.error("Error uploading to Google Drive:", err.message);
//         throw new Error(`Failed to upload file to Google Drive ${err.message}`);
//     }
// };
/**
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */
import { google } from "googleapis";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config(); // Load environment variables

const SCOPES = ["https://www.googleapis.com/auth/drive"];
const TOKEN_PATH = process.env.GOOGLE_TOKEN_PATH || path.join(process.cwd(), "src/etc/secrets", "token.json");
const CREDENTIALS_PATH = process.env.GOOGLE_CREDENTIALS_PATH || path.join(process.cwd(), "src/etc/secrets", "client_secret.json");

// Read credentials from the JSON file
const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, "utf-8"));
const { client_secret, client_id, redirect_uris } = credentials.web;
const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

// Load OAuth token from .env or fallback to the token.json file
async function authorize() {
    try {
        let token;

        if (process.env.GOOGLE_ACCESS_TOKEN) {
            token = JSON.parse(process.env.GOOGLE_ACCESS_TOKEN);
        } else if (fs.existsSync(TOKEN_PATH)) {
            token = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf-8"));
        } else {
            throw new Error("OAuth token not found. Please authenticate first.");
        }

        oAuth2Client.setCredentials(token);

        // Refresh the token if it's expired
        if (token.expiry_date && token.expiry_date < Date.now()) {
            await refreshAccessToken();
        }
    } catch (err) {
        console.error("Error loading OAuth token:", err.message);
        throw new Error(`Failed to load OAuth token: ${err.message}`);
    }
}

// Refresh the access token using the refresh token
async function refreshAccessToken() {
    try {
        const { credentials } = await oAuth2Client.refreshAccessToken();
        oAuth2Client.setCredentials(credentials);

        // Log the new token so it can be manually updated in .env
        console.log("New access token:", JSON.stringify(credentials));

        // Optional: If your environment supports dynamic variables, update process.env
        process.env.GOOGLE_ACCESS_TOKEN = JSON.stringify(credentials);
    } catch (error) {
        console.error("Error refreshing access token:", error.message);
        throw new Error("Failed to refresh access token.");
    }
}

/**
 * Create a folder in Google Drive.
 * @param {string} folderName - Name of the folder.
 * @param {string} parentFolderId - ID of the parent folder (optional).
 * @returns {string} - The folder ID.
 */
export const createFolder = async (folderName, parentFolderId = null) => {
    try {
        await authorize();
        const drive = google.drive({ version: "v3", auth: oAuth2Client });

        const fileMetadata = {
            name: folderName,
            mimeType: "application/vnd.google-apps.folder",
            parents: parentFolderId ? [parentFolderId] : [],
        };

        const response = await drive.files.create({
            resource: fileMetadata,
            fields: "id",
        });

        return response.data.id;
    } catch (err) {
        console.error("Error creating folder in Google Drive:", err.message);
        throw new Error(`Failed to create folder in Google Drive: ${err.message}`);
    }
};

/**
 * Upload a file to Google Drive.
 * @param {object} file - The file object from Multer or similar.
 * @param {string} folderId - The ID of the folder to upload the file to.
 * @returns {string} - The file link.
 */
export const uploadFileToDrive = async (file, folderId) => {
    try {
        await authorize();
        const drive = google.drive({ version: "v3", auth: oAuth2Client });

        const fileMetadata = {
            name: file.originalname,
            parents: [folderId],
        };

        const media = {
            mimeType: file.mimetype,
            body: fs.createReadStream(file.path),
        };

        const response = await drive.files.create({
            resource: fileMetadata,
            media: media,
            fields: "id",
        });

        // Make the file publicly accessible
        await drive.permissions.create({
            fileId: response.data.id,
            requestBody: {
                role: "reader",
                type: "anyone",
            },
        });

        return `https://drive.google.com/uc?export=view&id=${response.data.id}`;
    } catch (err) {
        console.error("Error uploading to Google Drive:", err.message);
        throw new Error(`Failed to upload file to Google Drive: ${err.message}`);
    }
};
