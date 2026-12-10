import { useState } from "react";

export function usePagination(items: any[], itemsPerPage = 10) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalItems = items.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;

    const currentItems = items.slice(startIndex, endIndex);

    return {
        currentItems,
        currentPage,
        setCurrentPage,
        totalPages,
        totalItems,
    };
}
