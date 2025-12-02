/**
 * YouTube API Service
 * Fetches live video ID and videos from YouTube Data API v3
 * 
 * Channel: @VOP903FM (https://www.youtube.com/@VOP903FM)
 * 
 * To use this, you need:
 * 1. YouTube Data API v3 key from Google Cloud Console
 * 2. Add to your .env:
 *    EXPO_PUBLIC_YOUTUBE_API_KEY=your_api_key_here
 * 
 * The service will automatically detect the channel from @VOP903FM handle
 */

const YOUTUBE_API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
const VOP_RADIO_CHANNEL_HANDLE = "VOP903FM"; // @VOP903FM - Radio
const VOP_TV_CHANNEL_HANDLE = "VOPTVLIVE";   // @VOPTVLIVE - TV

export interface YouTubeLiveVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  channelTitle: string;
}

/**
 * Gets channel ID from channel handle (e.g., "VOP903FM" for @VOP903FM)
 */
async function getChannelIdFromHandle(handle: string): Promise<string | null> {
  if (!YOUTUBE_API_KEY) {
    return null;
  }

  try {
    // Try to get channel by handle
    const url = `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${handle}&key=${YOUTUBE_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.items && data.items.length > 0) {
      return data.items[0].id;
    }

    // Fallback: search for channel by custom URL
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${handle}&type=channel&maxResults=1&key=${YOUTUBE_API_KEY}`;
    const searchResponse = await fetch(searchUrl);
    const searchData = await searchResponse.json();

    if (searchData.items && searchData.items.length > 0) {
      return searchData.items[0].id.channelId;
    }

    return null;
  } catch (error) {
    console.error("Error fetching channel ID:", error);
    return null;
  }
}

/**
 * Fetches the current live (or most recent) video ID for a given channel handle
 * @returns Live video ID or null if no live/recent stream
 */
async function getLiveVideoIdForHandle(handle: string): Promise<string | null> {
  if (!YOUTUBE_API_KEY) {
    console.warn("YouTube API key not configured. Using fallback video ID.");
    return null;
  }

  try {
    // Get channel ID from handle
    const channelId = await getChannelIdFromHandle(handle);
    
    if (!channelId) {
      console.warn(`Could not find channel ID for handle: ${handle}`);
      return null;
    }

    // Search for live broadcasts from the channel
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&eventType=live&type=video&key=${YOUTUBE_API_KEY}`;
    
    const response = await fetch(searchUrl);
    const data = await response.json();

    if (data.items && data.items.length > 0) {
      // Return the first live video ID
      return data.items[0].id.videoId;
    }

    // If no live stream, try to get the most recent video
    const recentUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&order=date&type=video&maxResults=1&key=${YOUTUBE_API_KEY}`;
    const recentResponse = await fetch(recentUrl);
    const recentData = await recentResponse.json();

    if (recentData.items && recentData.items.length > 0) {
      return recentData.items[0].id.videoId;
    }

    return null;
  } catch (error) {
    console.error("Error fetching YouTube live video:", error);
    return null;
  }
}

/**
 * Backwards-compatible API: default live video for Radio channel
 */
export async function getYouTubeLiveVideoId(): Promise<string | null> {
  return getLiveVideoIdForHandle(VOP_RADIO_CHANNEL_HANDLE);
}

/**
 * Explicit helpers for Radio and TV live streams
 */
export async function getRadioLiveVideoId(): Promise<string | null> {
  return getLiveVideoIdForHandle(VOP_RADIO_CHANNEL_HANDLE);
}

export async function getTvLiveVideoId(): Promise<string | null> {
  return getLiveVideoIdForHandle(VOP_TV_CHANNEL_HANDLE);
}

/**
 * Gets recent videos from VOP903FM channel
 * @param maxResults - Maximum number of videos to return (default: 10)
 * @returns Array of YouTube videos
 */
export async function getVOPChannelVideos(maxResults: number = 10): Promise<YouTubeVideo[]> {
  if (!YOUTUBE_API_KEY) {
    console.warn("YouTube API key not configured.");
    return [];
  }

  try {
    // Get channel ID from handle (Radio channel used for videos list)
    const channelId = await getChannelIdFromHandle(VOP_RADIO_CHANNEL_HANDLE);
    
    if (!channelId) {
      console.warn("Could not find VOP903FM channel ID.");
      return [];
    }

    // Get videos from channel
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&order=date&type=video&maxResults=${maxResults}&key=${YOUTUBE_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.items && data.items.length > 0) {
      return data.items.map((item: any) => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default.url,
        publishedAt: item.snippet.publishedAt,
        channelTitle: item.snippet.channelTitle
      }));
    }

    return [];
  } catch (error) {
    console.error("Error fetching VOP channel videos:", error);
    return [];
  }
}

/**
 * Gets live video details including title, description, thumbnail
 */
export async function getYouTubeLiveVideoDetails(videoId: string): Promise<YouTubeLiveVideo | null> {
  if (!YOUTUBE_API_KEY) {
    return null;
  }

  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.items && data.items.length > 0) {
      const video = data.items[0];
      return {
        videoId: video.id,
        title: video.snippet.title,
        description: video.snippet.description,
        thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.default.url,
        publishedAt: video.snippet.publishedAt
      };
    }

    return null;
  } catch (error) {
    console.error("Error fetching YouTube video details:", error);
    return null;
  }
}

/**
 * Fallback video ID - This will be used if API is not configured
 * You can replace this with a specific VOP903FM video ID if needed
 */
export const FALLBACK_VIDEO_ID = "dQw4w9WgXcQ"; // Replace with a VOP903FM video ID if needed
