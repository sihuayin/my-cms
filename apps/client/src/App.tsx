import { useState, useEffect } from 'react';
import './styles.css';

function App() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    // Check if running in Tauri
    const checkTauri = async () => {
      try {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        await getCurrentWindow();
        setIsDesktop(true);
      } catch {
        setIsDesktop(false);
      }
    };
    checkTauri();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Admin Desktop Client
        </h1>
        <p className="text-gray-600 mb-4">
          {isDesktop
            ? 'Running in Tauri Desktop Environment'
            : 'This app is designed to run as a desktop application via Tauri.'}
        </p>
        <p className="text-sm text-gray-500">
          The web application should be loaded here when running in Tauri.
          <br />
          Please run the web app at http://localhost:3000
        </p>
      </div>
    </div>
  );
}

export default App;
