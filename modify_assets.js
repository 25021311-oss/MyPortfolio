const fs = require('fs');

// UPDATE CSS
let css = fs.readFileSync('index.css', 'utf8');
const newCss = `

/* Document Upload Container */
.card-doc-container {
  display: flex;
  align-items: stretch;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.card-doc-container .card-doc-btn {
  margin-top: 0;
  flex: 1;
}

.card-doc-delete {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 1rem;
  background: rgba(255, 59, 48, 0.1);
  border: 1px solid rgba(255, 59, 48, 0.3);
  border-radius: 8px;
  color: #ff3b30;
  cursor: pointer;
  transition: all 0.3s ease;
}

.card-doc-delete:hover {
  background: rgba(255, 59, 48, 0.2);
  border-color: rgba(255, 59, 48, 0.5);
  box-shadow: 0 0 15px rgba(255, 59, 48, 0.2);
  transform: translateY(-2px);
}

.card-doc-btn.has-file {
  background: linear-gradient(135deg, rgba(39, 201, 63, 0.1) 0%, rgba(0, 240, 255, 0.1) 100%);
  border-color: rgba(39, 201, 63, 0.4);
}

.card-doc-btn.has-file:hover {
  background: linear-gradient(135deg, rgba(39, 201, 63, 0.2) 0%, rgba(0, 240, 255, 0.2) 100%);
  border-color: rgba(39, 201, 63, 0.6);
  box-shadow: 0 0 15px rgba(39, 201, 63, 0.2);
}

.card-doc-btn.has-file .doc-btn-text {
  color: #27c93f;
}

.card-doc-btn.has-file svg.icon-upload {
  display: none;
}

.card-doc-btn.has-file svg.icon-view {
  display: inline-block !important;
  color: #27c93f;
}
`;

if (!css.includes('.card-doc-container')) {
  fs.writeFileSync('index.css', css + newCss);
  console.log('CSS updated successfully.');
}

// UPDATE JS
let js = fs.readFileSync('index.js', 'utf8');

const dbCode = `
  // --- INDEXEDDB FOR PDF FILES ---
  let db;
  let activeUploadId = null;
  const dbName = "PortfolioDB";
  const storeName = "pdfFiles";

  const request = indexedDB.open(dbName, 1);
  
  request.onupgradeneeded = (event) => {
    db = event.target.result;
    if (!db.objectStoreNames.contains(storeName)) {
      db.createObjectStore(storeName);
    }
  };

  request.onsuccess = (event) => {
    db = event.target.result;
    updateAllDocButtons();
  };

  request.onerror = (event) => {
    console.error("IndexedDB error:", event.target.error);
  };

  function savePdfToDB(id, file, callback) {
    if (!db) return;
    const transaction = db.transaction([storeName], "readwrite");
    const store = transaction.objectStore(storeName);
    const putRequest = store.put(file, id);
    putRequest.onsuccess = () => {
      if (callback) callback();
    };
  }

  function getPdfFromDB(id, callback) {
    if (!db) return callback(null);
    const transaction = db.transaction([storeName], "readonly");
    const store = transaction.objectStore(storeName);
    const getRequest = store.get(id);
    getRequest.onsuccess = () => {
      callback(getRequest.result);
    };
  }

  function deletePdfFromDB(id, callback) {
    if (!db) return;
    const transaction = db.transaction([storeName], "readwrite");
    const store = transaction.objectStore(storeName);
    const deleteRequest = store.delete(id);
    deleteRequest.onsuccess = () => {
      if (callback) callback();
    };
  }

  const globalUpload = document.getElementById('global-pdf-upload');
  if (globalUpload) {
    globalUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file || !activeUploadId) return;
      
      savePdfToDB(activeUploadId, file, () => {
        updateAllDocButtons();
        // Reset input so the same file can be uploaded again if deleted
        globalUpload.value = '';
        activeUploadId = null;
      });
    });
  }

  function updateAllDocButtons() {
    const docBtns = document.querySelectorAll('.card-doc-btn');
    docBtns.forEach(btn => {
      const id = btn.id;
      getPdfFromDB(id, (file) => {
        const textSpan = btn.querySelector('.doc-btn-text');
        const deleteBtn = btn.nextElementSibling;
        if (file) {
          btn.classList.add('has-file');
          if (textSpan) textSpan.textContent = 'Mở Tài Liệu';
          if (deleteBtn && deleteBtn.classList.contains('card-doc-delete')) {
            deleteBtn.style.display = 'inline-flex';
          }
        } else {
          btn.classList.remove('has-file');
          if (textSpan) textSpan.textContent = 'Xem Tài Liệu';
          if (deleteBtn && deleteBtn.classList.contains('card-doc-delete')) {
            deleteBtn.style.display = 'none';
          }
        }
      });
    });
  }

  // Handle doc button clicks
  document.querySelectorAll('.card-doc-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.id;
      
      getPdfFromDB(id, (file) => {
        if (file) {
          // File exists, open it
          const fileURL = URL.createObjectURL(file);
          window.open(fileURL, '_blank');
        } else {
          // No file, trigger upload
          activeUploadId = id;
          if (globalUpload) globalUpload.click();
        }
      });
    });
  });

  // Handle delete button clicks
  document.querySelectorAll('.card-doc-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');
      if (targetId) {
        deletePdfFromDB(targetId, () => {
          updateAllDocButtons();
        });
      }
    });
  });
`;

if (!js.includes('INDEXEDDB FOR PDF FILES')) {
  // Append right before the last closing }); of DOMContentLoaded
  const lastIndex = js.lastIndexOf('});');
  if (lastIndex !== -1) {
    const newJs = js.substring(0, lastIndex) + dbCode + '\\n});\\n';
    fs.writeFileSync('index.js', newJs);
    console.log('JS updated successfully.');
  }
}
