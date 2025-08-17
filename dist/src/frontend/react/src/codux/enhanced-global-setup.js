import { useEffect } from 'react';
import '../index.css';
// Enhanced global setup that ensures Tailwind CSS is properly loaded
export default function EnhancedGlobalSetup({ children }) {
    useEffect(() => {
        // Force apply styles to document
        const style = document.createElement('style');
        style.textContent = `
      /* Ensure base styles are applied */
      .codux-preview {
        background-color: #0f0f23 !important;
        color: white !important;
        min-height: 100vh !important;
        font-family: system-ui, -apple-system, sans-serif !important;
      }
      
      /* TETR.IO Color Classes - Force application */
      .bg-bg-primary { background-color: #0f0f23 !important; }
      .bg-bg-secondary { background-color: #1a1a2e !important; }
      .bg-bg-tertiary { background-color: #16213e !important; }
      
      .text-text-primary { color: #ffffff !important; }
      .text-text-secondary { color: #a0a0a0 !important; }
      .text-text-accent { color: #64ffda !important; }
      .text-text-muted { color: #666666 !important; }
      
      .bg-multiplayer { background-color: #e91e63 !important; }
      .text-multiplayer { color: #e91e63 !important; }
      .bg-solo { background-color: #9c27b0 !important; }
      .text-solo { color: #9c27b0 !important; }
      .bg-community { background-color: #4caf50 !important; }
      .text-community { color: #4caf50 !important; }
      .bg-config { background-color: #2196f3 !important; }
      .text-config { color: #2196f3 !important; }
      .bg-debug { background-color: #ff9800 !important; }
      .text-debug { color: #ff9800 !important; }
      .bg-about { background-color: #607d8b !important; }
      .text-about { color: #607d8b !important; }
      
      /* Responsive utilities */
      .min-h-screen { min-height: 100vh !important; }
      .p-4 { padding: 1rem !important; }
      .p-6 { padding: 1.5rem !important; }
      .p-8 { padding: 2rem !important; }
      .rounded-lg { border-radius: 0.5rem !important; }
      .border { border-width: 1px !important; }
      .flex { display: flex !important; }
      .items-center { align-items: center !important; }
      .justify-center { justify-content: center !important; }
      .text-center { text-align: center !important; }
      .space-y-4 > * + * { margin-top: 1rem !important; }
      .space-y-6 > * + * { margin-top: 1.5rem !important; }
      .mb-2 { margin-bottom: 0.5rem !important; }
      .mb-4 { margin-bottom: 1rem !important; }
      .mb-6 { margin-bottom: 1.5rem !important; }
      .text-xl { font-size: 1.25rem !important; }
      .text-2xl { font-size: 1.5rem !important; }
      .text-3xl { font-size: 1.875rem !important; }
      .font-bold { font-weight: 700 !important; }
      .font-medium { font-weight: 500 !important; }
      .w-full { width: 100% !important; }
      .max-w-md { max-width: 28rem !important; }
      .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important; }
      .transition-colors { transition: color 0.15s ease-in-out, background-color 0.15s ease-in-out, border-color 0.15s ease-in-out !important; }
      
      /* Focus states */
      .focus\\:border-multiplayer:focus { border-color: #e91e63 !important; }
      .focus\\:outline-none:focus { outline: none !important; }
      
      /* Hover states */
      .hover\\:bg-multiplayer-dark:hover { background-color: #c2185b !important; }
      .hover\\:bg-community-dark:hover { background-color: #388e3c !important; }
      .hover\\:text-config-light:hover { color: #64b5f6 !important; }
      .hover\\:underline:hover { text-decoration: underline !important; }
    `;
        document.head.appendChild(style);
        return () => {
            document.head.removeChild(style);
        };
    }, []);
    return className = "codux-preview bg-bg-primary text-text-primary min-h-screen" >
        { children }
        < /div>;
}
//# sourceMappingURL=enhanced-global-setup.js.map