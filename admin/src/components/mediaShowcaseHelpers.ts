export interface MediaShowcaseProps {
  mediaType: "image" | "video";
  onMediaTypeChange: (type: "image" | "video") => void;
  images: string[];
  featuredImage?: string;
  onImagesChange: (images: string[], featuredImage: string) => void;
  video?: string;
  youtubeUrl?: string;
  videoThumbnail?: string;
  onVideoChange: (updates: { video?: string; youtubeUrl?: string; videoThumbnail?: string }) => void;
  title?: string;
}

export function isYouTubeUrl(url?: string): boolean {
  if (!url) return false;
  return /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/.test(url);
}

export function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export async function uploadMediaFiles(files: FileList): Promise<string[]> {
  const uploaded: string[] = [];
  for (const file of Array.from(files)) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (json.success && json.url) uploaded.push(json.url);
  }
  return uploaded;
}

export async function uploadSingleMediaFile(file: File): Promise<string | null> {
  try {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.success && data.url) {
      return data.url;
    }
    alert(data.error || "Upload failed");
    return null;
  } catch (err: any) {
    console.error("Upload error:", err);
    alert("Failed to upload file. Please check connection.");
    return null;
  }
}
