'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, ModuleRegistry, AllCommunityModule, GridReadyEvent, themeQuartz } from 'ag-grid-community';
import { Search, Plus, Download, RefreshCw } from 'lucide-react';

ModuleRegistry.registerModules([AllCommunityModule]);

interface DataGridProps {
  title: string;
  subtitle?: string;
  columnDefs: ColDef[];
  fetchData: (params: { page: number; limit: number; search?: string; [key: string]: any }) => Promise<{ data: any[]; total: number }>;
  onAdd?: () => void;
  addLabel?: string;
  searchPlaceholder?: string;
  extraFilters?: React.ReactNode;
  pageSize?: number;
  height?: string;
  onRowDoubleClick?: (data: any) => void;
  onCellValueChanged?: (field: string, rowData: any, newValue: any) => void;
}

export default function DataGrid({
  title, subtitle, columnDefs, fetchData, onAdd, addLabel = 'Thêm mới',
  searchPlaceholder = 'Tìm kiếm...', extraFilters, pageSize = 20, height = 'calc(100vh - 260px)',
  onRowDoubleClick, onCellValueChanged,
}: DataGridProps) {
  const gridRef = useRef<AgGridReact>(null);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async (p: number, s: string) => {
    setLoading(true);
    try {
      const res = await fetchData({ page: p, limit: pageSize, search: s });
      setRows(res.data || []);
      setTotal(res.total || 0);
    } catch { setRows([]); setTotal(0); }
    setLoading(false);
  }, [fetchData, pageSize]);

  const handleSearch = useCallback((val: string) => {
    setSearch(val);
    setPage(1);
    loadData(1, val);
  }, [loadData]);

  const refresh = useCallback(() => loadData(page, search), [loadData, page, search]);

  useEffect(() => { loadData(1, ''); }, []);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const defaultColDef = useMemo<ColDef>(() => ({
    sortable: true,
    resizable: true,
    filter: true,
    minWidth: 80,
    flex: 0,
    autoHeight: false,
    wrapText: false,
    cellStyle: { display: 'flex', alignItems: 'center', overflow: 'hidden', textOverflow: 'ellipsis' },
  }), []);

  const handleExport = () => {
    gridRef.current?.api?.exportDataAsCsv({ fileName: `${title}.csv` });
  };

  const onGridReady = useCallback((params: GridReadyEvent) => {
    try { params.api.sizeColumnsToFit(); } catch {}
  }, []);

  // Resize columns on window resize
  useEffect(() => {
    const handleResize = () => {
      try { gridRef.current?.api?.sizeColumnsToFit(); } catch {}
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
          <p className="text-sm text-gray-500">{subtitle || `${total} bản ghi`}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refresh} className="p-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-500" title="Làm mới">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={handleExport} className="p-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-500" title="Xuất CSV">
            <Download className="w-4 h-4" />
          </button>
          {onAdd && (
            <button onClick={onAdd} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
              <Plus className="w-4 h-4" /> {addLabel}
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={e => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none text-sm bg-white"
          />
        </div>
        {extraFilters}
      </div>

      {/* AG Grid */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div style={{ height, width: '100%' }}>
          <AgGridReact
            theme={themeQuartz}
            ref={gridRef}
            rowData={rows}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            reactiveCustomComponents={false}
            rowSelection={{ mode: 'multiRow', checkboxes: false, headerCheckbox: false, enableClickSelection: false }}
            pagination={false}
            domLayout="normal"
            rowHeight={44}
            headerHeight={44}
            overlayNoRowsTemplate='<span class="text-sm text-gray-400 py-8">Không có dữ liệu</span>'
            onGridReady={onGridReady}
            onRowDoubleClicked={onRowDoubleClick ? (e) => onRowDoubleClick(e.data) : undefined}
            tooltipShowDelay={300}
            enableCellTextSelection={true}
          />
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50/80">
          <span className="text-sm text-gray-500">
            {total > 0 ? `Hiển thị ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, total)} / ${total}` : 'Không có dữ liệu'}
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button disabled={page <= 1} onClick={() => { setPage(1); loadData(1, search); }}
                className="px-2.5 py-1.5 text-xs border border-gray-200 rounded-md disabled:opacity-40 hover:bg-white bg-white">⟪</button>
              <button disabled={page <= 1} onClick={() => { const p = page - 1; setPage(p); loadData(p, search); }}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-md disabled:opacity-40 hover:bg-white bg-white">Trước</button>
              <span className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md">{page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => { const p = page + 1; setPage(p); loadData(p, search); }}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-md disabled:opacity-40 hover:bg-white bg-white">Sau</button>
              <button disabled={page >= totalPages} onClick={() => { setPage(totalPages); loadData(totalPages, search); }}
                className="px-2.5 py-1.5 text-xs border border-gray-200 rounded-md disabled:opacity-40 hover:bg-white bg-white">⟫</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
