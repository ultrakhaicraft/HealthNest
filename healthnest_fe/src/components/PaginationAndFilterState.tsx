//Meant to hold interfaces for the Pagination and Filter State component, which are reused in multiple components.
export interface PaginationState {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    onPageChange: (page: number) => void;
}

export interface FilterState<T> {
    value: T;
    show: boolean;
    onToggle: () => void;
    onApply: (filters: T) => void;
    onClear: () => void;
}