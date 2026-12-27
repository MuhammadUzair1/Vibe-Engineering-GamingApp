import { useAudioPlayer } from 'expo-audio';
import { useEffect } from 'react';

export function JungleMusic({ enabled }: { enabled: boolean }) {
  const player = useAudioPlayer(require('../../assets/audio/jungle-jingle.mp3'));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- expo-audio players are configured by setting properties
    player.loop = true;
    player.volume = 0.12;
    if (enabled) player.play();
    else player.pause();
  }, [enabled, player]);
  return null;
}
