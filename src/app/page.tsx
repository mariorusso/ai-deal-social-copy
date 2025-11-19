"use client";

import { useState } from "react";

type Result = {
  title: string;
  description: string;
  caption: string;
  hashtags: string;
};

export default function HomePage() {
  const [restaurantName, setRestaurantName] = useState("");
  const [dealDetails, setDealDetails] = useState("");
  const [tone, setTone] = useState("Casual");
  const [channel, setChannel] = useState("Instagram");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          restaurantName,
          dealDetails,
          tone,
          channel
        })
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to generate copy.");
      }

      const data = await res.json();
      setResult(data.result as Result);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold">
              AI Deal & Social Copy Assistant
            </h1>
            <p className="text-xs text-slate-500">
              Generate titles, descriptions and captions for restaurant deals.
            </p>
          </div>
          <span className="text-xs text-slate-400">
            by <a href="https://russomario.com">Mario Russo</a>
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <section className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Restaurant name
              </label>
              <input
                type="text"
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                placeholder="e.g. Riverside Burgers"
                className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Deal details
              </label>
              <textarea
                value={dealDetails}
                onChange={(e) => setDealDetails(e.target.value)}
                placeholder="e.g. 2-for-1 cheeseburgers on Mondays after 5pm, includes fries."
                rows={4}
                className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Tone
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500"
                >
                  <option>Casual</option>
                  <option>Fun</option>
                  <option>Professional</option>
                  <option>High-converting</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Channel
                </label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-slate-500"
                >
                  <option>Instagram</option>
                  <option>Website</option>
                  <option>Email</option>
                  <option>Facebook</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-md bg-slate-900 text-white text-sm px-4 py-2 font-medium disabled:opacity-60"
            >
              {loading ? "Generating..." : "Generate copy"}
            </button>

            {error && (
              <p className="text-xs text-red-600 mt-2">
                {error}
              </p>
            )}
          </form>
        </section>

        {result && (
          <section className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-700 mb-1">
                Deal Title
              </h2>
              <p className="text-sm">{result.title}</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-700 mb-1">
                Website Description
              </h2>
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {result.description}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-700 mb-1">
                Social Caption
              </h2>
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {result.caption}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-700 mb-1">
                Hashtags
              </h2>
              <p className="text-sm text-slate-700">
                {result.hashtags}
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
