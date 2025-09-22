import fs from "fs";
import { google } from "googleapis";
import dotenv from "dotenv";

dotenv.config();

// Decode the base64-encoded service account key
const serviceAccount = JSON.parse(Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_B64, "base64").toString("utf-8"));

// Authenticate with Google Drive API
const auth = new google.auth.GoogleAuth({
  credentials: serviceAccount,
  scopes: ["https://www.googleapis.com/auth/drive"],
});

const drive = google.drive({ version: "v3", auth });

/**
 * Create a folder inside the "Prescription" parent folder
 * @param {string} branchId - The branch-specific folder name
 * @returns {Promise<string>} - The created folder ID
 */
export const createFolder = async (branchId) => {
  try {
    // Find the "Prescription" folder ID
    const response = await drive.files.list({
      q: "name='Prescriptions' and mimeType='application/vnd.google-apps.folder' and trashed=false",
      fields: "files(id, name)",
    });

    if (!response.data.files.length) {
      throw new Error("Prescriptions folder not found. Please create it manually in Google Drive.");
    }

    const prescriptionFolderId = response.data.files[0].id;

    // Check if the branch folder already exists
    const existingFolder = await drive.files.list({
      q: `'${prescriptionFolderId}' in parents and name='${branchId}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: "files(id, name)",
    });

    if (existingFolder.data.files.length) {
      console.log(`Folder for branch ${branchId} already exists.`);
      return existingFolder.data.files[0].id; // Return existing folder ID
    }

    // Create the branch-specific folder inside "Prescription"
    const fileMetadata = {
      name: branchId,
      mimeType: "application/vnd.google-apps.folder",
      parents: [prescriptionFolderId],
    };

    const file = await drive.files.create({
      resource: fileMetadata,
      fields: "id",
    });

    console.log(`Branch folder ${branchId} created successfully.`);
    return file.data.id;
  } catch (error) {
    console.error(`Error creating branch folder:, ${error.message}`);
    throw error;
  }
};

/**
 * Uploads a file to a specific branch folder
 * @param {string} branchFolderId - The Google Drive folder ID for the branch
 * @param {string} filePath - The local file path to upload
 * @param {string} fileName - The desired file name in Google Drive
 * @returns {Promise<string>} - The uploaded file ID
 */
export const uploadFileToDrive = async (file, branchFolderId) => {
    try {
      if (!file) throw new Error("No file provided for upload.");
  
      const { path, originalname, mimetype } = file; // Extract file details
  
      const fileMetadata = {
        name: originalname,
        parents: [branchFolderId],
      };
  
      const media = {
        mimeType: mimetype, // Use multer's detected MIME type
        body: fs.createReadStream(path),
      };
  
      // Upload the file
      const fileResponse = await drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: "id",
      });
  
      const fileId = fileResponse.data.id;
      console.log(`File ${originalname} uploaded successfully.`);
  
      // Make the file publicly accessible
      await drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: "reader",
          type: "anyone",
        },
      });
  
      // Generate the public URL
      const publicUrl = `https://drive.google.com/uc?id=${fileId}`;
      //console.log(`Public URL: ${publicUrl}`);
  
      // Delete the temporary file after successful upload
      fs.unlinkSync(path);
  
      return publicUrl;
    } catch (error) {
      console.error(`Error uploading file:, ${error.message}`);
      throw new Error(`Error uploading file to Google Drive: ${error.message}`);
    }
  };