const { createClient } = require('@supabase/supabase-js');
const path = require('path');

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

const BUCKET = 'item-images';

/**
 * Upload a file buffer to Supabase Storage
 * @param {Buffer} buffer - The file buffer
 * @param {string} originalName - Original filename (for extension)
 * @param {string} mimetype - MIME type of the file
 * @returns {Promise<string>} - Public URL of the uploaded file
 */
async function uploadImage(buffer, originalName, mimetype) {
    const ext = path.extname(originalName) || '.jpg';
    const filename = `${Date.now()}${ext}`;

    const { data, error } = await supabase.storage
        .from(BUCKET)
        .upload(filename, buffer, {
            contentType: mimetype,
            upsert: false
        });

    if (error) {
        throw new Error(`Supabase upload failed: ${error.message}`);
    }

    // Get public URL
    const { data: urlData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(filename);

    return urlData.publicUrl;
}

module.exports = { uploadImage };
