import {
  Client,
  type Thread as LangchainThread,
  type Message,
} from "@langchain/langgraph-sdk";

import { type FormEvent, useState } from "react";
import { v4 as uuidv4 } from "uuid";

import { useStreamContext } from "./Stream.tsx";

// Context-related imports
import { useSearchParams } from "react-router";
import { PageHeader } from "./PageHeader.tsx";
import { ThreadHistoryMenu } from "./ThreadHistoryMenu";

const client = new Client({
  apiKey: import.meta.env.VITE_API_KEY,
  apiUrl: import.meta.env.VITE_API_URL,
  onRequest: (_, init) => {
    // set the x-auth-token header
    const headers = {
      ...(init.headers ?? {}),
      "x-api-key": import.meta.env.VITE_API_KEY,
    };
    init.headers = headers;
    return init;
  },
});

export const Thread = () => {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyAnchorEl, setHistoryAnchorEl] = useState<null | HTMLElement>(
    null
  );

  const [threads, setThreads] = useState<LangchainThread[]>([]);
  const [input, setInput] = useState("");
  const [, setSearchParams] = useSearchParams();

  const handleCancel = async () => {
    stream.stop();
  };

  const stream = useStreamContext();
  const messages = stream.messages;

  const handleSetThreadId = (id: string | null) => {
    // if null remove otherwise set
    if (id === null) {
      setSearchParams({});
    } else {
      setSearchParams({ threadId: id });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const newMessage: Message = {
      id: uuidv4(),
      type: "human",
      content: [{ type: "text", text: input }],
    };

    stream.submit(
      messages !== undefined ? { messages: [newMessage] } : undefined,
      {
        config: {
          recursion_limit: 50,
        },
        streamMode: ["messages"],
        optimisticValues: (prev) => ({
          ...prev,
          messages: [
            ...(Array.isArray(prev.messages) ? prev.messages : []),
            newMessage,
          ],
        }),
      }
    );

    setInput("");
  };

  const handleHistoryClick = async (event: React.MouseEvent<HTMLElement>) => {
    setHistoryAnchorEl(event.currentTarget);
    setIsHistoryOpen(true);
    try {
      const threads = await client.threads.search({
        metadata: {},
        select: [
          "thread_id",
          "metadata",
          "updated_at",
          "created_at",
          "status",
          "values",
        ],
        limit: 10,
        offset: 0,
        sortBy: "updated_at",
        sortOrder: "desc",
      });
      setThreads(threads);
    } catch (error) {
      console.error("Error updating threads:", error);
    }
  };

  const handleCloseHistory = () => {
    setIsHistoryOpen(false);
    setHistoryAnchorEl(null);
  };

  return (
    <div className="flex flex-col h-full w-full items-center justify-between relative">
      {/* Common header that always shows */}
      <PageHeader
        pageTitleComponent={"Agent"}
        rightButtons={
          <div className="flex items-center gap-2">
            <div className="relative flex items-center justify-start gap-2">
              <div>
                <button
                  onClick={(event) => handleHistoryClick(event)}
                  data-history-button
                >
                  Load History
                </button>
              </div>
            </div>
            <ThreadHistoryMenu
              onClose={handleCloseHistory}
              historyAnchorEl={historyAnchorEl}
              isHistoryOpen={isHistoryOpen}
              threads={threads}
            />

            <div className="flex items-center gap-4">
              <button onClick={() => handleSetThreadId(null)}>
                New thread
              </button>
            </div>
          </div>
        }
      />

      <div className="flex flex-col gap-2 overflow-y-auto max-w-full wrap-break-word">
        {messages.map((message) => (
          <div key={message.id}>{JSON.stringify(message.content)}</div>
        ))}
      </div>

      <div className="sticky bottom-0 flex flex-col items-center">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="border-1 border-gray-300"
          />
          <div className="flex items-center gap-2">
            <button type="submit">Submit</button>
            <button onClick={handleCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};
