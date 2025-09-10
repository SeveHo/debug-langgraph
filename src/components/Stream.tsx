import { useStream } from "@langchain/langgraph-sdk/react";
import React, { createContext, type ReactNode, useContext } from "react";
import { useSearchParams } from "react-router";
import type { StreamContextType } from "../types";

const StreamContext = createContext<StreamContextType | undefined>(undefined);

const StreamSession = ({
  children,
  assistantId,
}: {
  children: ReactNode;
  assistantId: string;
}) => {
  // load thread from query params
  const [searchParams, setSearchParams] = useSearchParams();
  const threadId = searchParams.get("threadId");

  const handleThreadId = async (id: string) => {
    setSearchParams({ threadId: id });
  };

  const apiUrl: string = import.meta.env.VITE_API_URL;
  const apiKey: string = import.meta.env.VITE_API_KEY;

  const streamValue = useStream({
    apiUrl,
    apiKey,
    assistantId,
    threadId,
    reconnectOnMount: true,
    messagesKey: "messages",
    onThreadId: handleThreadId,
  });

  return (
    <StreamContext.Provider value={streamValue}>
      {children}
    </StreamContext.Provider>
  );
};

export const StreamProvider: React.FC<{ children: ReactNode }> = ({
  children,
}: {
  children: ReactNode;
}) => {
  const assistantId = import.meta.env.VITE_ASSISTANT_ID;

  return <StreamSession assistantId={assistantId}>{children}</StreamSession>;
};

// Create a custom hook to use the context
export const useStreamContext = (): StreamContextType => {
  const context = useContext(StreamContext);
  if (context === undefined) {
    throw new Error("useStreamContext must be used within a StreamProvider");
  }
  return context;
};

export default StreamContext;
