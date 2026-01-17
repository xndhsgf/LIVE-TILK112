
import AgoraRTC, { IAgoraRTCClient, IMicrophoneAudioTrack } from "agora-rtc-sdk-ng";

const APP_ID = "9209e41821f34b4bb3d5bc8391d86cdc";

class AgoraService {
  client: IAgoraRTCClient;
  localAudioTrack: IMicrophoneAudioTrack | null = null;
  private isJoined = false;

  constructor() {
    this.client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    
    this.client.on("user-published", async (user, mediaType) => {
      await this.client.subscribe(user, mediaType);
      if (mediaType === "audio") {
        user.audioTrack?.play();
      }
    });
  }

  async joinChannel(channelName: string, uid: string) {
    if (this.isJoined) return;
    try {
      await this.client.join(APP_ID, channelName, null, uid);
      this.isJoined = true;
      console.log("Agora: Joined channel", channelName);
    } catch (e) {
      console.error("Agora: Join Error", e);
    }
  }

  async publishAudio() {
    try {
      if (!this.localAudioTrack) {
        this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
      }
      if (this.client.localTracks.length === 0) {
        await this.client.publish(this.localAudioTrack);
        console.log("Agora: Audio Published");
      }
    } catch (e) {
      console.error("Agora: Publish Error", e);
    }
  }

  async unpublishAudio() {
    try {
      if (this.localAudioTrack) {
        await this.client.unpublish(this.localAudioTrack);
        this.localAudioTrack.stop();
        this.localAudioTrack.close();
        this.localAudioTrack = null;
        console.log("Agora: Audio Unpublished");
      }
    } catch (e) {
      console.error("Agora: Unpublish Error", e);
    }
  }

  async leaveChannel() {
    await this.unpublishAudio();
    await this.client.leave();
    this.isJoined = false;
    console.log("Agora: Left channel");
  }

  setMute(muted: boolean) {
    if (this.localAudioTrack) {
      this.localAudioTrack.setEnabled(!muted);
    }
  }
}

export const agoraEngine = new AgoraService();
