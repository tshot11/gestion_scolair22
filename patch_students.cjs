const fs = require('fs');
let content = fs.readFileSync('src/components/views/StudentsView.jsx', 'utf8');

// Remove 'required' from all inputs in the modal so browser validation doesn't silently block submission
content = content.replace(/required/g, '');

fs.writeFileSync('src/components/views/StudentsView.jsx', content);
