
import { cookies } from "next/headers";

const en = {
  "nav.find": "Find medicine",
  "nav.login": "Log in",
  "nav.signup": "Sign up",
  "nav.logout": "Log out",
  "nav.skip": "Skip to content",
  "home.title": "Find medicine near you",
  "home.sub": "See which nearby pharmacies have your medicine in stock before you travel.",
  "home.cta": "Search now",
  "auth.name": "Full name",
  "auth.phone": "Mobile number",
  "auth.email": "Email (optional)",
  "auth.password": "Password",
  "auth.login_label": "Phone or email",
  "auth.iam": "I am a",
  "auth.customer": "customer",
  "auth.owner": "pharmacy owner",
  "auth.register_btn": "Create account",
  "auth.login_btn": "Log in",

  "search.title": "Find medicine",
  "search.placeholder": "Medicine name (English or Bangla)",
  "search.button": "Search",
  "search.locate": "Use my location",
  "search.radius": "Distance (km)",
  "search.none": "No pharmacy found. Try a bigger distance.",
  "search.found": "results",
  "search.qty": "In stock",
  "search.price": "Price",
  "search.away": "km away",
  "search.subscribe": "Subscribe",
  "search.call": "Call",
  "search.locating": "Could not get your location. Search without it or allow location in your browser.",
  "search.map": "Show map",

  "status.available": "Available",
  "status.low": "Low stock",
  "status.out": "Out of stock",

  "sub.title": "Monthly plan at",
  "sub.price": "BDT 99 per month",
  "sub.benefits": "Save your regular medicines once. The pharmacy keeps them ready and sends you a refill reminder every month. Earn 1 point for every BDT 100 you spend there. 50 points = BDT 50 off.",
  "sub.consent": "I agree that this pharmacy can see my regular medicine list. I can cancel and delete it any time.",

  "pay.method": "Payment method",
  "pay.trx": "Transaction ID",
  "pay.submit": "Send payment",
  "pay.card": "Pay by card (test mode)",
  "pay.saved": "Payment saved. It becomes active after Medlive confirms it.",

  "acct.title": "My account",
  "acct.plans": "My plans",
  "acct.points": "Points",
  "acct.expires": "Valid until",
  "acct.regular": "Regular medicines",
  "acct.medicine": "Medicine name",
  "acct.qty": "Quantity",
  "acct.add": "Add another",
  "acct.save": "Save",
  "acct.saved": "Saved",
  "acct.cancel": "Cancel plan",
  "acct.renew": "Renew",
  "acct.history": "Points history",
  "acct.empty": "No plan yet. Search for a medicine and subscribe to a pharmacy.",
  "acct.expired": "Expired",
  "acct.reminders": "Reminders",
};

const bn = {
  "nav.find": "ওষুধ খুঁজুন",
  "nav.login": "লগইন",
  "nav.signup": "সাইন আপ",
  "nav.logout": "লগআউট",
  "nav.skip": "মূল অংশে যান",
  "home.title": "আপনার কাছের ওষুধ খুঁজুন",
  "home.sub": "যাওয়ার আগেই দেখুন কাছের কোন ফার্মেসিতে আপনার ওষুধ আছে।",
  "home.cta": "এখনই খুঁজুন",
  "auth.name": "পুরো নাম",
  "auth.phone": "মোবাইল নম্বর",
  "auth.email": "ইমেইল (ঐচ্ছিক)",
  "auth.password": "পাসওয়ার্ড",
  "auth.login_label": "ফোন বা ইমেইল",
  "auth.iam": "আমি",
  "auth.customer": "গ্রাহক",
  "auth.owner": "ফার্মেসি মালিক",
  "auth.register_btn": "অ্যাকাউন্ট খুলুন",
  "auth.login_btn": "লগইন করুন",

  "search.title": "ওষুধ খুঁজুন",
  "search.placeholder": "ওষুধের নাম (ইংরেজি বা বাংলা)",
  "search.button": "খুঁজুন",
  "search.locate": "আমার অবস্থান ব্যবহার করুন",
  "search.radius": "দূরত্ব (কিমি)",
  "search.none": "কোনো ফার্মেসি পাওয়া যায়নি। দূরত্ব বাড়িয়ে দেখুন।",
  "search.found": "টি ফলাফল",
  "search.qty": "মজুদ",
  "search.price": "দাম",
  "search.away": "কিমি দূরে",
  "search.subscribe": "সাবস্ক্রাইব",
  "search.call": "কল করুন",
  "search.locating": "আপনার অবস্থান পাওয়া যায়নি। অবস্থান ছাড়াই খুঁজুন অথবা ব্রাউজারে অবস্থান চালু করুন।",
  "search.map": "মানচিত্র দেখুন",

  "status.available": "পাওয়া যাচ্ছে",
  "status.low": "অল্প আছে",
  "status.out": "নেই",

  "sub.title": "মাসিক প্ল্যান:",
  "sub.price": "প্রতি মাসে ৯৯ টাকা",
  "sub.benefits": "আপনার নিয়মিত ওষুধের তালিকা একবার সংরক্ষণ করুন। ফার্মেসি ওষুধগুলো প্রস্তুত রাখবে এবং প্রতি মাসে রিফিলের রিমাইন্ডার পাঠাবে। সেখানে প্রতি ১০০ টাকায় ১ পয়েন্ট পাবেন। ৫০ পয়েন্ট = ৫০ টাকা ছাড়।",
  "sub.consent": "আমি সম্মতি দিচ্ছি যে এই ফার্মেসি আমার নিয়মিত ওষুধের তালিকা দেখতে পারবে। আমি যেকোনো সময় বাতিল করে তালিকা মুছে ফেলতে পারব।",

  "pay.method": "পেমেন্ট পদ্ধতি",
  "pay.trx": "ট্রান্সঅ্যাকশন আইডি",
  "pay.submit": "পেমেন্ট জমা দিন",
  "pay.card": "কার্ডে পেমেন্ট (টেস্ট মোড)",
  "pay.saved": "পেমেন্ট জমা হয়েছে। Medlive নিশ্চিত করলে চালু হবে।",

  "acct.title": "আমার অ্যাকাউন্ট",
  "acct.plans": "আমার প্ল্যান",
  "acct.points": "পয়েন্ট",
  "acct.expires": "মেয়াদ",
  "acct.regular": "নিয়মিত ওষুধ",
  "acct.medicine": "ওষুধের নাম",
  "acct.qty": "পরিমাণ",
  "acct.add": "আরেকটি যোগ করুন",
  "acct.save": "সংরক্ষণ করুন",
  "acct.saved": "সংরক্ষিত হয়েছে",
  "acct.cancel": "প্ল্যান বাতিল করুন",
  "acct.renew": "নবায়ন করুন",
  "acct.history": "পয়েন্টের হিসাব",
  "acct.empty": "এখনো কোনো প্ল্যান নেই। ওষুধ খুঁজে একটি ফার্মেসিতে সাবস্ক্রাইব করুন।",
  "acct.expired": "মেয়াদ শেষ",
  "acct.reminders": "রিমাইন্ডার",
};

// Customer pages default to Bangla
export async function getLang() {
  const v = (await cookies()).get("lang")?.value;
  return v === "en" ? "en" : "bn";
}

// Plain object. Missing Bangla keys fall back to English.
export async function getDict(lang) {
  const l = lang || (await getLang());
  return l === "bn" ? { ...en, ...bn } : en;
}
