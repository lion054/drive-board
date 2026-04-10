import { useEffect, useCallback, useRef } from "react";

export default function useBoardBridge(iframeRef) {
  const listenersRef = useRef({});

  useEffect(() => {
    function handleMessage(e) {
      if (!e.data || !e.data.type) return;
      const handlers = listenersRef.current[e.data.type];
      if (handlers) handlers.forEach((fn) => fn(e.data.payload));
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const sendMessage = useCallback(
    (type, payload) => {
      const iframe = iframeRef.current;
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type, payload }, "*");
      }
    },
    [iframeRef]
  );

  const onMessage = useCallback((type, handler) => {
    if (!listenersRef.current[type]) listenersRef.current[type] = [];
    listenersRef.current[type].push(handler);
    return () => {
      listenersRef.current[type] = listenersRef.current[type].filter((fn) => fn !== handler);
    };
  }, []);

  const requestState = useCallback(() => {
    return new Promise((resolve) => {
      const unsub = onMessage("STATE_SNAPSHOT", (payload) => {
        unsub();
        resolve(payload);
      });
      sendMessage("GET_STATE");
      setTimeout(() => {
        unsub();
        resolve(null);
      }, 2000);
    });
  }, [sendMessage, onMessage]);

  const loadState = useCallback(
    (snapshot) => {
      sendMessage("LOAD_STATE", snapshot);
    },
    [sendMessage]
  );

  return { sendMessage, onMessage, requestState, loadState };
}
