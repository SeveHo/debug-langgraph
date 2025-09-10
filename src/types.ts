import { type Message } from "@langchain/langgraph-sdk";
import { useStream } from "@langchain/langgraph-sdk/react";
import { type UIMessage } from "@langchain/langgraph-sdk/react-ui";

export type StateType = { messages: Message[]; ui?: UIMessage[] };

export type StreamContextType = ReturnType<typeof useStream>;
