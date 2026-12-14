import { createClient } from "@/lib/supabase/server";
import { getDistricts, findDistrictName } from "@/lib/districts";
import { NavbarClient } from "./navbar-client";
import {
  CompleteProfileModal,
  type IncompleteProfileData,
} from "./complete-profile-modal";

export async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  let isSeller = false;
  let userName: string | null = null;
  let districtName: string | null = null;
  let incompleteProfile: IncompleteProfileData | null = null;

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select(
        "role, is_seller, nama_lengkap, no_hp, kecamatan_id, alamat_kos, lat, lng, kecamatan:districts(nama_kecamatan)"
      )
      .eq("id", user.id)
      .single();

    isAdmin = profile?.role === "admin";
    isSeller = profile?.is_seller ?? false;
    userName = profile?.nama_lengkap ?? null;
    districtName =
      (profile?.kecamatan as unknown as { nama_kecamatan: string } | null)?.nama_kecamatan ??
      findDistrictName(profile?.kecamatan_id) ??
      null;

    if (profile && !isAdmin) {
      const isProfileIncomplete =
        !profile.nama_lengkap?.trim() ||
        !profile.no_hp?.trim() ||
        profile.kecamatan_id == null ||
        !profile.alamat_kos?.trim() ||
        profile.lat == null ||
        profile.lng == null;

      if (isProfileIncomplete) {
        incompleteProfile = {
          id: user.id,
          nama_lengkap: profile.nama_lengkap ?? "",
          no_hp: profile.no_hp ?? "",
          kecamatan_id: profile.kecamatan_id ?? null,
          alamat_kos: profile.alamat_kos ?? "",
          lat: profile.lat ?? null,
          lng: profile.lng ?? null,
        };
      }
    }
  }

  // Fetch categories for the category menu
  const { data: categories } = await supabase
    .from("categories")
    .select("id, nama_kategori")
    .order("nama_kategori", { ascending: true });

  // Fetch active districts for the registration drawer & profile modal
  const districts = await getDistricts(supabase);

  return (
    <>
      <NavbarClient
        user={user ? { id: user.id, email: user.email, name: userName } : null}
        isAdmin={isAdmin}
        isSeller={isSeller}
        districtName={districtName}
        categories={categories ?? []}
        districts={districts}
      />
      {incompleteProfile && (
        <CompleteProfileModal
          profile={incompleteProfile}
          districts={districts}
        />
      )}
    </>
  );
}
