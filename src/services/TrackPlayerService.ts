class AudioService {
  private static instance: AudioService;
  private currentSound: any = null;
  private isPlaying = false;

  static getInstance(): AudioService {
    if (!AudioService.instance) {
      AudioService.instance = new AudioService();
    }
    return AudioService.instance;
  }

  playTrack(track: {
    id: string;
    url: string;
    title: string;
    artist: string;
    artwork?: string;
  }): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Stop current sound if playing
        if (this.currentSound) {
          this.currentSound.stop();
          this.currentSound.release();
        }

        // For now, we'll use a simple audio implementation
        // In a real app, you would use react-native-sound or similar
        this.isPlaying = true;
        console.log('Playing track:', track.title);
        resolve();
      } catch (error) {
        console.error('Play track error:', error);
        reject(error);
      }
    });
  }

  pause(): Promise<void> {
    return new Promise((resolve) => {
      try {
        if (this.currentSound) {
          this.currentSound.pause();
        }
        this.isPlaying = false;
        console.log('Audio paused');
        resolve();
      } catch (error) {
        console.error('Pause error:', error);
        resolve();
      }
    });
  }

  resume(): Promise<void> {
    return new Promise((resolve) => {
      try {
        if (this.currentSound) {
          this.currentSound.play();
        }
        this.isPlaying = true;
        console.log('Audio resumed');
        resolve();
      } catch (error) {
        console.error('Resume error:', error);
        resolve();
      }
    });
  }

  stop(): Promise<void> {
    return new Promise((resolve) => {
      try {
        if (this.currentSound) {
          this.currentSound.stop();
          this.currentSound.release();
          this.currentSound = null;
        }
        this.isPlaying = false;
        console.log('Audio stopped');
        resolve();
      } catch (error) {
        console.error('Stop error:', error);
        resolve();
      }
    });
  }

  seekTo(position: number): Promise<void> {
    return new Promise((resolve) => {
      try {
        if (this.currentSound) {
          this.currentSound.setCurrentTime(position);
        }
        console.log('Seeked to:', position);
        resolve();
      } catch (error) {
        console.error('Seek error:', error);
        resolve();
      }
    });
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export default AudioService.getInstance();
