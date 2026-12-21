"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { AlertTriangle, Loader2, Mail, ShieldCheck } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/roles";
import { inputClass } from "@/components/auth/styles";
import Avatar from "@/components/layout/Avatar";
import PageHeader from "./PageHeader";

type Profile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  phone: string;
  address: string;
};

type FormErrors = Partial<Record<"name" | "image" | "phone" | "address", string>>;

function ProfileEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { refetch } = useSession();

  const [name, setName] = useState(profile.name);
  const [image, setImage] = useState(profile.image ?? "");
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const next: FormErrors = {};

    if (name.trim().length < 2 || name.trim().length > 60) {
      next.name = "Name must be 2-60 characters";
    }
    if (image.trim()) {
      try {
        const url = new URL(image.trim());
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("bad protocol");
      } catch {
        next.image = "Enter a valid image URL (starting with https://)";
      }
    }
    if (phone.trim() && !/^(?:\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ""))) {
      next.phone = "Enter a valid mobile number (for example 01712345678)";
    }
    if (address.trim().length > 200) {
      next.address = "Address can be at most 200 characters";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await apiFetch("/api/me/profile", {
        method: "PUT",
        body: {
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          address: address.trim(),
        },
      });
      toast.success("Profile updated successfully");

      // Refresh the name and photo shown in the navbar and sidebar
      await refetch();
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors) setErrors(error.errors as FormErrors);
        toast.error(error.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      {/* Summary */}
      <aside className="rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex justify-center">
          {/* key resets the avatar when the link changes */}
          <Avatar
            key={image}
            name={name || profile.name}
            image={image.trim() || null}
            className="h-28 w-28"
          />
        </div>
        <h2 className="mt-4 text-xl font-bold text-gray-900">{name.trim() || profile.name}</h2>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-gray-600">
          <Mail className="h-4 w-4" />
          <span className="truncate">{profile.email}</span>
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          {getRoleLabel(profile.role)}
        </span>
      </aside>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-8 lg:col-span-2"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="profileName" className="mb-1.5 block text-sm font-medium text-gray-700">
              Full name
            </label>
            <input
              id="profileName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="profileEmail" className="mb-1.5 block text-sm font-medium text-gray-700">
              Email address
            </label>
            <input
              id="profileEmail"
              value={profile.email}
              readOnly
              className={`${inputClass} cursor-not-allowed bg-gray-100 text-gray-600`}
            />
            <p className="mt-1 text-xs text-gray-500">Your email cannot be changed.</p>
          </div>
        </div>

        <div>
          <label htmlFor="profileImage" className="mb-1.5 block text-sm font-medium text-gray-700">
            Photo URL
          </label>
          <input
            id="profileImage"
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://example.com/your-photo.jpg"
            className={inputClass}
          />
          {errors.image && <p className="mt-1 text-xs text-red-600">{errors.image}</p>}
        </div>

        <div>
          <label htmlFor="profilePhone" className="mb-1.5 block text-sm font-medium text-gray-700">
            Phone number
          </label>
          <input
            id="profilePhone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 01712345678"
            className={inputClass}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="profileAddress" className="mb-1.5 block text-sm font-medium text-gray-700">
            Address
          </label>
          <textarea
            id="profileAddress"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House, road, area and city"
            className={inputClass}
          />
          {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </form>
    </div>
  );
}

export default function ProfileForm() {
  const [state, setState] = useState<{ profile: Profile | null; error: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    apiFetch<{ user: Profile }>("/api/me")
      .then((data) => {
        if (!cancelled) setState({ profile: data.user, error: "" });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({
          profile: null,
          error:
            error instanceof ApiError
              ? error.message
              : "Could not load your profile. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <>
      <PageHeader title="My Profile" subtitle="View and update your personal information." />

      {!state && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
          <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-2" />
        </div>
      )}

      {state?.error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
          <p className="mt-2 text-sm font-medium text-red-700">{state.error}</p>
          <button
            onClick={() => {
              setState(null);
              setReloadKey((value) => value + 1);
            }}
            className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      )}

      {state?.profile && <ProfileEditor profile={state.profile} />}
    </>
  );
}