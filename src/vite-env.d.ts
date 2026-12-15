/// <reference types="vite/client" />

interface ImportMetaEnv {
  
  readonly VITE_METRIKA_ID?: string;
  
  readonly VITE_USE_MOCKS?: string;
  
  readonly VITE_API_PROXY_TARGET?: string;
  
  readonly VITE_MOCK_USER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
