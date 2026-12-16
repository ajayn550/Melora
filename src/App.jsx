import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DemoStoreProvider } from './context/DemoStoreContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <DemoStoreProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </DemoStoreProvider>
    </BrowserRouter>
  );
}
