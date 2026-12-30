import * as Network from "expo-network";
import { useEffect, useState } from "react";

export function useNetworkState(): { connected: boolean; ready: boolean } {
  const [connected, setConnected] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void Network.getNetworkStateAsync().then((state) => {
      if (!active) return;
      setConnected(state.isConnected === true && state.isInternetReachable !== false);
      setReady(true);
    });
    const subscription = Network.addNetworkStateListener((state) => {
      setConnected(state.isConnected === true && state.isInternetReachable !== false);
      setReady(true);
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return { connected, ready };
}