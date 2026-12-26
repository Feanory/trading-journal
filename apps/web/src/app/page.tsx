import { Suspense } from 'react';

async function ApiStatus() {
  const res = await fetch(process.env.API_URL!, { cache: 'no-store' });
  return <p>The API says: {await res.text()}</p>;
}

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">Trading journal</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <ApiStatus />
      </Suspense>
    </main>
  );
}
