import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import firebaseApp from './components/firebase.js'; // Corrected path to match file location
import { ProfileProvider } from './components/ProfileProvider'; // Import the new provider

// The router must adapt to the current browser path so the app works at both
// the local root and the deployment subpath.
const routerBasename = typeof window !== 'undefined' && window.location.pathname.startsWith('/VedicAstro-Combined')
  ? '/VedicAstro-Combined'
  : '/';

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <App />,
      // ... add other routes here if you have them
    },
    {
      path: "*",
      element: <App />,
    },
  ],
  {
    basename: routerBasename,
  }
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProfileProvider firebaseApp={firebaseApp}>
      <RouterProvider router={router} />
    </ProfileProvider>
  </StrictMode>,
)
