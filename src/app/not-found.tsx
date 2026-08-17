import Link from 'next/link';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-screen flex-col items-center justify-center px-6 text-center"
    >
      <CropGrowthAnimation size="md" cropType="sorghum" stage="seedling" yieldScore={0.4} />
      <p className="mt-4 font-mono text-sm font-bold uppercase tracking-widest text-harvest-dark">
        404
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink">
        This field is still fallow
      </h1>
      <p className="mt-2 max-w-sm text-[15px] text-ink/65">
        The page you were looking for has not been planted yet.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Back home
        </Link>
        <Link href="/dashboard" className="btn-ghost">
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
