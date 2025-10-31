import type React from "react";
import { useState } from "react";
import { useAuthHooks } from "../hooks/Auth";
import { Sidebar } from "../components/ui/Sidebar";
import { Dashboard } from "./main/Dashboard";
import { Library } from "./main/Library";
import { TemplateEditor } from "./main/Templates";
import { useJobs } from "../hooks/jobs/jobs";
import { useClips } from "../hooks/jobs/clips";
import { statusOrder } from "../types/jobs";
import { useJobsStates } from "../hooks/jobs/jobhooks";
import { useActiveJobsHooks } from "../hooks/jobs/acivejobshooks";
import type { JobStatus } from "../types/jobcard";
import { useJobCardHooks } from "../hooks/jobs/jobcard";
import { ClipsLibrary } from "./main/MyClips";

export const Main: React.FC = () => {
  const { viewportChecker, isMobile } = useAuthHooks();
  const { activeTab, setActiveTab, unfinishedJobs, setUnfinishedJobs } =
    useJobsStates();
  const {
    youtubeUrl,
    setYoutubeUrl,
    videoFile,
    setVideoFile,
    uploadedVideo,
    setUploadedVideo,
    aiInstructions,
    setAiInstructions,
    contentRights,
    setContentRights,
    uploading,
    setUploading,
    clipLengthMin,
    setClipLengthMin,
    clipLengthMax,
    setClipLengthMax,
    clipsPerVideo,
    setClipsPerVideo,
    variationsPerClip,
    setVariationsPerClip,
  } = useActiveJobsHooks();

  const {
    isDeleting,
    setIsDeleting,
    isStarting,
    setIsStarting,
    showConfirm,
    setShowConfirm,
    showDeleteConfirm,
    setShowDeleteConfirm,
  } = useJobCardHooks();

  const [activePage, setActivePage] = useState("Dashboard");

  const {
    data: jobs,
    isLoading: jobsIsLoading,
    isError: jobsIsError,
    refetch: jobsRefetch,
  } = useJobs();
  const {
    data: clips,
    isLoading: clipsIsLoading,
    isError: clipsIsError,
    refetch: clipsRefetch,
  } = useClips();

  if (jobsIsLoading) {
    console.log("fetching jobs");
  }
  if (jobsIsError) {
    console.error("error fetching jobs");
  }

  if (clipsIsLoading) {
    console.log("fetching clips");
  }
  if (clipsIsError) {
    console.error("error fetching clips");
  }

  const sortedJobs = jobs.sort(
    (a, b) =>
      statusOrder[a.status as JobStatus] - statusOrder[b.status as JobStatus]
  );

  viewportChecker();

  const renderContent = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <Dashboard
            isMobile={isMobile}
            jobs={sortedJobs as any[]}
            refetch={jobsRefetch}
            clips={clips}
            clipsRefetch={clipsRefetch}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            unfinishedJobs={unfinishedJobs}
            setUnfinishedJobs={setUnfinishedJobs}
            youtubeUrl={youtubeUrl}
            setYoutubeUrl={setYoutubeUrl}
            videoFile={videoFile}
            setVideoFile={setVideoFile}
            uploadedVideo={uploadedVideo}
            setUploadedVideo={setUploadedVideo}
            uploading={uploading}
            setUploading={setUploading}
            contentRights={contentRights}
            setContentRights={setContentRights}
            clipLengthMin={clipLengthMin}
            setClipLengthMin={setClipLengthMin}
            clipLengthMax={clipLengthMax}
            setClipLengthMax={setClipLengthMax}
            clipsPerVideo={clipsPerVideo}
            setClipsPerVideo={setClipsPerVideo}
            variationsPerClip={variationsPerClip}
            setVariationsPerClip={setVariationsPerClip}
            aiInstructions={aiInstructions}
            setAiInstructions={setAiInstructions}
            isStarting={isStarting}
            setIsStarting={setIsStarting}
            isDeleting={isDeleting}
            setIsDeleting={setIsDeleting}
            showConfirm={showConfirm}
            setShowConfirm={setShowConfirm}
            showDeleteConfirm={showDeleteConfirm}
            setShowDeleteConfirm={setShowDeleteConfirm}
          />
        );

      case "Library":
        return <ClipsLibrary clips={clips} jobs={jobs}/>;

      case "Templates":
        return <TemplateEditor isMobile={isMobile} />;
      case "Analytics":
        return <Library isMobile={isMobile} />;

      case "Settings":
        return (
          <div className="p-6 text-gray-700">
            <h2 className="text-lg font-semibold mb-2">Settings</h2>
            <p className="text-sm text-gray-500">
              Manage your preferences and account details.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
};
