import { Route, Routes } from 'react-router-dom';

/**
 * Standard sub-routes of a document feature:
 *   index · new · :id/edit  → list page (drawer opens from the URL)
 *   :id                     → detail page
 */
export default function DocumentRoutes({ List, Detail }) {
  return (
    <Routes>
      <Route index element={<List />} />
      <Route path="new" element={<List />} />
      <Route path=":id/edit" element={<List />} />
      <Route path=":id" element={<Detail />} />
    </Routes>
  );
}
