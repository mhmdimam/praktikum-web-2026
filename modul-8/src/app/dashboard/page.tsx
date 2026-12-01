import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";

interface SessionData {
  id: number;
  name: string;
  nim?: string | null;
  email: string;
  role: string;
  loginAt?: string;
}

async function DashboardContent() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("praktikum_session")?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  let session: SessionData;
  try {
    session = JSON.parse(sessionCookie) as SessionData;
  } catch {
    redirect("/login");
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 mb-3">
            HALAMAN TERPROTEKSI (MYSQL LARAGON SESSION)
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
            Selamat Datang, {session.name}
          </h1>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg text-sm cursor-pointer"
          >
            Keluar (Logout)
          </button>
        </form>
      </div>

      <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-2.5 text-slate-700">
        <h2 className="text-lg font-bold text-slate-800 mb-3">
          Informasi Sesi Aktif:
        </h2>
        <p>
          <span className="font-semibold text-slate-800">ID Pengguna (MySQL):</span>{" "}
          #{session.id}
        </p>
        <p>
          <span className="font-semibold text-slate-800">Nama Lengkap:</span>{" "}
          {session.name}
        </p>
        <p>
          <span className="font-semibold text-slate-800">Email Terdaftar:</span>{" "}
          {session.email}
        </p>
        <p>
          <span className="font-semibold text-slate-800">Hak Akses:</span>{" "}
          {session.role || "Mahasiswa"}
        </p>
        {session.loginAt && (
          <p>
            <span className="font-semibold text-slate-800">Waktu Login:</span>{" "}
            {session.loginAt}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/dashboard/profile"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm"
        >
          Lihat Profil Lengkap
        </Link>
        <Link
          href="/"
          className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold px-4 py-2 rounded-lg text-sm"
        >
          Beranda
        </Link>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto bg-white rounded-xl border border-slate-200 p-8 text-slate-500">
            Memuat data sesi dashboard...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}