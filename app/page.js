"use client";
import { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";

export default function HomePage() {
  const [formData, setFormData] = useState({ name: "", email: "", feedback: "" });
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("feedbacks");
    if (stored) {
      setFeedbacks(JSON.parse(stored));
    } else {
      fetch("/api/feedback")
        .then((res) => res.json())
        .then((data) => setFeedbacks(data));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("feedbacks", JSON.stringify(feedbacks));
  }, [feedbacks]);

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.feedback) {
      toast.error("All fields are required!");
      return;
    }
    if (!validateEmail(formData.email)) {
      toast.error("Please enter a valid email!");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setFeedbacks((prev) => [data.feedback, ...prev]);
        setFormData({ name: "", email: "", feedback: "" });
        toast.success("Feedback submitted successfully!");
      } else {
        toast.error(data.error || "Something went wrong!");
      }
    } catch (err) {
      toast.error("Server error. Please try again!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center p-6 bg-gray-50">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Mini Feedback App</h1>

      <Toaster position="top-right" reverseOrder={false} />

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white shadow-lg rounded-xl p-6 space-y-5 hover:shadow-2xl transition-shadow duration-300"
      >
        <input
          type="text"
          placeholder="Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition"
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition"
          required
        />
        <textarea
          placeholder="Your feedback"
          value={formData.feedback}
          onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none transition"
          rows={4}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-300 disabled:opacity-50 font-semibold"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>

      <div className="w-full max-w-2xl mt-12 grid gap-6 sm:grid-cols-1 md:grid-cols-2">
        {feedbacks.length === 0 ? (
          <p className="text-gray-500 col-span-full text-center">
            No feedback submitted yet.
          </p>
        ) : (
          feedbacks.map((fb) => (
            <div
              key={fb.id}
              className="bg-white p-5 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300"
            >
              <p className="font-bold text-gray-800">
                {fb.name} <span className="text-gray-500 text-sm">({fb.email})</span>
              </p>
              <p className="text-gray-700 mt-2">{fb.feedback}</p>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
