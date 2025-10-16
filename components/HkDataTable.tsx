import React, { useState, useEffect, useMemo } from 'react';

// Simple pagination hook
const useTablePageSize = (data: any[], page: number, rowsPerPage: number) => {
    const [tableRange, setTableRange] = useState<number[]>([]);
    const [slice, setSlice] = useState<any[]>([]);

    useEffect(() => {
        if (rowsPerPage) {
            const range = [];
            const num = Math.ceil(data.length / rowsPerPage);
            for (let i = 1; i <= num; i++) {
                range.push(i);
            }
            setTableRange([...range]);

            const slice = data.slice((page - 1) * rowsPerPage, page * rowsPerPage);
            setSlice([...slice]);
        } else {
            setSlice(data);
        }
    }, [data, page, rowsPerPage]);

    return { slice, range: tableRange };
};

// Simple sorting hook
const useSortableData = (items: any[], config: { key: string; direction: string } | null = null) => {
    const [sortConfig, setSortConfig] = useState(config);

    const sortedItems = useMemo(() => {
        let sortableItems = [...items];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [items, sortConfig]);

    const requestSort = (sort: boolean, key: string) => {
        let direction = 'ascending';
        if (
            sortConfig &&
            sortConfig.key === key &&
            sortConfig.direction === 'ascending'
        ) {
            direction = 'descending';
        }
        if (sort) {
            setSortConfig({ key, direction });
        }
    };

    return { items: sortedItems, requestSort, sortConfig };
};

// Simple row selection hook
const useRowSelect = (slice: any[]) => {
    const [selectedRows, setSelectedRows] = useState<number[]>([]);
    const [selectAll, setSelectAll] = useState(false);

    const handleRowSelection = (id: number) => {
        let updatedSelection = [...selectedRows];
        const allIds = slice.map((row, indx) => indx);

        if (updatedSelection.includes(id)) {
            updatedSelection = updatedSelection.filter((rowId) => rowId !== id);
        } else {
            updatedSelection.push(id);
        }

        setSelectedRows(updatedSelection);

        if (updatedSelection.length === allIds.length) {
            setSelectAll(true);
        } else {
            setSelectAll(false);
        }
    };

    const handleSelectAll = () => {
        if (selectAll) {
            setSelectedRows([]);
        } else {
            const allIds = slice.map((row, indx) => indx);
            setSelectedRows(allIds);
        }
        setSelectAll(!selectAll);
    };

    const isRowSelected = (id: number) => selectedRows.includes(id);

    return { selectAll, handleRowSelection, handleSelectAll, isRowSelected };
};

// Simple starred hook
const useStarred = (data: any[]) => {
    const [favData, setFavData] = useState(data);

    const handleStared = (id: number) => {
        setFavData((prevData) => 
            prevData.map((row, index) => 
                index === id ? { ...row, starred: !row.starred } : row
            )
        );
    };

    return { handleStared, favData };
};

// Table Footer Component
const TableFooter = ({ range, setPage, page, slice, totalRows, paginatorSize }: any) => {
    const handleNext = () => {
        if (slice.length > 1 && page !== range.length) {
            setPage(page + 1);
        }
    };

    const handlePrev = () => {
        if (page > 1) {
            setPage(page - 1);
        }
    };

    return (
        <div className="table-footer d-flex justify-content-between align-items-center mt-3">
            <div>
                {slice.length} of {totalRows.length}
            </div>
            <div className="d-flex">
                <button 
                    onClick={handlePrev} 
                    disabled={page === 1}
                    className="btn btn-outline-secondary btn-sm me-2"
                >
                    &lt; Prev
                </button>
                <span className="mx-2">
                    Page {page}
                </span>
                <button 
                    onClick={handleNext} 
                    disabled={page === range.length}
                    className="btn btn-outline-secondary btn-sm ms-2"
                >
                    Next &gt;
                </button>
            </div>
        </div>
    );
};

// Main HkDataTable Component
interface ColumnConfig {
    title: string;
    accessor: string;
    sort?: boolean;
    hidden?: boolean;
    className?: string;
    tdClasses?: string;
    cellFormatter?: (value: any) => React.ReactNode;
}

interface HkDataTableProps {
    column: ColumnConfig[];
    rowData: any[];
    classes?: string;
    striped?: boolean;
    bordered?: boolean;
    borderless?: boolean;
    hover?: boolean;
    size?: string;
    variant?: string;
    responsive?: boolean;
    rowsPerPage?: number;
    paginatorSize?: string;
    rowSelection?: boolean;
    searchBar?: boolean;
    searchQuery?: string;
    searchClasses?: string;
    markStarred?: boolean;
}

const HkDataTable: React.FC<HkDataTableProps> = ({
    column,
    rowData,
    classes = '',
    striped = false,
    bordered = false,
    borderless = false,
    hover = false,
    size = '',
    variant = '',
    responsive = false,
    rowsPerPage = 10,
    paginatorSize = '',
    rowSelection = false,
    searchBar = false,
    searchQuery = '',
    searchClasses = '',
    markStarred = false,
}) => {
    const [data, setData] = useState(rowData);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState(searchQuery || '');

    // Custom hooks for data table
    const { items, requestSort, sortConfig } = useSortableData(data);
    const { slice, range } = useTablePageSize(items, page, rowsPerPage);
    const { selectAll, handleRowSelection, handleSelectAll, isRowSelected } = useRowSelect(slice);
    const { handleStared, favData } = useStarred(rowData);

    // Search Filter
    useEffect(() => {
        if (searchQuery) {
            setSearchTerm(searchQuery);
        } else {
            setSearchTerm('');
        }
    }, [searchQuery]);

    const filteredData = slice.filter((item) =>
        searchTerm === '' ? item : Object.values(item).some((value) =>
            value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    // Add Favorites
    useEffect(() => {
        setData(favData);
    }, [favData]);

    return (
        <>
            {(searchBar && !searchQuery) && (
                <div className="mb-3">
                    <label htmlFor="table-search" className="form-label visually-hidden">Search</label>
                    <input
                        id="table-search"
                        type="search"
                        placeholder="Search"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className={`form-control ${searchClasses}`}
                        aria-label="Search table"
                    />
                </div>
            )}
            <div className={`table-responsive ${classes}`}>
                <table className={`table ${striped ? 'table-striped' : ''} ${bordered ? 'table-bordered' : ''} ${borderless ? 'table-borderless' : ''} ${hover ? 'table-hover' : ''}`}>
                    <thead>
                        <tr>
                            {(rowSelection || markStarred) && (
                                <th>
                                    {rowSelection ? (
                                        <>
                                            <label className="form-check-label visually-hidden">Select all rows</label>
                                            <input
                                                type="checkbox"
                                                checked={selectAll}
                                                onChange={handleSelectAll}
                                                className="form-check-input"
                                                aria-label="Select all rows"
                                            />
                                        </>
                                    ) : null}
                                </th>
                            )}
                            {column.map((cols, index) => (
                                <th
                                    key={index}
                                    onClick={() => requestSort(!!cols.sort, cols.accessor)}
                    className={`${cols.hidden ? 'd-none' : ''} ${sortConfig !== null && sortConfig.key === cols.accessor ? 'text-primary' : ''} ${cols.className || ''} ${cols.sort ? 'cursor-pointer' : ''}`}
                                >
                                    <div className="d-flex align-items-center">
                                        <span className="flex-grow-1">
                                            {cols.title}
                                        </span>
                                        {cols.sort && (
                                            <span className="ms-1">
                                                {sortConfig !== null && cols.accessor === sortConfig.key ? (
                                                    sortConfig.direction === 'ascending' ? '↑' : '↓'
                                                ) : (
                                                    '↕'
                                                )}
                                            </span>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((row, index) => (
                            <tr key={index} className={isRowSelected(index) ? 'table-active' : ''}>
                                {(rowSelection || markStarred) && (
                                    <td>
                                        <div className="d-flex align-items-center">
                                            {rowSelection && (
                                                <>
                                                    <label className="form-check-label visually-hidden">Select row {index + 1}</label>
                                                    <input
                                                        type="checkbox"
                                                        checked={isRowSelected(index)}
                                                        onChange={() => handleRowSelection(index)}
                                                        className="form-check-input me-2"
                                                        aria-label={`Select row ${index + 1}`}
                                                    />
                                                </>
                                            )}
                                            {markStarred && (
                                                <span 
                                                    className={`star-icon cursor-pointer ${row.starred ? 'starred' : ''}`}
                                                    onClick={() => handleStared(index)}
                                                    role="button"
                                                    aria-label={row.starred ? "Unstar row" : "Star row"}
                                                    tabIndex={0}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            handleStared(index);
                                                        }
                                                    }}
                                                >
                                                    {row.starred ? '★' : '☆'}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                )}
                                {column.map((cols, colIndex) => (
                                    <td
                                        key={colIndex}
                                        className={`${cols.hidden ? 'd-none' : ''} ${cols.tdClasses || ''}`}
                                    >
                                        {cols.cellFormatter
                                            ? cols.cellFormatter(row[cols.accessor])
                                            : row[cols.accessor]
                                        }
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {rowsPerPage && range.length > 1 && (
                <TableFooter
                    range={range}
                    slice={slice}
                    setPage={setPage}
                    page={page}
                    totalRows={data}
                    paginatorSize={paginatorSize}
                />
            )}
        </>
    );
};

export default HkDataTable;