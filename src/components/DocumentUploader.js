"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { resizeImage } from "@/lib/image";

const KINDS = [
  ["drug_license", "Drug licence (required)"],
  ["trade_license", "Trade licence (required)"],
  ["other", "Other document (optional)"],
];

export default function DocumentUploader({ docs }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(e) {
    e.preventDefault();
    setMsg("");
    const form = e.target;
    const fd = new FormData(form);
    const file = fd.get("file");
    if (!file || !file.size) return setMsg("Choose a file");
    if (file.type.startsWith("image/")) {
      // shrink phone photos so they stay under the upload limit
      const blob = await resizeImage(file);
      fd.set("file", blob, file.name.replace(/\.\w+$/, "") + ".jpg");
    } else if (file.size > 3.5 * 1024 * 1024) {
      return setMsg("The file is too big. Maximum is 3.5 MB.");
    }
    setBusy(true);
    const res = await fetch("/api/pharmacy/documents", { method: "POST", body: fd });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setMsg(data.error);
    form.reset();
    setMsg("Uploaded");
    router.refresh();
  }

  return (
    <div>
      <ul className="mb-4">
        {KINDS.map(([kind, label]) => {
          const mine = docs.filter((d) => d.kind === kind);
          return (
            <li key={kind} className="card mb-2">
              <strong>{label}</strong>
              {mine.length === 0 ? <p>Not uploaded yet.</p> : mine.map((d) => (
                <p key={d.id}>
                  <a href={`/api/pharmacy/documents/${d.id}`} target="_blank" rel="noreferrer">{d.file_name}</a> ({Math.round(d.size / 1024)} KB, {d.at})
                </p>
              ))}
            </li>
          );
        })}
      </ul>

      <form onSubmit={upload} className="card">
        <label htmlFor="kind" className="label">Document type <span className="req">*</span></label>
        <select id="kind" name="kind" className="input mb-3" required>
          {KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <label htmlFor="file" className="label">File (PDF, JPG or PNG) <span className="req">*</span></label>
        <input id="file" name="file" type="file" accept="application/pdf,image/jpeg,image/png" className="input mb-3" required />
        {msg && <p role="status" className="mb-2">{msg}</p>}
        <button className="btn" disabled={busy}>Upload</button>
      </form>
    </div>
  );
}