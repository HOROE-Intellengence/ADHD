/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './components/HomePage';
import { FocusMode } from './components/FocusMode';
import { CompletionPage } from './components/CompletionPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/focus" element={<FocusMode />} />
        <Route path="/completion" element={<CompletionPage />} />
      </Routes>
    </BrowserRouter>
  );
}
