import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 pb-10 pt-40 text-center">
      <h1 className="text-5xl font-semibold">404</h1>
      <p className="text-muted mt-3">Halaman tidak ditemukan.</p>
      <Link href="/" className="btn btn-primary mt-8">Ke beranda</Link>
    </div>
  );
}
