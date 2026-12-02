"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Camera,
  Check,
  Edit3,
  LoaderCircle,
  MapPin,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Image from "next/image";

type ProfileUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  address: string | null;
  role: string;
};

function initials(name: string | null, email: string | null) {
  const value = name?.trim() || email?.split("@")[0] || "";
  return (
    value
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

function displayValue(value: string | null | undefined, fallback = "Not added yet") {
  return value?.trim() ? value : fallback;
}

export function ProfileForm({ user }: { user: ProfileUser }) {
  const router = useRouter();
  const { update } = useSession();
  const fileInput = useRef<HTMLInputElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user.name ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [image, setImage] = useState(user.image);
  const [savedName, setSavedName] = useState(user.name ?? "");
  const [savedAddress, setSavedAddress] = useState(user.address ?? "");
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const completedDetails = [
    Boolean(savedName.trim()),
    Boolean(user.email),
    Boolean(savedAddress.trim()),
    Boolean(image),
  ].filter(Boolean).length;
  const profileCompletion = Math.round((completedDetails / 4) * 100);

  useEffect(() => {
    if (!isEditing) return;
    const frame = requestAnimationFrame(() => nameInput.current?.focus());
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !saving) closeEditor();
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleEscape);
    };
    // closeEditor is intentionally stable for this modal lifecycle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing, saving]);

  function openEditor() {
    setName(savedName);
    setAddress(savedAddress);
    setIsEditing(true);
  }

  function closeEditor() {
    if (saving) return;
    setName(savedName);
    setAddress(savedAddress);
    setIsEditing(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), address: address.trim() }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not save your profile.");

      setSavedName(name.trim());
      setSavedAddress(address.trim());
      await update();
      router.refresh();
      setIsEditing(false);
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile images must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("image", file);
      const response = await fetch("/api/profile/image", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as { image?: unknown; error?: string };
      if (!response.ok || typeof result.image !== "string") {
        throw new Error(result.error ?? "Could not upload your profile image.");
      }

      setImage(result.image);
      await update({ image: result.image });
      router.refresh();
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload your profile image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function handleModalKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") closeEditor();
  }

  return (
    <>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(17rem,0.78fr)_minmax(0,1.5fr)]">
        {/* Profile overview */}
        <div className="space-y-5">
          <section className="overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-sm">
            <div className="relative h-28 bg-linear-to-br from-primary/30 via-primary/10 to-secondary/25">
              <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full bg-secondary/20 blur-3xl" />
            </div>
            <div className="px-5 pb-6 sm:px-6">
              <div className="-mt-12 flex items-end justify-between gap-3">
                <div className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-base-100 bg-primary/10 text-2xl font-black text-primary shadow-lg">
                  {image ? (
                    <Image
                      src={image}
                      alt={`${savedName || "Your"} profile`}
                      width={96}
                      height={96}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials(savedName, user.email)
                  )}
                  {uploading && (
                    <span className="absolute inset-0 grid place-items-center bg-base-content/45 text-base-100">
                      <LoaderCircle className="animate-spin" size={27} />
                    </span>
                  )}
                </div>
                <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                  <UserRound size={14} /> Personal profile
                </span>
              </div>

              <h2 className="mt-4 wrap-break-word text-xl font-black">
                {displayValue(savedName, "Your profile")}
              </h2>
              <p className="mt-1 break-all text-sm text-base-content/55">
                {displayValue(user.email, "No email address")}
              </p>

              <div className="mt-5 rounded-2xl border border-base-300 bg-base-200/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold">Profile completeness</p>
                  <span className="text-sm font-black text-primary">{profileCompletion}%</span>
                </div>
                <progress
                  className="progress progress-primary mt-3 h-2 w-full"
                  value={profileCompletion}
                  max={100}
                  aria-label={`Profile ${profileCompletion}% complete`}
                />
                <p className="mt-2 text-xs leading-5 text-base-content/55">
                  {profileCompletion === 100
                    ? "Your key account details are all set."
                    : "Add your remaining details to complete your profile."}
                </p>
              </div>

              <input
                ref={fileInput}
                className="sr-only"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label="Choose a profile image"
                disabled={uploading}
                onChange={(event) => void uploadImage(event)}
              />
              <button
                type="button"
                className="btn mt-5 w-full gap-2"
                disabled={uploading}
                onClick={() => fileInput.current?.click()}
              >
                {uploading ? <LoaderCircle className="animate-spin" size={16} /> : <Camera size={16} />}
                {uploading ? "Uploading…" : image ? "Change profile photo" : "Add a profile photo"}
              </button>
              <p className="mt-3 text-center text-xs leading-5 text-base-content/45">
                JPG, PNG or WebP · up to 5 MB
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck size={19} />
              </span>
              <div>
                <h3 className="font-bold">Account details</h3>
                <p className="text-xs text-base-content/50">Your TicketFlow account information</p>
              </div>
            </div>
            <div className="mt-4 divide-y divide-base-300 text-sm">
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-base-content/55">Account type</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold capitalize text-primary">
                  {user.role.toLowerCase()}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 py-3">
                <span className="text-base-content/55">Email</span>
                <span className="max-w-[65%] break-all text-right font-semibold">
                  {displayValue(user.email, "Not set")}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Read-only profile details */}
        <section className="rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-base-300 pb-5">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <UserRound size={20} />
              </span>
              <div>
                <h2 className="text-lg font-black">Personal information</h2>
                <p className="mt-1 text-sm leading-6 text-base-content/55">
                  Your profile information currently saved in TicketFlow.
                </p>
              </div>
            </div>
            <button type="button" onClick={openEditor} className="btn btn-primary btn-sm gap-2">
              <Edit3 size={15} /> Edit Profile
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-base-300 bg-base-200/35 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-base-content/45">
                <UserRound size={15} /> Full name
              </div>
              <p className="mt-3 wrap-break-word text-base font-bold">
                {displayValue(savedName)}
              </p>
            </div>
            <div className="rounded-2xl border border-base-300 bg-base-200/35 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-base-content/45">
                <Mail size={15} /> Email address
              </div>
              <p className="mt-3 break-all text-base font-bold">
                {displayValue(user.email)}
              </p>
              <p className="mt-1 text-xs text-base-content/45">Email cannot be changed here</p>
            </div>
            <div className="rounded-2xl border border-base-300 bg-base-200/35 p-4 sm:p-5 sm:col-span-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-base-content/45">
                <MapPin size={15} /> Address
              </div>
              <p className="mt-3 whitespace-pre-wrap wrap-break-word text-base font-bold">
                {displayValue(savedAddress)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
            <div>
              <p className="text-sm font-bold">Keep your profile up to date</p>
              <p className="mt-1 text-xs leading-5 text-base-content/55">
                Update your name or address whenever your details change.
              </p>
            </div>
            <button type="button" onClick={openEditor} className="btn btn-info btn-sm gap-2">
              <Edit3 size={15} /> Edit details
            </button>
          </div>
        </section>
      </div>

      {/* Edit profile modal */}
      {isEditing && (
        <div
          className="profile-modal-backdrop fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-slate-950/55 p-3 backdrop-blur-md sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditor();
          }}
          onKeyDown={handleModalKeyDown}
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            className="profile-modal-panel my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-2xl"
          >
            <div className="relative overflow-hidden border-b border-base-300 bg-linear-to-r from-primary/10 via-base-100 to-secondary/10 px-5 py-5 sm:px-7 sm:py-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Edit3 size={20} />
                  </span>
                  <div>
                    <h2 id="edit-profile-title" className="text-xl font-black">Edit your profile</h2>
                    <p className="mt-1 text-sm text-base-content/55">
                      Make changes to your personal information.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={saving}
                  className="btn btn-circle btn-ghost btn-sm shrink-0"
                  aria-label="Close edit profile dialog"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <form onSubmit={saveProfile} className="p-5 sm:p-7">
              <label className="form-control gap-2">
                <span className="label-text font-semibold">Full name</span>
                <input
                  ref={nameInput}
                  className="input input-bordered w-full focus:border-primary focus:outline-none"
                  type="text"
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                />
              </label>

              <label className="form-control mt-5 gap-2">
                <span className="label-text font-semibold">Email address</span>
                <input
                  className="input input-bordered w-full bg-base-200/60 opacity-75"
                  type="email"
                  value={user.email ?? ""}
                  readOnly
                  aria-describedby="profile-email-help"
                />
                <span id="profile-email-help" className="label-text-alt text-base-content/45">
                  Your sign-in email is read-only.
                </span>
              </label>

              <label className="form-control mt-5 gap-2">
                <span className="label-text font-semibold">Address</span>
                <textarea
                  className="textarea textarea-bordered min-h-32 w-full resize-y focus:border-primary focus:outline-none"
                  name="address"
                  autoComplete="street-address"
                  maxLength={250}
                  placeholder="Add your city, area, and street"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                />
                <span className="label-text-alt text-right text-base-content/45">
                  {address.length}/250 characters
                </span>
              </label>

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-base-300 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeEditor}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary gap-2" disabled={saving}>
                  {saving ? (
                    <LoaderCircle className="animate-spin" size={17} />
                  ) : (
                    <><Save size={17} /><Check size={15} /></>
                  )}
                  {saving ? "Saving changes…" : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <style jsx>{`
        .profile-modal-backdrop {
          animation: profileFadeIn 180ms ease-out both;
        }
        .profile-modal-panel {
          animation: profileModalIn 240ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
          transform-origin: center;
        }
        @keyframes profileFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes profileModalIn {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .profile-modal-backdrop,
          .profile-modal-panel { animation: none; }
        }
      `}</style>
    </>
  );
}
