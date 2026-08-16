import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Bootstrap CSS + the JS bundle (needed for the delete-confirmation modal).
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'

import App from './App.tsx'

// TanStack Query replaces the old pattern of fetching in useEffect + storing
// server data in Redux. One QueryClient for the whole app; components declare
// what they need with useQuery/useMutation and the cache is shared/deduped
// automatically.
const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
