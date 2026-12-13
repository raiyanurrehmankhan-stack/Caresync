import { dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const config = { outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)), async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'no-referrer'},{key:'X-Frame-Options',value:'DENY'}]}]}}; export default config;
