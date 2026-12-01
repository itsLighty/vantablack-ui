'use client';

import React, { useState, useEffect, useMemo, useId, useRef, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Search,
  X,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Trash2,
  Download,
  AlertCircle,
  LayoutGrid,
  List,
} from 'lucide-react';
import { cn } from '../../lib/utils';

// =============================================================================
// DESIGN SYSTEM CONSTANTS & SPRING TOKENS
// =============================================================================

const SPRING_PHYSICS = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 32,
  mass: 0.6,
};

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

export type SortDirection = 'asc' | 'desc' | null;
export type DataTableViewMode = 'auto' | 'table' | 'cards';

export interface ColumnDef<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  accessorFn?: (row: T) => any;
  cell?: (info: { row: T; value: any }) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterOptions?: Array<{ label: string; value: string }>;
  width?: string;
  align?: 'left' | 'center' | 'right';
  priority?: 'high' | 'medium' | 'low';
}

export interface DataTableContextValue<T = any> {
  data: T[];
  columns: ColumnDef<T>[];
  getRowId: (row: T, index: number) => string;
  // View Mode
  viewMode: DataTableViewMode;
  setViewMode: (mode: DataTableViewMode) => void;
  // Sorting
  sortColumn: string | null;
  sortDirection: SortDirection;
  handleSort: (columnId: string) => void;
  // Searching & Filtering
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  activeFilters: Record<string, string[]>;
  toggleFilter: (columnId: string, value: string) => void;
  clearFilters: () => void;
  // Selection
  selectedRowIds: Set<string>;
  toggleRowSelection: (id: string) => void;
  toggleSelectAll: () => void;
  isAllSelected: boolean;
  isIndeterminate: boolean;
  // Expandable Rows
  expandedRowIds: Set<string>;
  toggleRowExpansion: (id: string) => void;
  renderSubComponent?: (row: T) => React.ReactNode;
  // Column Visibility
  hiddenColumnIds: Set<string>;
  toggleColumnVisibility: (columnId: string) => void;
  // Pagination
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  totalPages: number;
  totalFilteredCount: number;
  paginatedData: T[];
  // Loading & State
  isLoading?: boolean;
  error?: string | null;
  accentColor?: string;
}

const DataTableContext = createContext<DataTableContextValue | null>(null);

export function useDataTable<T = any>() {
  const ctx = useContext(DataTableContext);
  if (!ctx) {
    throw new Error('useDataTable must be used within <DataTable>');
  }
  return ctx as DataTableContextValue<T>;
}

// =============================================================================
// SUB-COMPONENTS (MINIMAL, SPATIOUS, GEIST FONT ONLY)
// =============================================================================

export interface DataTableToolbarProps {
  title?: string;
  searchPlaceholder?: string;
  onBulkDelete?: (selectedIds: string[]) => void;
  onBulkExport?: (selectedIds: string[]) => void;
  className?: string;
}

export const DataTableToolbar: React.FC<DataTableToolbarProps> = ({
  title,
  searchPlaceholder = 'Search...',
  onBulkDelete,
  onBulkExport,
  className,
}) => {
  const {
    searchTerm,
    setSearchTerm,
    selectedRowIds,
    columns,
    hiddenColumnIds,
    toggleColumnVisibility,
    viewMode,
    setViewMode,
  } = useDataTable();

  const [isColumnPickerOpen, setIsColumnPickerOpen] = useState(false);
  const selectedCount = selectedRowIds.size;

  return (
    <div className={cn('px-5 pt-5 pb-4 space-y-4 select-none', className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        {/* Title or Selection Counter */}
        <div className="flex items-center gap-2 min-w-0 min-h-[18px]">
          {title && (
            <h3 className="text-base font-normal text-mc-50 truncate">
              {title}
            </h3>
          )}
          {selectedCount > 0 && (
            <span className="inline-flex items-center gap-2 text-base text-mc-yellow whitespace-nowrap">
              <span className="size-2 bg-mc-yellow" aria-hidden="true" />
              {selectedCount} selected
            </span>
          )}
        </div>

        {/* Global Search + Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Search Input */}
          <div className="mc-field relative flex-1 sm:w-64 min-w-0 h-[46px] flex items-center">
            <Search className="size-6 absolute left-3 top-1/2 -translate-y-1/2 text-mc-300" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-full pl-11 pr-11 bg-transparent text-base leading-5 text-mc-50 placeholder:text-mc-300 outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 size-10 inline-flex items-center justify-center text-mc-300 hover:bg-white/10 hover:text-mc-50 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
              >
                <X className="size-6" />
              </button>
            )}
          </div>

          {/* View Mode Switcher */}
          <motion.button
            type="button"
            onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
            className="mc-button size-[46px] inline-flex items-center justify-center shrink-0"
            title={viewMode === 'cards' ? 'Switch to Table view' : 'Switch to Cards view'}
            aria-label="Toggle view mode"
          >
            {viewMode === 'cards' ? <List className="size-6" /> : <LayoutGrid className="size-6" />}
          </motion.button>

          {/* Column Visibility Menu */}
          <div className="relative shrink-0">
            <motion.button
              type="button"
                onClick={() => setIsColumnPickerOpen(!isColumnPickerOpen)}
              className={cn('mc-button size-[46px] inline-flex items-center justify-center', isColumnPickerOpen && 'mc-button-highlighted')}
              title="Toggle columns"
              aria-label="Toggle visible columns"
              aria-expanded={isColumnPickerOpen}
            >
              <SlidersHorizontal className="size-6" />
            </motion.button>

            {isColumnPickerOpen && (
              <div className="mc-popup-frame absolute right-0 top-full mt-2 w-64 max-h-96 overflow-y-auto z-30 shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]">
                <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base text-mc-50">
                  Columns
                </div>
                {/* OreMenuButton rows, joined (1-unit overlap, no gap) */}
                <div className="flex flex-col">
                  {columns.map((col) => {
                    const isVisible = !hiddenColumnIds.has(col.id);
                    return (
                      <label
                        key={col.id}
                        className="mc-menu-row flex min-h-[52px] items-center gap-[12px] px-[14px] py-[12px] text-base cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={isVisible}
                          onChange={() => toggleColumnVisibility(col.id)}
                          className="appearance-none mc-checkbox checked:mc-checkbox-checked shrink-0 cursor-pointer"
                        />
                        <span className="truncate">{col.header}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      <AnimatePresence>
        {selectedCount > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={SPRING_PHYSICS}
            className="overflow-hidden"
          >
            <div className="mc-slot flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-base">
              <span className="text-base text-mc-50">
                {selectedCount} item{selectedCount === 1 ? '' : 's'} selected:
              </span>
              <div className="flex items-center gap-2">
                {onBulkExport && (
                  <motion.button
                    type="button"
                            onClick={() => onBulkExport(Array.from(selectedRowIds))}
                    className="mc-button h-[44px] px-3 inline-flex items-center gap-2 text-base whitespace-nowrap"
                  >
                    <Download className="size-6" />
                    <span>Export</span>
                  </motion.button>
                )}
                {onBulkDelete && (
                  <motion.button
                    type="button"
                            onClick={() => onBulkDelete(Array.from(selectedRowIds))}
                    className="mc-button mc-button-destructive h-[44px] px-3 inline-flex items-center gap-2 text-base whitespace-nowrap"
                  >
                    <Trash2 className="size-6" />
                    <span>Delete</span>
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export interface DataTableFiltersProps {
  className?: string;
}

export const DataTableFilters: React.FC<DataTableFiltersProps> = ({ className }) => {
  const { columns, activeFilters, toggleFilter, clearFilters } = useDataTable();

  const filterableColumns = columns.filter((c) => c.filterable && c.filterOptions && c.filterOptions.length > 0);
  const activeCount = Object.values(activeFilters).reduce((sum, vals) => sum + vals.length, 0);

  if (filterableColumns.length === 0) return null;

  return (
    <div className={cn('px-5 pb-5 flex items-center gap-x-5 gap-y-3 text-base overflow-x-auto scrollbar-none sm:flex-wrap select-none', className)}>
      <span className="text-base text-mc-300 shrink-0">Filters:</span>

      {filterableColumns.map((col) => {
        const selectedValues = activeFilters[col.id] || [];
        return (
          <div key={col.id} role="group" aria-label={col.header} className="flex items-center shrink-0 p-[2px]">
            <span className="text-base text-mc-300 pr-3">{col.header}</span>
            {col.filterOptions?.map((opt, optIndex) => {
              const isSelected = selectedValues.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleFilter(col.id, opt.value)}
                  aria-pressed={isSelected}
                  className={cn(
                    'mc-button mc-selectable px-3 text-base whitespace-nowrap',
                    optIndex > 0 && '-ml-[2px]',
                    isSelected ? 'mc-button-current' : 'mc-button-general'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        );
      })}

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="h-[44px] px-3 text-base text-mc-50 hover:bg-white/10 ml-auto shrink-0 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
        >
          Reset ({activeCount})
        </button>
      )}
    </div>
  );
};

export interface DataTableContentProps {
  className?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export const DataTableContent: React.FC<DataTableContentProps> = ({
  className,
  emptyTitle = 'No matching records found',
  emptyDescription = 'Try adjusting your search criteria or filters to locate what you are looking for.',
}) => {
  const {
    columns,
    paginatedData,
    hiddenColumnIds,
    getRowId,
    sortColumn,
    sortDirection,
    handleSort,
    selectedRowIds,
    toggleRowSelection,
    toggleSelectAll,
    isAllSelected,
    isIndeterminate,
    expandedRowIds,
    toggleRowExpansion,
    renderSubComponent,
    viewMode,
    isLoading,
    error,
    clearFilters,
  } = useDataTable();

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenColumnIds.has(col.id)),
    [columns, hiddenColumnIds]
  );

  if (error) {
    return (
      <div className="py-12 px-6 text-center flex flex-col items-center justify-center gap-2">
        <AlertCircle className="size-6 text-mc-red" />
        <p className="text-base text-mc-red">Failed to load data</p>
        <p className="text-base text-mc-300 max-w-sm">{error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-3 space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-11 bg-mc-800 animate-pulse" />
        ))}
      </div>
    );
  }

  if (paginatedData.length === 0) {
    return (
      <div className="py-12 px-6 text-center flex flex-col items-center justify-center gap-2">
        <div className="mc-slot size-10 flex items-center justify-center text-mc-50 mb-1">
          <Search className="size-6" />
        </div>
        <h4 className="text-base font-normal text-mc-50">{emptyTitle}</h4>
        <p className="text-base text-mc-300 max-w-md">{emptyDescription}</p>
        <button
          type="button"
          onClick={clearFilters}
          className="mc-button mt-2 h-[52px] px-4 text-base"
        >
          Clear filters
        </button>
      </div>
    );
  }

  // CARDS VIEW
  if (viewMode === 'cards') {
    return (
      <>
      <div className="mc-separator-top" aria-hidden="true" />
      <div className={cn('mc-list p-3 sm:p-5 space-y-2', className)}>
        {paginatedData.map((row, index) => {
          const rowId = getRowId(row, index);
          const isSelected = selectedRowIds.has(rowId);
          const isExpanded = expandedRowIds.has(rowId);
          const primaryCol = visibleColumns[0];
          const primaryVal = primaryCol?.accessorKey
            ? row[primaryCol.accessorKey]
            : primaryCol?.accessorFn
            ? primaryCol.accessorFn(row)
            : null;
          const remainingCols = visibleColumns.slice(1);

          return (
            <div
              key={rowId}
              className={cn(
                'p-3 space-y-2',
                isSelected ? 'mc-selected' : 'bg-[#1a1216] shadow-[0_0_0_2px_#120c10]'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleRowSelection(rowId)}
                    aria-label={`Select row ${rowId}`}
                    className="appearance-none mc-checkbox checked:mc-checkbox-checked shrink-0 cursor-pointer"
                  />
                  <span className="text-base text-mc-50 truncate">
                    {primaryCol?.cell
                      ? primaryCol.cell({ row, value: primaryVal })
                      : String(primaryVal ?? '')}
                  </span>
                </div>

                {renderSubComponent && (
                  <button
                    type="button"
                    onClick={() => toggleRowExpansion(rowId)}
                    className="mc-button size-11 inline-flex items-center justify-center shrink-0"
                    aria-expanded={isExpanded}
                    aria-label={isExpanded ? 'Collapse row details' : 'Expand row details'}
                  >
                    <span className="size-6 flex items-center justify-center">
                      {isExpanded ? <ChevronDown className="size-6" /> : <ChevronRight className="size-6" />}
                    </span>
                  </button>
                )}
              </div>

              {remainingCols.length > 0 && (
                <div className="grid grid-cols-2 gap-3 pt-3 border-t-2 border-[#120c10] text-base">
                  {remainingCols.map((col) => {
                    const value = col.accessorKey
                      ? row[col.accessorKey]
                      : col.accessorFn
                      ? col.accessorFn(row)
                      : null;
                    return (
                      <div key={col.id} className="min-w-0">
                        <span className="text-base text-mc-300 block truncate">
                          {col.header}
                        </span>
                        <div className="text-mc-50 truncate">
                          {col.cell ? col.cell({ row, value }) : String(value ?? '—')}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {renderSubComponent && isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={SPRING_PHYSICS}
                  className="pt-2 border-t-2 border-[#120c10] overflow-hidden"
                >
                  {renderSubComponent(row)}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
      </>
    );
  }

  // DESKTOP TABLE VIEW
  return (
    <>
    <div className="mc-separator-top" aria-hidden="true" />
    <div className={cn('mc-list overflow-x-auto', className)}>
      <table className="w-full border-separate border-spacing-0 text-left text-base min-w-[640px] sm:min-w-full">
        <thead>
          <tr className="text-base text-mc-300 select-none">
            {/* Checkbox Column */}
            <th className="w-12 pl-4 pr-1 py-2 border-b-2 border-mc-950">
              <input
                type="checkbox"
                checked={isAllSelected}
                ref={(el) => {
                  if (el) el.indeterminate = isIndeterminate;
                }}
                onChange={toggleSelectAll}
                aria-label="Select all rows"
                aria-checked={isIndeterminate ? 'mixed' : isAllSelected}
                className={cn(
                  'appearance-none mc-checkbox block cursor-pointer',
                  // Ore indeterminate: gold face + centred 7×1-unit white bar
                  isIndeterminate ? 'mc-checkbox-indeterminate' : 'checked:mc-checkbox-checked'
                )}
              />
            </th>

            {/* Expand Column */}
            {renderSubComponent && <th className="w-12 px-1 py-2 border-b-2 border-mc-950" />}

            {/* Data Columns */}
            {visibleColumns.map((col) => {
              const isSorted = sortColumn === col.id;
              return (
                <th
                  key={col.id}
                  style={{ width: col.width }}
                  aria-sort={isSorted ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn(
                    'px-2 py-2 font-normal whitespace-nowrap border-b-2 border-mc-950',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center'
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.id)}
                      className={cn(
                        'inline-flex items-center gap-2 h-10 hover:text-mc-50 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50',
                        isSorted ? 'text-mc-50' : 'text-mc-300'
                      )}
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortDirection === 'asc' ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )
                      ) : (
                        <ChevronsUpDown className="size-4 text-mc-400" />
                      )}
                    </button>
                  ) : (
                    <span>{col.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {paginatedData.map((row, index) => {
            const rowId = getRowId(row, index);
            const isSelected = selectedRowIds.has(rowId);
            const isExpanded = expandedRowIds.has(rowId);

            return (
              <React.Fragment key={rowId}>
                <tr
                  aria-selected={isSelected}
                  className={cn(
                    'group',
                    // Ore navbar selected (mc-selected): #392a32 face, 1-unit
                    // #1d1419 top and #4d3b45 bottom rules (drawn on the cells,
                    // since rows can't paint inset shadows). White = focus only.
                    isSelected
                      ? 'bg-[#392a32] [&>td]:shadow-[inset_0_2px_0_#1d1419,inset_0_-2px_0_#4d3b45]'
                      : 'hover:bg-white/5'
                  )}
                >
                  {/* Checkbox Cell */}
                  <td className="w-12 pl-4 pr-1 py-[6px] border-b-2 border-mc-950/20">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRowSelection(rowId)}
                      aria-label={`Select row ${rowId}`}
                      className="appearance-none mc-checkbox checked:mc-checkbox-checked block cursor-pointer"
                    />
                  </td>

                  {/* Expand Toggle Cell */}
                  {renderSubComponent && (
                    <td className="w-12 px-1 py-[2px] border-b-2 border-mc-950/20">
                      <button
                        type="button"
                        onClick={() => toggleRowExpansion(rowId)}
                        className="size-10 inline-flex items-center justify-center text-mc-300 hover:bg-white/10 hover:text-mc-50 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? 'Collapse row details' : 'Expand row details'}
                      >
                        {/* pixel art never rotates: swap the arrow instead */}
                        <span className="size-6 flex items-center justify-center">
                          {isExpanded ? <ChevronDown className="size-6" /> : <ChevronRight className="size-6" />}
                        </span>
                      </button>
                    </td>
                  )}

                  {/* Data Cells */}
                  {visibleColumns.map((col) => {
                    const value = col.accessorKey
                      ? row[col.accessorKey]
                      : col.accessorFn
                      ? col.accessorFn(row)
                      : null;

                    return (
                      <td
                        key={col.id}
                        className={cn(
                          'h-11 px-2 py-[6px] text-mc-50 whitespace-nowrap border-b-2 border-mc-950/20',
                          col.align === 'right' && 'text-right tabular-nums',
                          col.align === 'center' && 'text-center'
                        )}
                      >
                        {col.cell ? col.cell({ row, value }) : String(value ?? '')}
                      </td>
                    );
                  })}
                </tr>

                {/* Sub-component Expansion Drawer */}
                {renderSubComponent && isExpanded && (
                  <tr className="bg-[#1a1216]">
                    <td colSpan={visibleColumns.length + 2} className="p-0 border-y-2 border-mc-950">
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={SPRING_PHYSICS}
                        className="p-3 overflow-hidden"
                      >
                        {renderSubComponent(row)}
                      </motion.div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
    </>
  );
};

export interface DataTablePaginationProps {
  pageSizeOptions?: number[];
  className?: string;
}

/* Ore 7×7-unit check (white pixel art, drawn in currentColor). */
const CHECK7 = 'M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z';

/* "Rows per page" picker: Ore dropdown trigger (General stone button + pixel
   chevron) opening a titled Ore menu popup of joined OreMenuButton rows.
   Keyboard: ArrowUp/Down open the menu and move, Enter/Space pick, Esc closes
   and returns focus to the trigger, Tab closes. */
const PageSizeSelect: React.FC<{ value: number; options: number[]; onChange: (value: number) => void }> = ({
  value,
  options,
  onChange,
}) => {
  const listId = `${useId()}-rows`;
  const title = 'Rows per page';
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    listRef.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus({ preventScroll: true });
  };
  const openMenu = () => {
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (n: number) => {
    if (n !== value) onChange(n);
    close();
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') setActive((i) => (i + 1) % options.length);
    else if (e.key === 'ArrowUp') setActive((i) => (i - 1 + options.length) % options.length);
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(options.length - 1);
    else if (e.key === 'Enter' || e.key === ' ') {
      if (options[active] !== undefined) pick(options[active]);
    } else if (e.key === 'Escape') close();
    else if (e.key === 'Tab') return close(false);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={title}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            openMenu();
          }
        }}
        className={cn(
          'mc-button mc-button-general flex h-[44px] w-[88px] items-center justify-between gap-2 px-3 text-left text-base leading-5 tabular-nums',
          open && 'mc-button-highlighted'
        )}
      >
        <span className="truncate">{value}</span>
        {/* pixel art never rotates: the chevron swaps direction */}
        {open ? <ChevronUp className="size-4 shrink-0" aria-hidden /> : <ChevronDown className="size-4 shrink-0" aria-hidden />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={SPRING_PHYSICS}
            // Ore titled menu popup: frame, centred title strip, joined rows.
            // Opens upward: the pager sits at the bottom of the table.
            className="mc-popup-frame absolute bottom-full left-0 z-40 mb-2 flex w-[264px] flex-col shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]"
          >
            <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px] text-base leading-5">
              <span className="min-w-0 flex-[1_0_0] truncate text-center">{title}</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <button type="button" aria-label="Close" className="mc-cross-button" onClick={() => close()} />
              </span>
            </div>
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              aria-label={title}
              aria-activedescendant={`${listId}-${active}`}
              onKeyDown={onListKey}
              className="flex flex-col outline-none"
            >
              {options.map((opt, i) => (
                <li
                  key={opt}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={opt === value}
                  data-active={i === active ? 'true' : undefined}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(opt)}
                  // OreMenuButton: content 8px/10px inside the 1u gutter + 1u frame
                  className="mc-menu-row relative flex min-h-[52px] items-center justify-between gap-[12px] px-[14px] py-[12px] text-base leading-5 tabular-nums"
                >
                  <span>{opt}</span>
                  {opt === value && (
                    <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" shapeRendering="crispEdges" aria-hidden className="shrink-0">
                      <path d={CHECK7} />
                    </svg>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const DataTablePagination: React.FC<DataTablePaginationProps> = ({
  pageSizeOptions = [5, 10, 20, 50],
  className,
}) => {
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    totalFilteredCount,
  } = useDataTable();

  const startRecord = totalFilteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalFilteredCount);

  return (
    <>
    <div
      className={cn(
        'mc-popup-actions px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-base select-none',
        className
      )}
    >
      {/* Count Indicator */}
      <div className="text-mc-200 tabular-nums">
        Showing <span className="text-mc-50">{startRecord}-{endRecord}</span> of{' '}
        <span className="text-mc-50">{totalFilteredCount}</span> records
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-4">
        {/* Page Size Selector */}
        <div className="flex items-center gap-2">
          <span className="text-mc-200 hidden sm:inline">Rows per page</span>
          <PageSizeSelect
            value={pageSize}
            options={pageSizeOptions}
            onChange={(n) => {
              setPageSize(n);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Page Nav Buttons */}
        <div className="flex items-center gap-1 shrink-0 h-[44px]">
          <motion.button
            type="button"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage <= 1}
            data-subtly-disabled={currentPage <= 1 ? 'true' : undefined}
            aria-label="First page"
            className="mc-button mc-button-general size-11 inline-flex items-center justify-center"
          >
            <ChevronsLeft className="size-6" />
          </motion.button>
          <motion.button
            type="button"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage <= 1}
            data-subtly-disabled={currentPage <= 1 ? 'true' : undefined}
            aria-label="Previous page"
            className="mc-button mc-button-general size-11 inline-flex items-center justify-center"
          >
            <ChevronLeft className="size-6" />
          </motion.button>

          <span className="px-1 sm:px-2 text-mc-50 text-base tabular-nums whitespace-nowrap">
            {currentPage}/{totalPages || 1}
          </span>

          <motion.button
            type="button"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            data-subtly-disabled={currentPage >= totalPages ? 'true' : undefined}
            aria-label="Next page"
            className="mc-button mc-button-general size-11 inline-flex items-center justify-center"
          >
            <ChevronRight className="size-6" />
          </motion.button>
          <motion.button
            type="button"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage >= totalPages}
            data-subtly-disabled={currentPage >= totalPages ? 'true' : undefined}
            aria-label="Last page"
            className="mc-button mc-button-general size-11 inline-flex items-center justify-center"
          >
            <ChevronsRight className="size-6" />
          </motion.button>
        </div>
      </div>
    </div>
    </>
  );
};

// =============================================================================
// ROOT COMPOUND CONTAINER & CONTEXT PROVIDER
// =============================================================================

export interface DataTableProps<T = any> {
  data: T[];
  columns: ColumnDef<T>[];
  getRowId?: (row: T, index: number) => string;
  defaultPageSize?: number;
  defaultViewMode?: DataTableViewMode;
  accentColor?: string;
  renderSubComponent?: (row: T) => React.ReactNode;
  isLoading?: boolean;
  error?: string | null;
  className?: string;
  children?: React.ReactNode;
}

export function DataTable<T = any>({
  data,
  columns,
  getRowId = (row: any, i) => row.id || `row-${i}`,
  defaultPageSize = 10,
  defaultViewMode = 'auto',
  accentColor,
  renderSubComponent,
  isLoading,
  error,
  className,
  children,
}: DataTableProps<T>) {
  const [viewMode, setViewMode] = useState<DataTableViewMode>(() => {
    if (defaultViewMode === 'auto') {
      if (typeof window !== 'undefined' && window.innerWidth < 640) {
        return 'cards';
      }
      return 'table';
    }
    return defaultViewMode;
  });

  useEffect(() => {
    if (defaultViewMode !== 'auto') return;
    const handleResize = () => {
      setViewMode((prev) => {
        const isMobile = window.innerWidth < 640;
        if (isMobile && prev === 'table') return 'cards';
        if (!isMobile && prev === 'cards') return 'table';
        return prev;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [defaultViewMode]);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [expandedRowIds, setExpandedRowIds] = useState<Set<string>>(new Set());
  const [hiddenColumnIds, setHiddenColumnIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const handleSort = (columnId: string) => {
    if (sortColumn !== columnId) {
      setSortColumn(columnId);
      setSortDirection('asc');
    } else if (sortDirection === 'asc') {
      setSortDirection('desc');
    } else {
      setSortColumn(null);
      setSortDirection(null);
    }
  };

  const toggleFilter = (columnId: string, value: string) => {
    setActiveFilters((prev) => {
      const existing = prev[columnId] || [];
      const updated = existing.includes(value)
        ? existing.filter((v) => v !== value)
        : [...existing, value];
      return { ...prev, [columnId]: updated };
    });
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setActiveFilters({});
    setSearchTerm('');
    setCurrentPage(1);
  };

  const toggleRowSelection = (id: string) => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleRowExpansion = (id: string) => {
    setExpandedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleColumnVisibility = (columnId: string) => {
    setHiddenColumnIds((prev) => {
      const next = new Set(prev);
      if (next.has(columnId)) next.delete(columnId);
      else next.add(columnId);
      return next;
    });
  };

  const filteredData = useMemo(() => {
    let result = [...data];

    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      result = result.filter((row: any) =>
        Object.values(row).some((val) =>
          typeof val === 'string' || typeof val === 'number'
            ? String(val).toLowerCase().includes(query)
            : false
        )
      );
    }

    Object.entries(activeFilters).forEach(([colId, filterVals]) => {
      if (filterVals.length === 0) return;
      const col = columns.find((c) => c.id === colId);
      if (!col) return;

      result = result.filter((row: any) => {
        const val = col.accessorKey
          ? row[col.accessorKey]
          : col.accessorFn
          ? col.accessorFn(row)
          : '';
        return filterVals.includes(String(val));
      });
    });

    if (sortColumn && sortDirection) {
      const col = columns.find((c) => c.id === sortColumn);
      if (col) {
        result.sort((a, b) => {
          const aVal = col.accessorKey
            ? a[col.accessorKey]
            : col.accessorFn
            ? col.accessorFn(a)
            : '';
          const bVal = col.accessorKey
            ? b[col.accessorKey]
            : col.accessorFn
            ? col.accessorFn(b)
            : '';

          if (aVal === bVal) return 0;
          if (aVal === null || aVal === undefined) return 1;
          if (bVal === null || bVal === undefined) return -1;

          const comparison = aVal > bVal ? 1 : -1;
          return sortDirection === 'asc' ? comparison : -comparison;
        });
      }
    }

    return result;
  }, [data, columns, searchTerm, activeFilters, sortColumn, sortDirection]);

  const totalFilteredCount = filteredData.length;
  const totalPages = Math.ceil(totalFilteredCount / pageSize);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const currentPageIds = useMemo(
    () => paginatedData.map((row, i) => getRowId(row, i)),
    [paginatedData, getRowId]
  );
  const selectedOnCurrentPage = currentPageIds.filter((id) => selectedRowIds.has(id));
  const isAllSelected = currentPageIds.length > 0 && selectedOnCurrentPage.length === currentPageIds.length;
  const isIndeterminate = selectedOnCurrentPage.length > 0 && !isAllSelected;

  const toggleSelectAll = () => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (isAllSelected) {
        currentPageIds.forEach((id) => next.delete(id));
      } else {
        currentPageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const contextValue: DataTableContextValue<T> = {
    data,
    columns,
    getRowId,
    viewMode,
    setViewMode,
    sortColumn,
    sortDirection,
    handleSort,
    searchTerm,
    setSearchTerm,
    activeFilters,
    toggleFilter,
    clearFilters,
    selectedRowIds,
    toggleRowSelection,
    toggleSelectAll,
    isAllSelected,
    isIndeterminate,
    expandedRowIds,
    toggleRowExpansion,
    renderSubComponent,
    hiddenColumnIds,
    toggleColumnVisibility,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    totalFilteredCount,
    paginatedData,
    isLoading,
    error,
    accentColor,
  };

  return (
    <DataTableContext.Provider value={contextValue}>
      <div
        style={{
          fontFamily: "var(--font-sans, 'Geist', sans-serif)",
          ...(accentColor ? ({ '--accent-custom': accentColor } as React.CSSProperties) : {}),
        }}
        className={cn(
          'mc-popup-frame w-full text-mc-50',

          className
        )}
      >
        {children || (
          <>
            <DataTableToolbar />
            <DataTableFilters />
            <DataTableContent />
            <DataTablePagination />
          </>
        )}
      </div>
    </DataTableContext.Provider>
  );
}

// =============================================================================
// STANDALONE CONVENIENCE COMPONENT
// =============================================================================

export interface AdvancedDataTableProps<T = any> extends DataTableProps<T> {
  title?: string;
  searchPlaceholder?: string;
  onBulkDelete?: (selectedIds: string[]) => void;
  onBulkExport?: (selectedIds: string[]) => void;
}

export function AdvancedDataTable<T = any>({
  data,
  columns,
  title,
  searchPlaceholder,
  onBulkDelete,
  onBulkExport,
  ...props
}: AdvancedDataTableProps<T>) {
  return (
    <DataTable data={data} columns={columns} {...props}>
      <DataTableToolbar
        title={title}
        searchPlaceholder={searchPlaceholder}
        onBulkDelete={onBulkDelete}
        onBulkExport={onBulkExport}
      />
      <DataTableFilters />
      <DataTableContent />
      <DataTablePagination />
    </DataTable>
  );
}
