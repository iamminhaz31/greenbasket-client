"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Check,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  ShieldCheck,
  Store,
  Truck,
  User,
  X,
} from "lucide-react";
import { signUp } from "@/lib/auth-client";

type Role = "customer" | "manager";

type FormErrors = {
  name?: string;
  email?: string;
  photo?: string;
  password?: string;
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const passwordRules = [
    { label: "At least 6 characters", ok: password.length >= 6 },
    { label: "One uppercase letter (A-Z)", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", ok: /[a-z]/.test(password) },
  ];

  const validate = () => {
    const newErrors: FormErrors = {};

    if (!name.trim()) newErrors.name = "Name is required";

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!photo.trim()) {
      newErrors.photo = "Photo URL is required";
    } else {
      try {
        new URL(photo);
      } catch {
        newErrors.photo = "Enter a valid URL (starting with https://)";
      }
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password = "Password must contain at least one uppercase letter";
    } else if (!/[a-z]/.test(password)) {
      newErrors.password = "Password must contain at least one lowercase letter";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: photo.trim(),
        role,
      });

      if (error) {
        toast.error(error.message || "Registration failed. Please try again.");
        return;
      }

      toast.success("Account created successfully! Please log in.");
      router.push("/login");
    } catch {
      toast.error("Something went wrong. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel (hidden on small screens) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-green-800 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-green-700/60" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-lime-400/20" />

        <Link href="/" className="relative flex items-center gap-2 text-2xl font-bold">
          <Leaf className="h-7 w-7 text-lime-300" />
          GreenBasket
        </Link>

        <div className="relative space-y-6">
          <h2 className="text-4xl font-bold leading-tight">
            Fresh groceries,
            <br />
            delivered to your door.
          </h2>
          <p className="max-w-md text-green-100">
            Join GreenBasket to shop from trusted local stores, or open your own
            store and start selling today.
          </p>
          <ul className="space-y-3 text-sm text-green-50">
            <li className="flex items-center gap-3">
              <Truck className="h-5 w-5 text-lime-300" />
              Fast home delivery
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-lime-300" />
              Secure payments
            </li>
            <li className="flex items-center gap-3">
              <Store className="h-5 w-5 text-lime-300" />
              Manage your own store as a Store Manager
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-green-200">
          &copy; {new Date().getFullYear()} GreenBasket. All rights reserved.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center bg-green-50/40 px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-6 flex items-center gap-2 text-xl font-bold text-green-800 lg:hidden"
          >
            <Leaf className="h-6 w-6 text-green-600" />
            GreenBasket
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">Create your account</h1>
          <p className="mt-2 text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-green-700 hover:underline">
              Log in
            </Link>
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {/* Role selection */}
            <div>
              <span className="mb-2 block text-sm font-medium text-gray-700">
                I want to join as
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                    role === "customer"
                      ? "border-green-600 bg-green-50 text-green-800 ring-2 ring-green-600/20"
                      : "border-gray-300 bg-white text-gray-700 hover:border-green-400"
                  }`}
                >
                  <User className="h-5 w-5" />
                  Normal User
                </button>
                <button
                  type="button"
                  onClick={() => setRole("manager")}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                    role === "manager"
                      ? "border-green-600 bg-green-50 text-green-800 ring-2 ring-green-600/20"
                      : "border-gray-300 bg-white text-gray-700 hover:border-green-400"
                  }`}
                >
                  <Store className="h-5 w-5" />
                  Store Manager
                </button>
              </div>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700">
                Full name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className={inputClass}
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            {/* Photo URL */}
            <div>
              <label htmlFor="photo" className="mb-1.5 block text-sm font-medium text-gray-700">
                Photo URL
              </label>
              <input
                id="photo"
                type="url"
                value={photo}
                onChange={(e) => setPhoto(e.target.value)}
                placeholder="https://example.com/your-photo.jpg"
                className={inputClass}
              />
              {errors.photo && <p className="mt-1 text-xs text-red-600">{errors.photo}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-700"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
              )}

              <ul className="mt-3 space-y-1">
                {passwordRules.map((rule) => (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-2 text-xs ${
                      rule.ok ? "text-green-700" : "text-gray-500"
                    }`}
                  >
                    {rule.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    {rule.label}
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Register"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}