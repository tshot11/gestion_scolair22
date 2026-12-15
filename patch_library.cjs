const fs = require('fs');
let content = fs.readFileSync('src/components/views/LibraryView.jsx', 'utf8');

// Replace libraryItems definition
const libraryOld = `const libraryItems = [
    {
      id: 1,
      title: "Mathématiques - 1ère Primaire",
      type: "pdf",
      author: "École d'Excellence",
      size: "2.4 MB",
      price: 0,
      required: true,
    },
    {
      id: 2,
      title: "Histoire du Congo (Manuel)",
      type: "book",
      author: "Isidore Ndaywel",
      price: 15,
      required: false,
    },
    {
      id: 3,
      title: "Expériences de Physique",
      type: "video",
      author: "Prof. Kabasele",
      duration: "45 min",
      price: 0,
      required: false,
    },
    {
      id: 4,
      title: "Mémoire: L'impact du numérique",
      type: "memory",
      author: "Ancien Élève",
      size: "5.1 MB",
      price: 0,
      required: false,
    },
  ];`;

const libraryNew = `const libraryItems = [
    {
      id: 1,
      title: "Mathématiques - 1ère Primaire",
      category: "Mathématiques",
      type: "pdf",
      author: "École d'Excellence",
      size: "2.4 MB",
      price: 0,
      required: true,
    },
    {
      id: 2,
      title: "Algèbre et Géométrie",
      category: "Mathématiques",
      type: "pdf",
      author: "Prof. Kabasele",
      size: "3.1 MB",
      price: 0,
      required: false,
    },
    {
      id: 3,
      title: "Histoire du Congo (Manuel)",
      category: "Sciences Humaines",
      type: "book",
      author: "Isidore Ndaywel",
      price: 15,
      required: false,
    },
    {
      id: 4,
      title: "Expériences de Physique",
      category: "Sciences",
      type: "video",
      author: "Prof. Mbuyi",
      duration: "45 min",
      price: 0,
      required: false,
    },
    {
      id: 5,
      title: "Chimie Organique",
      category: "Sciences",
      type: "pdf",
      author: "Prof. Ilunga",
      size: "2.1 MB",
      price: 0,
      required: false,
    },
    {
      id: 6,
      title: "Introduction à l'Informatique",
      category: "Informatique",
      type: "pdf",
      author: "Département IT",
      size: "4.5 MB",
      price: 0,
      required: true,
    },
    {
      id: 7,
      title: "Algorithmique et Programmation",
      category: "Informatique",
      type: "video",
      author: "Prof. Kasongo",
      duration: "1h 20m",
      price: 0,
      required: false,
    }
  ];
  
  // Also track active category
  const [activeCategory, setActiveCategory] = useState("Tous");
  
  const categories = ["Tous", "Sciences", "Informatique", "Mathématiques", "Sciences Humaines"];
  `;

content = content.replace(libraryOld, libraryNew);

// Add the category tabs below the search bar
const filterOld = `<div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">`;
const filterNew = `<div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide mb-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={\`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all \${
              activeCategory === cat
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                : "bg-[#12305A]/45 text-blue-300 hover:bg-[#12305A]/70"
            }\`}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">`;

content = content.replace(filterOld, filterNew);

// Update filter logic
const filterLogicOld = `const filteredItems = libraryItems.filter((item) => {
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || item.type === filterType;
    return matchSearch && matchType;
  });`;

const filterLogicNew = `const filteredItems = libraryItems.filter((item) => {
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || item.type === filterType;
    const matchCat = activeCategory === "Tous" || item.category === activeCategory;
    return matchSearch && matchType && matchCat;
  });`;

content = content.replace(filterLogicOld, filterLogicNew);

fs.writeFileSync('src/components/views/LibraryView.jsx', content);
console.log("Patched Library");
