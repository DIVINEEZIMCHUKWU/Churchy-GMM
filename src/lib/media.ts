export interface ParsedMediaSource {
  kind: 'audio' | 'video' | 'gdrive' | 'youtube' | 'vimeo' | 'external' | 'placeholder' | 'none';
  playableUrl: string;
  embedUrl?: string;
  directDownloadUrl?: string;
  isGoogleDrive: boolean;
  isPlayable: boolean;
}

export function extractGoogleDriveId(rawUrl?: string): string | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;
  const match = url.match(
    /(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([a-zA-Z0-9_-]{10,})/i
  );
  return match ? match[1] : null;
}

export function resolveImageUrl(rawUrl?: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  const driveId = extractGoogleDriveId(url);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`;
  }
  return url;
}

export function extractYouTubeEmbedUrl(rawUrl?: string): string | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;

  if (/youtube\.com\/embed\//i.test(url)) {
    return url;
  }

  const watchMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{6,})/i);
  if (watchMatch) {
    return `https://www.youtube.com/embed/${watchMatch[1]}`;
  }

  return null;
}

export function extractVimeoEmbedUrl(rawUrl?: string): string | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;
  if (/player\.vimeo\.com\/video\//i.test(url)) return url;
  const match = url.match(/vimeo\.com\/(\d+)/i);
  return match ? `https://player.vimeo.com/video/${match[1]}` : null;
}

export function parseMediaSource(rawUrl?: string, category?: string): ParsedMediaSource {
  const url = (rawUrl || '').trim();
  if (!url) {
    return { kind: 'none', playableUrl: '', isGoogleDrive: false, isPlayable: false };
  }

  if (url.startsWith('#')) {
    return { kind: 'placeholder', playableUrl: url, isGoogleDrive: false, isPlayable: false };
  }

  const driveId = extractGoogleDriveId(url);
  if (driveId) {
    return {
      kind: 'gdrive',
      playableUrl: url,
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${driveId}`,
      isGoogleDrive: true,
      isPlayable: true,
    };
  }

  const ytEmbed = extractYouTubeEmbedUrl(url);
  if (ytEmbed) {
    return {
      kind: 'youtube',
      playableUrl: url,
      embedUrl: ytEmbed,
      directDownloadUrl: url,
      isGoogleDrive: false,
      isPlayable: true,
    };
  }

  const vimeoEmbed = extractVimeoEmbedUrl(url);
  if (vimeoEmbed) {
    return {
      kind: 'vimeo',
      playableUrl: url,
      embedUrl: vimeoEmbed,
      directDownloadUrl: url,
      isGoogleDrive: false,
      isPlayable: true,
    };
  }

  const isDirectHttpOrData =
    url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/');

  if (
    url.startsWith('data:audio/') ||
    /\.(mp3|wav|ogg|m4a|aac|flac)($|\?)/i.test(url) ||
    (category === 'Audio Sermon' && isDirectHttpOrData)
  ) {
    return {
      kind: 'audio',
      playableUrl: url,
      directDownloadUrl: url,
      isGoogleDrive: false,
      isPlayable: true,
    };
  }

  if (
    url.startsWith('data:video/') ||
    /\.(mp4|webm|mov|m4v|ogv)($|\?)/i.test(url) ||
    (category === 'Video Message' && isDirectHttpOrData)
  ) {
    return {
      kind: 'video',
      playableUrl: url,
      directDownloadUrl: url,
      isGoogleDrive: false,
      isPlayable: true,
    };
  }

  return {
    kind: 'external',
    playableUrl: url,
    directDownloadUrl: url,
    isGoogleDrive: false,
    isPlayable: false,
  };
}

export function triggerMaterialDownload(
  rawUrl: string | undefined,
  title: string,
  fileType: string,
  fallbackText: string
): void {
  const url = (rawUrl || '').trim();
  const safeBase = (title || 'GGMI_Material').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const ext = (fileType || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';

  const anchor = document.createElement('a');
  anchor.style.display = 'none';

  const driveId = extractGoogleDriveId(url);
  if (driveId) {
    anchor.href = `https://drive.google.com/uc?export=download&id=${driveId}`;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  if (url.startsWith('data:')) {
    anchor.href = url;
    anchor.download = `${safeBase}.${ext}`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
    anchor.href = url;
    anchor.download = `${safeBase}.${ext}`;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }

  const blob = new Blob([fallbackText], { type: 'text/plain' });
  const blobUrl = URL.createObjectURL(blob);
  anchor.href = blobUrl;
  anchor.download = `${safeBase}_GGMI.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
}
