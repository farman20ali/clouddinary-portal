const express = require('express');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Routes

// Get folders
app.get('/api/folders', async (req, res) => {
  try {
    const result = await cloudinary.api.root_folders();
    res.json({ folders: result.folders });
  } catch (error) {
    console.error('Error fetching folders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Home page - Dashboard
app.get('/', async (req, res) => {
  try {
    const { folder, page, sort_by, search } = req.query;
    const perPage = 30;
    const currentPage = parseInt(page) || 1;
    const sortOrder = sort_by === 'oldest' ? 'asc' : 'desc';
    
    // Fetch all results first (for search and pagination)
    const allResults = await cloudinary.search
      .expression('resource_type:image')
      .sort_by('uploaded_at', sortOrder)
      .max_results(500)
      .execute();
    
    let filteredImages = allResults.resources;
    
    // Filter by folder
    if (folder && folder !== 'all') {
      filteredImages = filteredImages.filter(img => 
        img.folder === folder || img.public_id.startsWith(folder + '/')
      );
    }
    
    // Filter by search term (search in filename and public_id)
    if (search && search.trim()) {
      const searchLower = search.toLowerCase().trim();
      filteredImages = filteredImages.filter(img => {
        const filename = img.public_id.split('/').pop().toLowerCase();
        const publicId = img.public_id.toLowerCase();
        return filename.includes(searchLower) || publicId.includes(searchLower);
      });
    }
    
    const totalImages = filteredImages.length;
    const totalPages = Math.ceil(totalImages / perPage);
    
    // Paginate results
    const startIdx = (currentPage - 1) * perPage;
    const endIdx = startIdx + perPage;
    const paginatedImages = filteredImages.slice(startIdx, endIdx);
    
    // Get all folders by extracting from images
    let folders = [];
    const folderSet = new Set();
    allResults.resources.forEach(img => {
      if (img.folder) {
        folderSet.add(img.folder);
      }
      // Also extract folders from public_id path
      const parts = img.public_id.split('/');
      if (parts.length > 1) {
        // Add all folder levels
        for (let i = 0; i < parts.length - 1; i++) {
          const folderPath = parts.slice(0, i + 1).join('/');
          folderSet.add(folderPath);
        }
      }
    });
    
    folders = Array.from(folderSet).sort().map(name => ({
      name: name,
      path: name
    }));

    res.render('dashboard', { 
      images: paginatedImages,
      folder: folder || 'all',
      folders: folders,
      currentPage: currentPage,
      totalPages: totalPages,
      totalImages: totalImages,
      sort_by: sort_by || 'newest',
      search: search || '',
      perPage: perPage
    });
  } catch (error) {
    console.error('Error fetching images:', error);
    res.render('dashboard', { 
      images: [], 
      folder: 'all',
      folders: [],
      currentPage: 1,
      totalPages: 0,
      totalImages: 0,
      error: error.message,
      sort_by: 'newest',
      search: '',
      perPage: 30
    });
  }
});

// Get all images (API endpoint)
app.get('/api/images', async (req, res) => {
  try {
    const { folder, page, sort_by } = req.query;
    const perPage = 30;
    const currentPage = parseInt(page) || 1;
    const sortOrder = sort_by === 'oldest' ? 'asc' : 'desc';
    
    let expression = 'resource_type:image';
    if (folder && folder !== 'all') {
      expression = `resource_type:image AND folder:${folder}`;
    }
    
    const result = await cloudinary.search
      .expression(expression)
      .sort_by('uploaded_at', sortOrder)
      .max_results(500)
      .execute();
    
    const totalImages = result.total_count;
    const totalPages = Math.ceil(totalImages / perPage);
    const startIdx = (currentPage - 1) * perPage;
    const endIdx = startIdx + perPage;

    res.json({
      images: result.resources.slice(startIdx, endIdx),
      totalImages: totalImages,
      totalPages: totalPages,
      currentPage: currentPage
    });
  } catch (error) {
    console.error('Error fetching images:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single image details
app.get('/api/images/:publicId', async (req, res) => {
  try {
    const publicId = req.params.publicId;
    const result = await cloudinary.api.resource(publicId, {
      resource_type: 'image',
      image_metadata: true
    });
    res.json(result);
  } catch (error) {
    console.error('Error fetching image details:', error);
    res.status(500).json({ error: error.message });
  }
});

// Upload image
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Convert buffer to base64
    const b64 = Buffer.from(req.file.buffer).toString('base64');
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(dataURI, {
      folder: req.body.folder || '',
      tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : []
    });

    res.json({
      success: true,
      image: result
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete image
app.delete('/api/images/:publicId', async (req, res) => {
  try {
    const publicId = req.params.publicId;
    const result = await cloudinary.uploader.destroy(publicId);
    
    if (result.result === 'ok') {
      res.json({ success: true, message: 'Image deleted successfully' });
    } else {
      res.status(404).json({ error: 'Image not found or already deleted' });
    }
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Cloudinary usage stats
app.get('/api/stats', async (req, res) => {
  try {
    const usage = await cloudinary.api.usage();
    res.json(usage);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Cloudinary Dashboard running on http://localhost:${PORT}`);
  console.log(`📁 Cloud Name: ${process.env.CLOUDINARY_CLOUD_NAME}`);
});
