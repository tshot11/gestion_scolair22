import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import {
  Book,
  Download,
  Upload,
  FileText,
  Video,
  ShoppingCart,
  Award,
} from "lucide-react";
import {
  PageHeader,
  Card,
  SearchInput,
  Select,
  Badge,
  Button,
  EmptyState,
} from "../ui";

export function LibraryView() {
  const { showToast, currentUser } = useApp();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");

  const libraryItems = [
    {
      id: 1,
      title: "Mathématiques — 1ère Primaire",
      type: "pdf",
      category: "Sciences & Mathématiques",
      author: "École d'Excellence",
      size: "2.4 MB",
      price: 0,
      required: true,
    },
    {
      id: 2,
      title: "Histoire du Congo (Manuel)",
      type: "book",
      category: "Histoire & Société",
      author: "Isidore Ndaywel",
      price: 15,
      required: false,
    },
    {
      id: 3,
      title: "Expériences de Physique",
      type: "video",
      category: "Sciences & Mathématiques",
      author: "Prof. Kabasele",
      duration: "45 min",
      price: 0,
      required: false,
    },
    {
      id: 4,
      title: "Mémoire : L'impact du numérique",
      type: "memory",
      category: "Mémoires & Recherche",
      author: "Ancien Élève",
      size: "1.8 MB",
      price: 0,
      required: false,
    },
  ];

  const categories = useMemo(
    () => Array.from(new Set(libraryItems.map((item) => item.category))),
    []
  );

  const filteredItems = libraryItems.filter((item) => {
    const matchSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.author.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || item.type === filterType;
    const matchCategory = filterCategory === "all" || item.category === filterCategory;
    return matchSearch && matchType && matchCategory;
  });

  const handleBuy = (item) => {
    if (item.price === 0) {
      showToast(`${item.title} a été ajouté à vos documents hors ligne.`, "success");
    } else {
      showToast(
        `Demande d'achat pour ${item.title} (${item.price} $) envoyée à la comptabilité.`,
        "info"
      );
    }
  };

  const canUpload =
    currentUser?.role_id === "admin" ||
    currentUser?.role === "ADMIN" ||
    currentUser?.role_id === "enseignant" ||
    currentUser?.role === "ENSEIGNANT";

  return (
    <div className="space-y-6 pb-20 sm:pb-8">
      <PageHeader
        title="Bibliothèque et médias"
        subtitle="Documentation, syllabus, mémoires et manuels scolaires classés par catégorie"
        action={
          canUpload ? (
            <Button
              variant="primary"
              size="sm"
              icon={Upload}
              onClick={() => showToast("Fenêtre d'import en cours de préparation.", "info")}
            >
              Ajouter un document
            </Button>
          ) : null
        }
      />

      <Card className="p-3 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <SearchInput
            placeholder="Rechercher un livre, syllabus ou mémoire..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="flex-1"
          />
          <Select
            aria-label="Filtrer par catégorie"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            containerClassName="w-full md:w-56"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filtrer par format"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            containerClassName="w-full md:w-48"
          >
            <option value="all">Tous les formats</option>
            <option value="pdf">Syllabus (PDF)</option>
            <option value="book">Manuels</option>
            <option value="video">Cours vidéo</option>
            <option value="memory">Mémoires</option>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => setFilterCategory("all")}
            className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors cursor-pointer ${
              filterCategory === "all"
                ? "bg-[#1D4ED8] text-white"
                : "bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB]"
            }`}
          >
            Toutes ({libraryItems.length})
          </button>
          {categories.map((cat) => {
            const count = libraryItems.filter((i) => i.category === cat).length;
            const active = filterCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors cursor-pointer tabular-nums ${
                  active
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB]"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </Card>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Book}
          title="Aucun document trouvé"
          description="Aucun ouvrage ne correspond à votre recherche ou à la catégorie sélectionnée."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between space-y-4">
              <div>
                <div className="h-28 bg-[#F9FAFB] border border-[#E5E7EB] rounded-[6px] flex items-center justify-center mb-3 relative">
                  {item.type === "video" && <Video className="w-8 h-8 text-[#6B7280]" aria-hidden="true" />}
                  {item.type === "pdf" && <FileText className="w-8 h-8 text-[#6B7280]" aria-hidden="true" />}
                  {item.type === "book" && <Book className="w-8 h-8 text-[#6B7280]" aria-hidden="true" />}
                  {item.type === "memory" && <Award className="w-8 h-8 text-[#6B7280]" aria-hidden="true" />}

                  <div className="absolute top-2 right-2 flex gap-1">
                    {item.required && <Badge variant="info">Requis</Badge>}
                    {item.price > 0 && <Badge variant="warning">Payant</Badge>}
                  </div>
                </div>

                <span className="text-[11px] font-medium text-[#1D4ED8] block mb-1">
                  {item.category}
                </span>
                <h3 className="text-[14px] font-semibold text-[#111827] line-clamp-2 leading-snug">
                  {item.title}
                </h3>
                <p className="text-[12px] text-[#6B7280] mt-1">{item.author}</p>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#111827] tabular-nums">
                  {item.price === 0 ? "Gratuit" : `${item.price} $`}
                </span>
                <Button
                  variant={item.price === 0 ? "secondary" : "primary"}
                  size="sm"
                  icon={item.price === 0 ? Download : ShoppingCart}
                  onClick={() => handleBuy(item)}
                >
                  {item.price === 0 ? "Ouvrir" : "Acheter"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
