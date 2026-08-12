import ProfileForm from "@/components/ProfileForm";

export default function ProfilePage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Profilim</h1>
        <p className="text-sm text-trexo-muted mt-1">
          Adini ve sifreni buradan guncelleyebilirsin.
        </p>
      </div>
      <ProfileForm />
    </div>
  );
}
