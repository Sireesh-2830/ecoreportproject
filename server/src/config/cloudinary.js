const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const isCloudinaryConfigured = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name'
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log('Cloudinary configuration initialized.');
} else {
  console.log('Cloudinary credentials not provided or using defaults. Using local file storage fallback.');
}

/**
 * Uploads a file to Cloudinary if configured, otherwise returns local static URL
 * @param {string} filePath - path of local temp file
 * @param {string} folder - target Cloudinary folder
 */
const uploadToCloudinary = async (filePath, folder = 'ecoreport_issues') => {
  if (isCloudinaryConfigured()) {
    try {
      const result = await cloudinary.uploader.upload(filePath, {
        folder: folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto:good' }, { fetch_format: 'auto' }]
      });

      // Cleanup local temp file after upload
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      return {
        url: result.secure_url,
        publicId: result.public_id
      };
    } catch (error) {
      console.error('Cloudinary upload failed, falling back to local file URL:', error.message);
      // fallback to local file
    }
  }

  // Fallback to local server static URL
  const filename = filePath.split(/[\\/]/).pop();
  const targetDir = path.join(__dirname, '../../uploads');
  const targetPath = path.join(targetDir, filename);

  // If the file is inside the temp subfolder, move it to the parent uploads directory
  if (filePath !== targetPath && fs.existsSync(filePath)) {
    try {
      fs.renameSync(filePath, targetPath);
    } catch (e) {
      fs.copyFileSync(filePath, targetPath);
      fs.unlinkSync(filePath);
    }
  }

  return {
    url: `/uploads/${filename}`,
    publicId: `local_${filename}`
  };
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary
};
