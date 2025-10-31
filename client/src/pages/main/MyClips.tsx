import { useState } from "react";
import { ClipCard } from "../../components/ui/Card/ClipCard";
import type { Clips } from "../../hooks/jobs/clips";
import { FiSearch, FiFilter } from "react-icons/fi";

interface ClipsLibraryProps {
  clips: Clips[];
  jobs: any[];
}

export const ClipsLibrary = ({ clips, jobs }: ClipsLibraryProps) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"latest" | "oldest">("latest");

 const filteredClips = clips
  .filter((clip) => {
    const job = jobs.find((j) => j.id === clip.jobId);
    const jobTitle = job?.title?.toLowerCase() || "";
    const desc = clip.description.toLowerCase();
    const term = search.toLowerCase();

    return desc.includes(term) || jobTitle.includes(term);
  })
  .sort((a, b) =>
    filter === "latest"
      ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );


  return (
    <div className="min-h-screen px-1 sm:px-8 py-1">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
              Your Clips
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              Manage, enhance, and share all your AI-generated clips in one place.
            </p>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-3 mt-5 sm:mt-0">
            <div className="relative">
              <FiSearch className="absolute left-3 top-2.5 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Search clips..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 w-56 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none transition"
              />
            </div>

            <button
              onClick={() =>
                setFilter(filter === "latest" ? "oldest" : "latest")
              }
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
            >
              <FiFilter className="text-gray-500" />
              {filter === "latest" ? "Latest" : "Oldest"}
            </button>
          </div>
        </div>

        {/* Clips Grid */}
        {filteredClips.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">
            No clips found. Try creating one!
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredClips.map((clip) => (
              <ClipCard key={clip.clipId} clip={clip} jobs={jobs} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
