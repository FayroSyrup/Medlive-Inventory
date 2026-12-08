"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { resizeImage } from "@/lib/image";
import { getPosition } from "@/lib/geo";

export default function RequestForm() {
    const router = useRouter();
    const [photo, setPhoto] = useState(null); // File or Blob
    const preview = useMemo(() => {
        if (!photo) return "";
        return URL.createObjectURL(photo);
    }, [photo]);

    useEffect(() => {
        if (!preview) return;
        return () => URL.revokeObjectURL(preview);
    }, [preview]);
    const [note, setNote] = useState("");
    const [msg, setMsg] = useState("");
    const [cam, setCam] = useState(false);
    const [busy, setBusy] = useState(false);
    const videoRef = useRef(null);
    const streamRef = useRef(null);



    // connect the camera stream to the video tag when it appears
    useEffect(() => {
        if (cam && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
            videoRef.current.play().catch(() => { });
        }
    }, [cam]);

    // switch the camera off when the page is closed
    useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

    async function openCamera() {
        setMsg("");
        try {
            streamRef.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            setCam(true);
        } catch {
            setMsg("The camera is not available. Allow camera access in your browser, or choose a photo from your files.");
        }
    }
    function closeCamera() {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setCam(false);
    }
    function snap() {
        const v = videoRef.current;
        const c = document.createElement("canvas");
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        c.getContext("2d").drawImage(v, 0, 0);
        c.toBlob((b) => {
            if (b) setPhoto(b);
            closeCamera();
        }, "image/jpeg", 0.85);
    }

    async function submit(e) {
        e.preventDefault();
        setMsg("");
        if (!photo && !note.trim()) return setMsg("Add a photo or write the medicine name.");
        setBusy(true);
        const pos = await getPosition();
        if (!pos) {
            setBusy(false);
            return setMsg("We need your location to find pharmacies near you. Please allow location.");
        }
        const fd = new FormData();
        fd.set("note", note);
        fd.set("lat", pos.lat);
        fd.set("lng", pos.lng);
        if (photo) fd.set("photo", await resizeImage(photo, 1280, 0.8), "medicine.jpg");
        const res = await fetch("/api/requests", { method: "POST", body: fd });
        const data = await res.json();
        setBusy(false);
        if (!res.ok) return setMsg(data.error);
        setPhoto(null);
        setNote("");
        setMsg("Sent. Pharmacies within 10 km can see it now. Come back to see their replies.");
        router.refresh();
    }

    return (
        <form onSubmit={submit} className="card mb-6">
            <p className="hint mb-3">
                Pharmacies within 10 km can see your photo and note, but not your name or phone. Do not photograph a prescription with personal details.
                You can delete the request at any time.
            </p>

            <p className="label">Photo of the medicine (optional)</p>
            {cam ? (
                <div className="mb-3">
                    <video ref={videoRef} playsInline muted style={{ width: "100%", maxWidth: "28rem", borderRadius: "0.75rem", background: "#000" }} />
                    <div className="flex gap-2 mt-2">
                        <button type="button" className="btn" onClick={snap}>Take photo</button>
                        <button type="button" className="btn btn-light" onClick={closeCamera}>Close camera</button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-wrap gap-2 mb-3">
                    <button type="button" className="btn btn-light" onClick={openCamera}>Open camera</button>
                    <label className="btn btn-light" style={{ cursor: "pointer" }}>
                        Choose a photo
                        <input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && setPhoto(e.target.files[0])} />
                    </label>
                </div>
            )}
            {preview && (
                <div className="mb-3">
                    <img src={preview} alt="Chosen medicine" className="thumb" />
                    <button type="button" className="btn btn-light mt-2" onClick={() => setPhoto(null)}>Remove photo</button>
                </div>
            )}

            <label htmlFor="note" className="label">Medicine name (optional if you added a photo)</label>
            <input id="note" className="input mb-3" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />

            {msg && <p role="status" className="mb-3">{msg}</p>}
            <button className="btn" disabled={busy}>Ask nearby pharmacies</button>
        </form>
    );
}