# ☁️ Cloudinary Dashboard

A simple, beautiful dashboard to manage your Cloudinary images with ease. Upload, view, search, and delete images from your Cloudinary account through an intuitive web interface.

## ✨ Features

- 📤 **Upload Images** - Upload images directly to your Cloudinary account with optional folders and tags
- 🖼️ **View Gallery** - See all your images in a beautiful grid layout
- 🔍 **Search** - Search images by name or tags
- 👁️ **View Details** - See detailed information about each image (dimensions, size, format, etc.)
- 🗑️ **Delete Images** - Remove images from your Cloudinary account
- 📱 **Responsive Design** - Works perfectly on desktop and mobile devices
- ⚡ **Real-time Updates** - Instant feedback on all operations

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- A Cloudinary account ([Sign up for free](https://cloudinary.com/))

### Installation

1. **Install dependencies:**
   ```powershell
   npm install
   ```

2. **Your `.env` file is already configured with:**
   ```
   CLOUDINARY_CLOUD_NAME=dsz65nac2
   CLOUDINARY_API_KEY=962399641476619
   CLOUDINARY_API_SECRET=j5kUqGkx21XUAK02CCQQ7VdNU6U
   ```

3. **Start the server:**
   ```powershell
   npm start
   ```

4. **Open your browser and visit:**
   ```
   http://localhost:3000
   ```

## 🎯 Usage

### Upload Images
- Click the "📤 Upload Image" button
- Select an image file
- Optionally specify a folder and tags
- Click "Upload"

### Search Images
- Use the search bar at the top
- Search by image name or tags
- Click "Clear" to show all images

### View Image Details
- Click the "👁️ View" button on any image
- See full details including dimensions, size, format, and creation date
- Download or copy the image URL

### Delete Images
- Click the "🗑️ Delete" button on any image
- Confirm the deletion
- The image will be removed from Cloudinary

## 🎨 Keyboard Shortcuts

- `Ctrl/Cmd + U` - Open upload modal
- `ESC` - Close any open modal

## 📁 Project Structure

```
clouddinary-portal/
├── server.js           # Express server with all API routes
├── package.json        # Project dependencies
├── .env               # Cloudinary credentials (DO NOT commit)
├── .gitignore         # Git ignore file
├── views/
│   └── dashboard.ejs  # Main dashboard template
└── public/
    ├── style.css      # Stylesheet
    └── script.js      # Client-side JavaScript
```

## 🛠️ API Endpoints

- `GET /` - Dashboard homepage
- `GET /api/images` - Get all images (with pagination)
- `GET /api/images/:publicId` - Get single image details
- `POST /api/upload` - Upload new image
- `DELETE /api/images/:publicId` - Delete image
- `GET /api/stats` - Get Cloudinary usage statistics

## 🔧 Development Mode

To run with auto-restart on file changes:

```powershell
npm run dev
```

## 📝 Notes

- Images are stored in your Cloudinary account
- All operations are performed directly through Cloudinary's API
- The dashboard is read/write - changes affect your actual Cloudinary storage
- Maximum 100 images per page (configurable in `server.js`)

## 🔒 Security

- Never commit your `.env` file to version control
- Keep your API credentials secure
- The `.gitignore` file is configured to exclude sensitive files

## 🆘 Troubleshooting

**Port already in use?**
- Change the PORT in `.env` file or set it: `PORT=4000 npm start`

**Images not loading?**
- Verify your Cloudinary credentials in `.env`
- Check your internet connection
- Make sure your Cloudinary account is active

**Upload failing?**
- Check file size limits (default: depends on your Cloudinary plan)
- Ensure the file is a valid image format

## 📦 Dependencies

- **express** - Web server framework
- **cloudinary** - Cloudinary SDK for Node.js
- **dotenv** - Environment variable management
- **multer** - File upload handling
- **ejs** - Template engine

## 📄 License

ISC

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

Made with ❤️ using Cloudinary and Node.js
