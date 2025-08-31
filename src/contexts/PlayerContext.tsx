import React, {createContext, useContext, useState} from 'react';
import AudioService from '../services/TrackPlayerService';

interface PlayerContextType {
  isPlaying: boolean;
  currentTrack: any;
  progress: number;
  duration: number;
  playTrack: (track: any) => Promise<void>;
  pauseTrack: () => Promise<void>;
  resumeTrack: () => Promise<void>;
  stopTrack: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};

export const PlayerProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [currentTrack, setCurrentTrack] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const playTrack = async (track: any) => {
    try {
      await AudioService.playTrack({
        id: track.id,
        url: track.audioUrl,
        title: track.title,
        artist: track.artist,
        artwork: track.imageUrl,
      });
      setCurrentTrack(track);
      setIsPlaying(true);
    } catch (error) {
      console.error('Play track error:', error);
    }
  };

  const pauseTrack = async () => {
    try {
      await AudioService.pause();
      setIsPlaying(false);
    } catch (error) {
      console.error('Pause track error:', error);
    }
  };

  const resumeTrack = async () => {
    try {
      await AudioService.resume();
      setIsPlaying(true);
    } catch (error) {
      console.error('Resume track error:', error);
    }
  };

  const stopTrack = async () => {
    try {
      await AudioService.stop();
      setCurrentTrack(null);
      setIsPlaying(false);
      setProgress(0);
    } catch (error) {
      console.error('Stop track error:', error);
    }
  };

  const seekTo = async (position: number) => {
    try {
      await AudioService.seekTo(position);
      setProgress(position);
    } catch (error) {
      console.error('Seek error:', error);
    }
  };

  const value = {
    isPlaying,
    currentTrack,
    progress,
    duration,
    playTrack,
    pauseTrack,
    resumeTrack,
    stopTrack,
    seekTo,
  };

  return React.createElement(PlayerContext.Provider, {value}, children);
};
