"use server";

import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AuthState =
  | {
      error?: string;
    }
  | undefined;

export async function registerAction(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const name = (formData.get("name") as string)?.trim();
  const nim = (formData.get("nim") as string)?.trim() || null;
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!name || !email || !password) {
    return { error: "Nama lengkap, email, dan password wajib diisi." };
  }

  if (password.length < 6) {
    return { error: "Password minimal terdiri dari 6 karakter." };
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: "Alamat email sudah terdaftar. Silakan gunakan email lain." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        nim,
        email,
        password: hashedPassword,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return { error: "Terjadi kesalahan saat menyimpan data ke database." };
  }

  redirect("/login");
}

export async function loginAction(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return { error: "Email atau password tidak valid." };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return { error: "Email atau password tidak valid." };
    }

    const sessionPayload = {
      id: user.id,
      name: user.name,
      nim: user.nim ?? null,
      email: user.email,
      role: user.role ?? "Mahasiswa",
      loginAt: new Date().toLocaleString("id-ID"),
    };

    const cookieStore = await cookies();
    cookieStore.set("praktikum_session", JSON.stringify(sessionPayload), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 hari
    });
  } catch (error) {
    console.error("Login error:", error);
    return { error: "Gagal memproses login. Periksa koneksi database." };
  }

  redirect("/dashboard");
}
export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("praktikum_session");
  redirect("/login");
}