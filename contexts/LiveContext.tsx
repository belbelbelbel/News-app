import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from "react";

type LiveMode = "full" | "mini";

interface LiveContextValue {
  isLiveActive: boolean;
  mode: LiveMode;
  title: string;
  videoId: string | null;
  setVideoId: (id: string | null) => void;
  startLive: (title?: string) => void;
  minimizeLive: () => void;
  closeLive: () => void;
}

const LiveContext = createContext<LiveContextValue | undefined>(undefined);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [mode, setMode] = useState<LiveMode>("full");
  const [title, setTitle] = useState<string>("VOP News Live");
  const [videoId, setVideoId] = useState<string | null>(null);

  const startLive = useCallback((newTitle?: string) => {
    if (newTitle) setTitle(newTitle);
    setIsLiveActive(true);
    setMode("full");
  }, []);

  const minimizeLive = useCallback(() => {
    setMode((prev) => (prev === "full" ? "mini" : prev));
  }, []);

  const closeLive = useCallback(() => {
    setIsLiveActive(false);
    setVideoId(null);
  }, []);

  const value = useMemo<LiveContextValue>(
    () => ({
      isLiveActive,
      mode,
      title,
      videoId,
      setVideoId,
      startLive,
      minimizeLive,
      closeLive
    }),
    [isLiveActive, mode, title, videoId, startLive, minimizeLive, closeLive]
  );

  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLive() {
  const ctx = useContext(LiveContext);
  if (!ctx) {
    throw new Error("useLive must be used within a LiveProvider");
  }
  return ctx;
}


