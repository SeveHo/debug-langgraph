import { type Thread as LangchainThread } from "@langchain/langgraph-sdk";
import React from "react";
import { useSearchParams } from "react-router";

export const ThreadHistoryMenu: React.FC<{
  onClose: () => void;
  historyAnchorEl: null | HTMLElement;
  isHistoryOpen: boolean;
  threads: LangchainThread[];
}> = ({ onClose, threads }) => {
  const [, setSearchParams] = useSearchParams();

  const handleThreadSelect = async (threadId: string) => {
    setSearchParams({ threadId });

    onClose();
  };

  return (
    <select onChange={(e) => handleThreadSelect(e.target.value)}>
      {threads.map((thread) => (
        <option key={thread.thread_id} value={thread.thread_id}>
          Untitled
        </option>
      ))}
    </select>
  );
};
