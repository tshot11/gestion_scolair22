import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  X,
} from "lucide-react";
import { SearchInput, Select } from "./Input";
import { Button } from "./Button";

export function RowActionMenu({ actions = [], row }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const visibleActions = actions.filter((a) => !a.hidden);
  if (visibleActions.length === 0) return null;

  // Render discrete inline icon buttons with tooltips for standard action sets (Edit / Delete / View)
  if (visibleActions.length <= 4) {
    return (
      <div
        className="inline-flex items-center justify-end gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        {visibleActions.map((action, idx) => {
          const Icon = action.icon || MoreHorizontal;
          return (
            <button
              key={action.key || idx}
              type="button"
              title={action.title || action.label}
              aria-label={action.label}
              disabled={action.disabled}
              onClick={() => action.onClick?.(row)}
              className={`w-8 h-8 rounded-[6px] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                action.destructive
                  ? "text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                  : "text-[#6B7280] hover:text-[#1D4ED8] hover:bg-[#EFF6FF]"
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={menuRef}
      className="relative inline-flex justify-end"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="Plus d'actions"
        aria-label="Actions"
        aria-expanded={open}
        aria-haspopup="menu"
        className="w-8 h-8 rounded-[6px] inline-flex items-center justify-center text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
      >
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-40 min-w-[180px] bg-white border border-[#E5E7EB] rounded-[6px] shadow-lg py-1"
        >
          {visibleActions.map((action, idx) => {
            const Icon = action.icon;
            return (
              <button
                key={action.key || idx}
                type="button"
                role="menuitem"
                disabled={action.disabled}
                onClick={() => {
                  setOpen(false);
                  action.onClick?.(row);
                }}
                className={`w-full px-3 py-2 text-left text-[13px] flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  action.destructive
                    ? "text-[#DC2626] hover:bg-[#FEF2F2]"
                    : "text-[#111827] hover:bg-[#F9FAFB]"
                }`}
              >
                {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Table({
  data = [],
  columns = [],
  keyField = "id",
  onRowClick,
  rowActions,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Rechercher...",
  filters = [],
  activeFilterChips = [],
  onResetFilters,
  toolbarRight,
  loading = false,
  emptyTitle = "Aucune donnée",
  emptyDescription = "Aucun enregistrement ne correspond à vos critères.",
  emptyAction,
  pageSizeOptions = [10, 25, 50],
  defaultPageSize = 10,
  initialSort,
  mobileCardRender,
  className = "",
}) {
  const [sortConfig, setSortConfig] = useState(initialSort || { key: null, direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  // Reset to page 1 when data length or search/filters change
  useEffect(() => {
    setPage(1);
  }, [data.length, searchValue, activeFilterChips.length]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    const col = columns.find((c) => c.key === sortConfig.key);
    if (!col) return data;
    const copy = [...data];
    copy.sort((a, b) => {
      const rawA = col.sortValue ? col.sortValue(a) : a[col.key];
      const rawB = col.sortValue ? col.sortValue(b) : b[col.key];
      if (rawA == null && rawB == null) return 0;
      if (rawA == null) return 1;
      if (rawB == null) return -1;
      let cmp = 0;
      if (typeof rawA === "number" && typeof rawB === "number") {
        cmp = rawA - rawB;
      } else {
        cmp = String(rawA).localeCompare(String(rawB), "fr", { numeric: true });
      }
      return sortConfig.direction === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [data, columns, sortConfig]);

  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize;
  const endIndex = Math.min(totalItems, startIndex + pageSize);
  const paginatedData = sortedData.slice(startIndex, endIndex);

  const handleSort = (col) => {
    if (!col.sortable) return;
    setSortConfig((prev) => {
      if (prev.key === col.key) {
        if (prev.direction === "asc") return { key: col.key, direction: "desc" };
        return { key: null, direction: "asc" };
      }
      return { key: col.key, direction: "asc" };
    });
  };

  const hasToolbar =
    onSearchChange || filters.length > 0 || activeFilterChips.length > 0 || toolbarRight;

  return (
    <div className={`space-y-3 ${className}`}>
      {hasToolbar && (
        <div className="bg-white border border-[#E5E7EB] rounded-[8px] p-3 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 flex-wrap">
              {onSearchChange && (
                <SearchInput
                  value={searchValue}
                  onChange={onSearchChange}
                  placeholder={searchPlaceholder}
                  containerClassName="w-full sm:w-72"
                />
              )}
              {filters.map((filter) => (
                <Select
                  key={filter.key}
                  aria-label={filter.label}
                  value={filter.value}
                  onChange={(e) => filter.onChange(e.target.value)}
                  options={filter.options}
                  containerClassName="w-full sm:w-48"
                />
              ))}
            </div>
            {toolbarRight && (
              <div className="flex items-center gap-2 shrink-0">{toolbarRight}</div>
            )}
          </div>

          {activeFilterChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E5E7EB]">
              <span className="text-[12px] text-[#6B7280]">Filtres actifs :</span>
              {activeFilterChips.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] text-[12px] font-medium"
                >
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Retirer le filtre ${chip.label}`}
                    className="hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
              {onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-[12px] font-medium text-[#1D4ED8] hover:text-[#1E40AF] hover:underline ml-1 cursor-pointer"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Desktop Table Container (0px border radius per spec) */}
      <div className="hidden md:block bg-white border border-[#E5E7EB] rounded-none overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] sticky top-0 z-10">
            <tr>
              {columns.map((col) => {
                const isNumeric = col.align === "right";
                const isSorted = sortConfig.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`h-10 px-4 text-[12px] font-medium text-[#6B7280] select-none whitespace-nowrap ${
                      isNumeric ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                    } ${col.headerClassName || ""}`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className={`inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer focus-visible:outline-none focus-visible:underline ${
                          isNumeric ? "flex-row-reverse" : ""
                        }`}
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sortConfig.direction === "asc" ? (
                            <ArrowUp className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
              {rowActions && (
                <th scope="col" className="h-10 px-4 text-right text-[12px] font-medium text-[#6B7280] w-14">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E5E7EB]">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="h-11">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-2">
                      <div className="h-3.5 bg-[#F3F4F6] rounded animate-pulse w-3/4" />
                    </td>
                  ))}
                  {rowActions && (
                    <td className="px-4 py-2 text-right">
                      <div className="h-4 w-4 bg-[#F3F4F6] rounded animate-pulse ml-auto" />
                    </td>
                  )}
                </tr>
              ))
            ) : paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (rowActions ? 1 : 0)}
                  className="px-6 py-12 text-center"
                >
                  <p className="text-[14px] font-semibold text-[#111827]">{emptyTitle}</p>
                  <p className="text-[13px] text-[#6B7280] mt-1">{emptyDescription}</p>
                  {emptyAction && <div className="mt-4">{emptyAction}</div>}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => {
                const rowKey = row[keyField] ?? idx;
                const actions = typeof rowActions === "function" ? rowActions(row) : rowActions;
                return (
                  <tr
                    key={rowKey}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`h-11 transition-colors ${
                      onRowClick
                        ? "hover:bg-[#F9FAFB] cursor-pointer"
                        : "hover:bg-[#F9FAFB]/60"
                    }`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-2.5 text-[14px] text-[#111827] ${
                          col.align === "right"
                            ? "text-right tabular-nums"
                            : col.align === "center"
                            ? "text-center"
                            : "text-left"
                        } ${col.numeric ? "tabular-nums" : ""} ${col.cellClassName || ""}`}
                      >
                        {col.render ? col.render(row) : row[col.key] ?? "—"}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="px-4 py-2 text-right w-14">
                        <RowActionMenu actions={actions || []} row={row} />
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards (< 768px) */}
      <div className="md:hidden space-y-2.5">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bg-white border border-[#E5E7EB] rounded-[8px] p-4 space-y-2">
              <div className="h-4 w-40 bg-[#F3F4F6] rounded animate-pulse" />
              <div className="h-3.5 w-28 bg-[#F3F4F6] rounded animate-pulse" />
            </div>
          ))
        ) : paginatedData.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-[8px] p-6 text-center">
            <p className="text-[14px] font-semibold text-[#111827]">{emptyTitle}</p>
            <p className="text-[13px] text-[#6B7280] mt-1">{emptyDescription}</p>
            {emptyAction && <div className="mt-4">{emptyAction}</div>}
          </div>
        ) : (
          paginatedData.map((row, idx) => {
            const rowKey = row[keyField] ?? idx;
            const actions = typeof rowActions === "function" ? rowActions(row) : rowActions;
            if (mobileCardRender) {
              return <React.Fragment key={rowKey}>{mobileCardRender(row, actions)}</React.Fragment>;
            }
            const primaryCol = columns[0];
            const otherCols = columns.slice(1, 5);
            return (
              <div
                key={rowKey}
                className="bg-white border border-[#E5E7EB] rounded-[8px] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {primaryCol && (
                      <div className="text-[14px] font-medium text-[#111827]">
                        {primaryCol.render ? primaryCol.render(row) : row[primaryCol.key]}
                      </div>
                    )}
                  </div>
                  {actions && actions.length > 0 && <RowActionMenu actions={actions} row={row} />}
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-[#E5E7EB]">
                  {otherCols.map((col) => (
                    <div key={col.key} className="min-w-0">
                      <span className="block text-[12px] text-[#6B7280]">{col.label}</span>
                      <div className="text-[13px] text-[#111827] tabular-nums truncate mt-0.5">
                        {col.render ? col.render(row) : row[col.key] ?? "—"}
                      </div>
                    </div>
                  ))}
                </div>

                {onRowClick && (
                  <div className="pt-2 border-t border-[#E5E7EB] flex justify-end">
                    <Button variant="secondary" size="sm" onClick={() => onRowClick(row)}>
                      Voir plus
                    </Button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 pt-1 text-[12px] text-[#6B7280]">
          <div className="flex items-center gap-2">
            <span>Lignes par page</span>
            <select
              aria-label="Lignes par page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 bg-white border border-[#E5E7EB] rounded-[6px] px-2 text-[12px] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 tabular-nums">
            <span>
              {startIndex + 1} à {endIndex} sur {totalItems}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="sm"
                icon={ChevronLeft}
                iconOnly
                aria-label="Page précédente"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              />
              <Button
                variant="secondary"
                size="sm"
                icon={ChevronRight}
                iconOnly
                aria-label="Page suivante"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
