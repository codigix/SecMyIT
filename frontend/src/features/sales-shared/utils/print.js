/** Opens the printable document in a new tab; the browser's dialog offers "Save as PDF". */
export const openPrint = (type, id) => window.open(`/print/${type}/${id}`, '_blank', 'noopener');
