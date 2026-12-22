"use client";

import { useState, FormEvent } from "react";
import { getErrorMessage } from "@/lib/api";
import { Alert, Spinner, inputClasses, labelClasses, primaryButton } from "./ui";

interface Package {
  _id: string;
  name: string;
}

export interface MemberFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  emergencyContact: string;
  packageId: string;
  status: string;
}

interface MemberFormProps {
  initialData?: Partial<MemberFormData>;
  onSubmit: (data: MemberFormData) => Promise<void> | void;
  packages: Package[];
}

type Errors = Partial<Record<keyof MemberFormData, string>>;

export default function MemberForm({ initialData, onSubmit, packages }: MemberFormProps) {
  const isEdit = !!initialData;
  const [formData, setFormData] = useState<MemberFormData>({
    name: initialData?.name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    address: initialData?.address || "",
    emergencyContact: initialData?.emergencyContact || "",
    packageId: initialData?.packageId || "",
    status: initialData?.status || "active",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  function validate(): Errors {
    const newErrors: Errors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Invalid email format";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone is required";
    } else if (!/^\+?\d{10,15}$/.test(formData.phone.replace(/[\s\-().]/g, ""))) {
      newErrors.phone = "Enter a valid phone number (10 to 15 digits)";
    }
    if (!formData.emergencyContact.trim())
      newErrors.emergencyContact = "Emergency contact is required";
    if (!formData.packageId) newErrors.packageId = "Package is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";

    return newErrors;
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof MemberFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");

    const newErrors = validate();
    setErrors(newErrors);
    const firstInvalid = Object.keys(newErrors)[0];
    if (firstInvalid) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  /** Shared props that tie a control to its label, value and error message. */
  function field(name: keyof MemberFormData) {
    return {
      id: name,
      name,
      value: formData[name],
      onChange: handleChange,
      className: inputClasses,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    };
  }

  function renderError(name: keyof MemberFormData) {
    if (!errors[name]) return null;
    return (
      <p id={`${name}-error`} className="mt-1 text-xs text-red-400">
        {errors[name]}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {submitError && <Alert tone="error">{submitError}</Alert>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className={labelClasses}>
            Full Name
          </label>
          <input {...field("name")} type="text" placeholder="Enter full name" />
          {renderError("name")}
        </div>

        <div>
          <label htmlFor="email" className={labelClasses}>
            Email
          </label>
          <input
            {...field("email")}
            type="email"
            placeholder="Enter email address"
            disabled={isEdit}
          />
          {isEdit && (
            <p className="mt-1 text-xs text-gray-400">
              The email is the member&apos;s login and cannot be changed.
            </p>
          )}
          {renderError("email")}
        </div>

        <div>
          <label htmlFor="phone" className={labelClasses}>
            Phone
          </label>
          <input {...field("phone")} type="tel" placeholder="Enter phone number" />
          {renderError("phone")}
        </div>

        <div>
          <label htmlFor="emergencyContact" className={labelClasses}>
            Emergency Contact
          </label>
          <input {...field("emergencyContact")} type="text" placeholder="Name and phone number" />
          {renderError("emergencyContact")}
        </div>

        <div>
          <label htmlFor="packageId" className={labelClasses}>
            Package
          </label>
          <select {...field("packageId")}>
            <option value="">Select a package</option>
            {packages.map((pkg) => (
              <option key={pkg._id} value={pkg._id}>
                {pkg.name}
              </option>
            ))}
          </select>
          {packages.length === 0 && (
            <p className="mt-1 text-xs text-yellow-400">
              No packages yet. Create one on the Packages page first.
            </p>
          )}
          {renderError("packageId")}
        </div>

        <div>
          <label htmlFor="status" className={labelClasses}>
            Status
          </label>
          <select {...field("status")}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="address" className={labelClasses}>
          Address
        </label>
        <textarea {...field("address")} placeholder="Enter full address" rows={3} />
        {renderError("address")}
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className={primaryButton}>
          {loading && <Spinner />}
          {isEdit ? "Update Member" : "Add Member"}
        </button>
      </div>
    </form>
  );
}
