const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Add the global hidden input before </body>
if (!html.includes('id="global-pdf-upload"')) {
  html = html.replace('</body>', '  <input type="file" id="global-pdf-upload" accept="application/pdf" style="display: none;">\n</body>');
}

// Replace each card-doc-btn with a wrapped container and delete button
const btnRegex = /<a href="#" class="card-doc-btn" id="(doc-bt\d+-b\d+)">\s*<svg[\s\S]*?<\/svg>\s*<span>(.*?)<\/span>\s*<\/a>/g;

html = html.replace(btnRegex, (match, id, text) => {
  // If it's already wrapped in card-doc-container, don't double wrap. 
  // We can just rely on the regex replacing the <a> tag.
  return `<div class="card-doc-container">
              <a href="#" class="card-doc-btn" id="${id}">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-upload"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon-view" style="display: none;"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                <span class="doc-btn-text">${text}</span>
              </a>
              <button class="card-doc-delete" aria-label="Xóa tài liệu" style="display: none;" title="Xóa tài liệu này" data-target="${id}">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
              </button>
            </div>`;
});

fs.writeFileSync('index.html', html);
console.log('HTML updated successfully.');
