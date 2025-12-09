// Upload Modal Functions
function openUploadModal() {
  document.getElementById('uploadModal').style.display = 'block';
}

function closeUploadModal() {
  document.getElementById('uploadModal').style.display = 'none';
  document.getElementById('uploadForm').reset();
  document.getElementById('uploadProgress').style.display = 'none';
}

// View Modal Functions
function closeViewModal() {
  document.getElementById('viewModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
  const uploadModal = document.getElementById('uploadModal');
  const viewModal = document.getElementById('viewModal');
  
  if (event.target === uploadModal) {
    closeUploadModal();
  }
  if (event.target === viewModal) {
    closeViewModal();
  }
}

// Upload Form Handler
document.getElementById('uploadForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(e.target);
  const progressDiv = document.getElementById('uploadProgress');
  const progressFill = progressDiv.querySelector('.progress-fill');
  
  try {
    progressDiv.style.display = 'block';
    progressFill.style.width = '50%';
    
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.json();
    
    if (result.success) {
      progressFill.style.width = '100%';
      setTimeout(() => {
        alert('✅ Image uploaded successfully!');
        closeUploadModal();
        location.reload();
      }, 500);
    } else {
      throw new Error(result.error || 'Upload failed');
    }
  } catch (error) {
    console.error('Upload error:', error);
    alert('❌ Upload failed: ' + error.message);
    progressDiv.style.display = 'none';
  }
});

// View Image Details
async function viewImage(publicId, imageUrl) {
  const modal = document.getElementById('viewModal');
  const detailsDiv = document.getElementById('imageDetails');
  
  try {
    detailsDiv.innerHTML = '<p style="text-align: center;">Loading...</p>';
    modal.style.display = 'block';
    
    const response = await fetch(`/api/images/${encodeURIComponent(publicId)}`);
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    const createdDate = new Date(data.created_at).toLocaleString();
    const sizeKB = (data.bytes / 1024).toFixed(2);
    const sizeMB = (data.bytes / (1024 * 1024)).toFixed(2);
    
    detailsDiv.innerHTML = `
      <img src="${imageUrl}" alt="${publicId}">
      <h3 style="margin-bottom: 20px;">Image Details</h3>
      <div class="detail-row">
        <div class="detail-label">Public ID:</div>
        <div class="detail-value">${data.public_id}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Dimensions:</div>
        <div class="detail-value">${data.width} × ${data.height} px</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Size:</div>
        <div class="detail-value">${sizeKB} KB (${sizeMB} MB)</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Format:</div>
        <div class="detail-value">${data.format.toUpperCase()}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Created:</div>
        <div class="detail-value">${createdDate}</div>
      </div>
      <div class="detail-row">
        <div class="detail-label">Resource Type:</div>
        <div class="detail-value">${data.resource_type}</div>
      </div>
      ${data.tags && data.tags.length > 0 ? `
        <div class="detail-row">
          <div class="detail-label">Tags:</div>
          <div class="detail-value">${data.tags.join(', ')}</div>
        </div>
      ` : ''}
      <div class="detail-row">
        <div class="detail-label">URL:</div>
        <div class="detail-value"><a href="${data.secure_url}" target="_blank">Open in new tab</a></div>
      </div>
      <div style="margin-top: 20px; display: flex; gap: 10px;">
        <button onclick="downloadImage('${data.secure_url}', '${data.public_id}')" class="btn btn-primary" style="flex: 1;">
          📥 Download
        </button>
        <button onclick="copyToClipboard('${data.secure_url}')" class="btn btn-secondary" style="flex: 1;">
          📋 Copy URL
        </button>
      </div>
    `;
  } catch (error) {
    console.error('Error fetching image details:', error);
    detailsDiv.innerHTML = `<p style="color: #dc3545;">Error loading image details: ${error.message}</p>`;
  }
}

// Delete Image
async function deleteImage(publicId) {
  if (!confirm(`Are you sure you want to delete "${publicId}"?\n\nThis action cannot be undone.`)) {
    return;
  }
  
  try {
    const response = await fetch(`/api/images/${encodeURIComponent(publicId)}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    
    if (result.success) {
      alert('✅ Image deleted successfully!');
      
      // Remove the card from the DOM
      const card = document.querySelector(`[data-public-id="${publicId}"]`);
      if (card) {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.8)';
        setTimeout(() => {
          card.remove();
          
          // Check if there are no more images
          const gallery = document.querySelector('.gallery');
          if (gallery.children.length === 0) {
            location.reload();
          }
        }, 300);
      }
    } else {
      throw new Error(result.error || 'Delete failed');
    }
  } catch (error) {
    console.error('Delete error:', error);
    alert('❌ Delete failed: ' + error.message);
  }
}

// Download Image
async function downloadImage(url, publicId) {
  try {
    // Fetch the image as a blob
    const response = await fetch(url);
    const blob = await response.blob();
    
    // Create a temporary URL for the blob
    const blobUrl = window.URL.createObjectURL(blob);
    
    // Create a temporary anchor element and trigger download
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = publicId.split('/').pop() + '.jpg'; // Extract filename from public_id
    document.body.appendChild(a);
    a.click();
    
    // Cleanup
    document.body.removeChild(a);
    window.URL.revokeObjectURL(blobUrl);
    
    alert('✅ Download started!');
  } catch (error) {
    console.error('Download error:', error);
    alert('❌ Download failed. The image will open in a new tab instead.');
    window.open(url, '_blank');
  }
}

// Copy to Clipboard
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    alert('✅ URL copied to clipboard!');
  }).catch(err => {
    console.error('Copy failed:', err);
    alert('❌ Failed to copy URL');
  });
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // ESC to close modals
  if (e.key === 'Escape') {
    closeUploadModal();
    closeViewModal();
  }
  
  // Ctrl/Cmd + U to open upload modal
  if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
    e.preventDefault();
    openUploadModal();
  }
});
