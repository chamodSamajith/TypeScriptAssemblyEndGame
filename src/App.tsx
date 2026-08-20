import { Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { SearchPage } from '@/pages/SearchPage'
import { MovieDetailPage } from '@/pages/MovieDetailPage'
import { WatchlistPage } from '@/pages/WatchlistPage'

const App = () => {
  return (
    <Layout>
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/movie/:imdbID" element={<MovieDetailPage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
        </Routes>
      </ErrorBoundary>
    </Layout>
)
}

export default App
