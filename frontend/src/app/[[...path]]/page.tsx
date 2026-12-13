export const dynamic = "force-dynamic";
import App from '../../features/app';
export default async function Page({ params }: {
    params: Promise<{
        path?: string[];
    }>;
}) { const { path } = await params; return <App initialPath={path?.length ? '/' + path.join('/') : '/console'}/>; }
