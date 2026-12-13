export const dynamic = "force-dynamic";
import App from '../../features/app';
import LiveApp from '../../live/live-app';
// Live mode (production) uses the real backend; mock mode keeps the original offline demo for local development.
const live = process.env.NEXT_PUBLIC_DATA_MODE === 'live';
export default async function Page({ params }: {
    params: Promise<{
        path?: string[];
    }>;
}) { const { path } = await params; const route = path?.length ? '/' + path.join('/') : null; return live ? <LiveApp initialPath={route ?? '/login'}/> : <App initialPath={route ?? '/console'}/>; }
