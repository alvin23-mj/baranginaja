import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { UserRow } from "@/lib/types/database";

const VALID_ROLES: UserRow["role"][] = ["buyer", "seller", "admin"];
const VALID_STATUSES: UserRow["status_verifikasi"][] = [
  "pending",
  "verified",
  "rejected",
];

function parseKecamatanId(value: unknown): number | string | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isNaN(num) ? trimmed : num;
}

function normalizeOptionalString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      return NextResponse.json(
        { error: "Sesi login tidak ditemukan." },
        { status: 401 }
      );
    }

    const { data: adminProfile } = await supabase
      .from("users")
      .select("id, role")
      .eq("id", authUser.id)
      .single();

    if (!adminProfile || adminProfile.role !== "admin") {
      return NextResponse.json(
        { error: "Akses ditolak. Hanya admin yang dapat membuat akun." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const namaLengkap =
      typeof body.nama_lengkap === "string" ? body.nama_lengkap.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const noHp = typeof body.no_hp === "string" ? body.no_hp.trim() : "";
    const role: UserRow["role"] = VALID_ROLES.includes(
      body.role as UserRow["role"]
    )
      ? (body.role as UserRow["role"])
      : "buyer";
    const statusVerifikasi: UserRow["status_verifikasi"] =
      VALID_STATUSES.includes(
        body.status_verifikasi as UserRow["status_verifikasi"]
      )
        ? (body.status_verifikasi as UserRow["status_verifikasi"])
        : "verified";
    const isSeller = Boolean(body.is_seller) || role === "seller";

    if (!namaLengkap || !email || !password || !noHp) {
      return NextResponse.json(
        { error: "Nama lengkap, email, password, dan nomor HP wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: "Konfigurasi Supabase belum lengkap." },
        { status: 500 }
      );
    }

    let createdUserId: string | null = null;
    const dbClient = serviceRoleKey
      ? createSupabaseClient(supabaseUrl, serviceRoleKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        })
      : supabase;

    if (serviceRoleKey) {
      const { data: createdAuth, error: createAuthError } =
        await dbClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { nama_lengkap: namaLengkap },
        });

      if (createAuthError || !createdAuth.user) {
        return NextResponse.json(
          {
            error:
              createAuthError?.message ||
              "Gagal mendaftarkan user di Supabase Auth.",
          },
          { status: 400 }
        );
      }

      createdUserId = createdAuth.user.id;
    } else {
      // Stateless client prevents signUp from overwriting the admin's session cookies.
      const statelessAuthClient = createSupabaseClient(
        supabaseUrl,
        supabaseAnonKey,
        {
          auth: { autoRefreshToken: false, persistSession: false },
        }
      );

      const { data: signUpData, error: signUpError } =
        await statelessAuthClient.auth.signUp({
          email,
          password,
        });

      if (signUpError || !signUpData.user) {
        return NextResponse.json(
          {
            error:
              signUpError?.message ||
              "Gagal mendaftarkan user di Supabase Auth.",
          },
          { status: 400 }
        );
      }

      if (
        Array.isArray(signUpData.user.identities) &&
        signUpData.user.identities.length === 0
      ) {
        return NextResponse.json(
          { error: "Email tersebut sudah terdaftar." },
          { status: 409 }
        );
      }

      createdUserId = signUpData.user.id;
    }

    const userRecord = {
      id: createdUserId,
      nama_lengkap: namaLengkap,
      email,
      no_hp: noHp,
      role,
      is_seller: isSeller,
      status_verifikasi: statusVerifikasi,
      no_rekening: normalizeOptionalString(body.no_rekening),
      nama_bank: normalizeOptionalString(body.nama_bank),
      nama_pemilik_rekening: normalizeOptionalString(
        body.nama_pemilik_rekening
      ),
      alamat_kos: normalizeOptionalString(body.alamat_kos),
      kecamatan_id: parseKecamatanId(body.kecamatan_id),
    };

    const { data: insertedUser, error: insertError } = await dbClient
      .from("users")
      .upsert(userRecord, { onConflict: "id" })
      .select("*, kecamatan:districts(id, nama_kecamatan)")
      .single();

    if (insertError || !insertedUser) {
      return NextResponse.json(
        {
          error:
            insertError?.message ||
            "Gagal menyimpan profil user ke tabel users.",
        },
        { status: 400 }
      );
    }

    await dbClient.from("activity_logs").insert({
      admin_id: authUser.id,
      order_id: null,
      aksi: `Membuat Akun Baru: ${namaLengkap} (${role})`,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ user: insertedUser }, { status: 201 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
