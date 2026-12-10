import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DesktopEnvironment } from './components/os/DesktopEnvironment';
import { CommandPalette } from './components/layout/CommandPalette';
import { QuickCreateModal } from './components/layout/QuickCreateModal';
import { FeedbackLayer } from './components/layout/FeedbackLayer';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <DesktopEnvironment />
        <CommandPalette />
        <QuickCreateModal />
        <FeedbackLayer />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
