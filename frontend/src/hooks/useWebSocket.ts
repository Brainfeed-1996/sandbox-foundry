import { useEffect, useRef } from "react";

interface WSMessage {
  type: string;
  payload: unknown;
}

export default function useWebSocket(url: string): WSMessage[] {
  const messagesRef = useRef<WSMessage[]>([]);

  useEffect(() => {
    const ws = new WebSocket(url);

    ws.onmessage = (event) => {
      try {
        const data: WSMessage = JSON.parse(event.data);
        messagesRef.current = [...messagesRef.current, data];
      } catch (e) {
        console.error("Erreur parsing WebSocket:", e);
      }
    };

    ws.onopen = () => console.log("WebSocket connecté");
    ws.onclose = () => console.log("WebSocket déconnecté");

    return () => ws.close();
  }, [url]);

  return messagesRef.current;
}