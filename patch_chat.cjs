const fs = require('fs');

// 1. Fix server/routes.js
let routesContent = fs.readFileSync('server/routes.js', 'utf8');
routesContent = routesContent.replace(
  `const { message, contextData } = req.body;`,
  `const { message, contextData, prompt: reqPrompt, context: reqContext } = req.body;\n    const userMsg = message || reqPrompt;\n    const ctxData = contextData || reqContext;`
);
routesContent = routesContent.replace(
  `\${contextData || 'Aucune donnée spécifique fournie.'}`,
  `\${ctxData || 'Aucune donnée spécifique fournie.'}`
);
routesContent = routesContent.replace(
  `Question de l'utilisateur : \${message}`,
  `Question de l'utilisateur : \${userMsg}`
);
routesContent = routesContent.replace(
  `model: "gemini-3.6-flash"`,
  `model: "gemini-2.5-flash"`
);
fs.writeFileSync('server/routes.js', routesContent);

// 2. Fix Chatbot.jsx button position
let chatbotContent = fs.readFileSync('src/components/Chatbot.jsx', 'utf8');
// Original position: "fixed bottom-6 right-6" and for expanded: "bottom-6 right-6"
// Let's move it to bottom-6 left-6 to not conflict with the menu button on the right
chatbotContent = chatbotContent.replace(/bottom-6 right-6/g, "bottom-24 sm:bottom-6 right-6");
fs.writeFileSync('src/components/Chatbot.jsx', chatbotContent);

console.log("Chat components patched.");
