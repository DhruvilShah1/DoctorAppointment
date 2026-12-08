
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

import {
  FiMessageCircle,
  FiSend,
  FiX,
  FiUser,
  FiStopCircle,
  FiPlus,
  FiCopy,
  FiCheck,
  FiActivity,
  FiAlertCircle,
  FiFileText,
  FiArrowDown,
} from "react-icons/fi";

import {
  BsRobot,
  BsStars,
} from "react-icons/bs";

import dripDrop from "../../assets/drip_drop.mp3";
import { useAuth } from "../../AuthProvider";

// Backend configuration
const PYTHON_BASE_URL = (
  import.meta.env.VITE_PYTHON_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:5000" : "")
).replace(/\/+$/, "");
const CHAT_ENDPOINT = PYTHON_BASE_URL
  ? `${PYTHON_BASE_URL}/api/chat`
  : null;

const createId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const INITIAL_MESSAGE = {
  id: "welcome",
  sender: "bot",
  text: "Hello! I'm your AI Hospital Assistant. I can help you understand information from your medical documents. What would you like to know?",
  sources: [],
  data: null,
  streaming: false,
  error: false,
};

const Chatbot = () => {
  const { user } = useAuth();

  // UI state
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [copiedId, setCopiedId] = useState(null);
  const [newMessage, setNewMessage] = useState(false);

  // Refs
  const messageEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const notificationTimerRef = useRef(null);
  const audioRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);

  // Scroll to latest message
  const scrollToBottom = useCallback((behavior = "smooth") => {
    if (!shouldAutoScrollRef.current) return;

    messageEndRef.current?.scrollIntoView({
      behavior,
      block: "end",
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setNewMessage(false);
      inputRef.current?.focus();
      scrollToBottom("auto");
    }
  }, [isOpen, scrollToBottom]);

  // Cleanup
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();

      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  // Notification sound
  const playSound = useCallback(() => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(dripDrop);
        audioRef.current.volume = 0.4;
      }

      audioRef.current.currentTime = 0;

      audioRef.current.play().catch(() => {});
    } catch (error) {
      console.debug("Audio unavailable:", error);
    }
  }, []);

  // Show notification
  const showNotification = () => {
    setNewMessage(true);

    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
    }

    notificationTimerRef.current = setTimeout(() => {
      setNewMessage(false);
    }, 3000);
  };

  // Update an existing message
  const updateMessage = (messageId, updates) => {
    setMessages((previous) =>
      previous.map((message) =>
        message.id === messageId
          ? { ...message, ...updates }
          : message
      )
    );
  };

  // Parse SSE payload
  const parseSSEPayload = (value) => {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  };

  // Process individual SSE event
  const processSSEEvent = (block, assistantId) => {
    if (!block.trim()) return;

    const lines = block.split(/\r?\n/);

    let eventName = "message";
    const dataLines = [];

    for (const line of lines) {
      if (line.startsWith(":")) continue;

      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      }

      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (!dataLines.length) return;

    const rawData = dataLines.join("\n");
    const payload = parseSSEPayload(rawData);

    // TOKEN EVENT
    if (eventName === "token" || eventName === "message") {
      let token = "";

      if (typeof payload === "string") {
        token = payload;
      } else {
        token =
          payload?.token ??
          payload?.content ??
          payload?.text ??
          "";
      }

      if (token) {
        setMessages((previous) =>
          previous.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  text: message.text + token,
                  streaming: true,
                }
              : message
          )
        );
      }

      return;
    }

    // SOURCES EVENT
    if (eventName === "sources") {
      let sources = payload;

      if (payload && !Array.isArray(payload)) {
        sources = payload.sources ?? [];
      }

      if (Array.isArray(sources)) {
        updateMessage(assistantId, { sources });
      }

      return;
    }

    // METADATA EVENT
    if (eventName === "meta") {
      console.log("Chat metadata:", payload);
      return;
    }

    // COMPLETION EVENT
    if (eventName === "done") {
      if (payload && typeof payload === "object") {
        const finalAnswer =
          payload.answer ??
          payload.response ??
          payload.message;

        updateMessage(assistantId, {
          ...(finalAnswer &&
          typeof finalAnswer === "string"
            ? { text: finalAnswer }
            : {}),
          streaming: false,
          data: payload.data ?? null,
          sources:
            payload.sources ??
            undefined,
        });
      } else {
        updateMessage(assistantId, {
          streaming: false,
        });
      }

      return;
    }

    // ERROR EVENT
    if (eventName === "error") {
      const errorMessage =
        typeof payload === "string"
          ? payload
          : payload?.error ??
            payload?.message ??
            "An error occurred while generating the response.";

      updateMessage(assistantId, {
        text: errorMessage,
        error: true,
        streaming: false,
      });
    }
  };

  // Read the SSE response stream
  const readSSEStream = async (response, assistantId) => {
    if (!response.body) {
      throw new Error("Your browser does not support response streaming.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");

    let buffer = "";

    try {
      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE events are separated by a blank line.
        const blocks = buffer.split(/\r?\n\r?\n/);

        buffer = blocks.pop() ?? "";

        for (const block of blocks) {
          processSSEEvent(block, assistantId);
        }
      }

      buffer += decoder.decode();

      // Process any remaining event
      if (buffer.trim()) {
        processSSEEvent(buffer, assistantId);
      }
    } finally {
      reader.releaseLock();
    }
  };

  // Send message using SSE
  const sendMessage = async () => {
    const userText = input.trim();

    if (!userText || loading) return;

    if (!user) {
      setMessages((previous) => [
        ...previous,
        {
          id: createId(),
          sender: "bot",
          text: "Please log in before using the hospital assistant.",
          sources: [],
          error: true,
        },
      ]);
      return;
    }

    const userMessage = {
      id: createId(),
      sender: "user",
      text: userText,
    };

    const assistantId = createId();

    const assistantMessage = {
      id: assistantId,
      sender: "bot",
      text: "",
      sources: [],
      data: null,
      streaming: true,
      error: false,
    };

    // Add both messages immediately
    setMessages((previous) => [
      ...previous,
      userMessage,
      assistantMessage,
    ]);

    setInput("");
    setLoading(true);
    shouldAutoScrollRef.current = true;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      if (!CHAT_ENDPOINT) {
        throw new Error(
          "Chat service is not configured. Set VITE_PYTHON_URL to the deployed Python API URL."
        );
      }

      const response = await fetch(CHAT_ENDPOINT, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          "Cache-Control": "no-cache",
        },

        // This matches the Flask RAG /api/chat endpoint.
        body: JSON.stringify({
          question: userText,
        }),

        signal: controller.signal,
      });

      if (!response.ok) {
        const errorBody = await response.text();

        throw new Error(
          `Server error (${response.status}): ${
            errorBody || response.statusText
          }`
        );
      }

      const contentType =
        response.headers.get("content-type") || "";

      if (!contentType.includes("text/event-stream")) {
        throw new Error(
          "The backend did not return an SSE stream. Check the /api/chat endpoint."
        );
      }

      await readSSEStream(response, assistantId);

      // Mark the response as completed
      setMessages((previous) =>
        previous.map((message) =>
          message.id === assistantId
            ? { ...message, streaming: false }
            : message
        )
      );

      playSound();

      if (!isOpen) {
        showNotification();
      }
    } catch (error) {
      if (error.name === "AbortError") {
        updateMessage(assistantId, {
          streaming: false,
        });
      } else {
        console.error("SSE Chat Error:", error);

        updateMessage(assistantId, {
          text:
            error.message ||
            "Unable to connect to the AI assistant.",
          error: true,
          streaming: false,
        });
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  // Stop generation
  const stopGeneration = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
  };

  // Start a new chat
  const startNewChat = () => {
    if (loading) {
      stopGeneration();
    }

    setMessages([
      {
        ...INITIAL_MESSAGE,
        id: createId(),
      },
    ]);

    setInput("");
    setNewMessage(false);
    inputRef.current?.focus();
  };

  // Copy message
  const copyMessage = async (message) => {
    try {
      await navigator.clipboard.writeText(message.text);

      setCopiedId(message.id);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  // Keyboard handling
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  // Render source documents
  const renderSources = (sources) => {
    if (!Array.isArray(sources) || !sources.length) {
      return null;
    }

    return (
      <div className="mt-4 border-t border-slate-100 pt-3">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <FiFileText />
          SOURCES
        </div>

        <div className="flex flex-wrap gap-2">
          {sources.map((source, index) => {
            const name =
              typeof source === "string"
                ? source
                : source.source ??
                  source.filename ??
                  source.name ??
                  `Document ${index + 1}`;

            const page =
              typeof source === "object"
                ? source.page
                : null;

            return (
              <div
                key={index}
                className="
                  flex items-center gap-2
                  rounded-lg border border-indigo-100
                  bg-indigo-50 px-3 py-2
                  text-xs text-indigo-700
                "
              >
                <FiFileText size={13} />

                <span className="max-w-[180px] truncate">
                  {name}
                </span>

                {page != null && (
                  <span className="text-indigo-400">
                    Page {page}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Render structured response data
  const renderData = (data) => {
    if (!data) return null;

    const items = Array.isArray(data) ? data : [data];

    return (
      <div className="mt-3 space-y-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="
              rounded-xl border border-slate-200
              bg-slate-50 p-3 text-xs
            "
          >
            {item && typeof item === "object" ? (
              Object.entries(item).map(([key, value]) => (
                <div key={key} className="mb-2 last:mb-0">
                  <p className="font-semibold capitalize text-slate-700">
                    {key.replace(/_/g, " ")}
                  </p>

                  <p className="mt-1 whitespace-pre-wrap break-words text-slate-500">
                    {typeof value === "object"
                      ? JSON.stringify(value, null, 2)
                      : String(value ?? "N/A")}
                  </p>
                </div>
              ))
            ) : (
              <p className="whitespace-pre-wrap">
                {String(item ?? "N/A")}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Floating notification */}
      {newMessage && !isOpen && (
        <div
          className="
            fixed bottom-28 right-6 z-[100]
            flex items-center gap-3
            rounded-2xl border border-indigo-100
            bg-white px-5 py-4
            text-sm font-semibold text-slate-800
            shadow-2xl
            animate-bounce
          "
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <BsStars size={18} />
          </div>

          Your AI response is ready!
        </div>
      )}

      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? "Close AI assistant" : "Open AI assistant"}
        className="
          fixed bottom-6 right-6 z-[100]
          flex h-[66px] w-[66px]
          items-center justify-center
          rounded-[22px]
          bg-gradient-to-br from-indigo-600 to-violet-700
          text-white shadow-xl shadow-indigo-500/30
          transition-all duration-300
          hover:-translate-y-1 hover:scale-105
          focus:outline-none focus:ring-4 focus:ring-indigo-200
        "
      >
        {isOpen ? (
          <FiX size={28} />
        ) : (
          <div className="relative">
            <FiMessageCircle size={29} />

            <span className="absolute -right-2 -top-2 h-3 w-3 rounded-full border-2 border-indigo-600 bg-emerald-400" />
          </div>
        )}
      </button>

      {/* Main chat window */}
      {isOpen && (
        <section
          className="
            fixed bottom-24 right-4 z-[99]
            flex h-[min(720px,calc(100dvh-120px))]
            w-[calc(100vw-32px)] max-w-[440px]
            flex-col overflow-hidden
            rounded-[28px]
            border border-slate-200
            bg-white
            shadow-[0_25px_80px_rgba(15,23,42,0.22)]
            sm:right-6
          "
          aria-label="AI Hospital Assistant"
        >
          {/* HEADER */}
          <div
            className="
              relative overflow-hidden
              bg-gradient-to-br from-slate-950
              via-indigo-950 to-indigo-800
              px-5 pb-5 pt-6 text-white
            "
          >
            <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-indigo-400/20 blur-3xl" />

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex h-12 w-12 items-center justify-center
                    rounded-2xl border border-white/20
                    bg-white/10 shadow-inner
                  "
                >
                  <BsRobot size={26} />
                </div>

                <div>
                  <h2 className="text-[16px] font-bold tracking-wide">
                    MedAssist AI
                  </h2>

                  <div className="mt-1 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />

                    <p className="text-[11px] text-indigo-100">
                      AI Medical Assistant
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startNewChat}
                  title="New conversation"
                  className="
                    rounded-xl border border-white/15
                    bg-white/10 p-2.5
                    text-white transition
                    hover:bg-white/20
                  "
                >
                  <FiPlus size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close assistant"
                  className="
                    rounded-xl border border-white/15
                    bg-white/10 p-2.5
                    text-white transition
                    hover:bg-white/20
                  "
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            <div className="relative mt-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-indigo-200">
                  Your healthcare companion
                </p>

                <p className="mt-1 text-sm font-semibold">
                  How can I help you today?
                </p>
              </div>

              <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-2">
                <FiActivity className="text-emerald-300" size={14} />

                <span className="text-[10px] font-medium text-indigo-50">
                  Live AI
                </span>
              </div>
            </div>
          </div>

          {/* MESSAGES AREA */}
          <div
            ref={messagesContainerRef}
            onScroll={(event) => {
              const element = event.currentTarget;

              const distance =
                element.scrollHeight -
                element.scrollTop -
                element.clientHeight;

              shouldAutoScrollRef.current = distance < 120;
            }}
            className="
              flex-1 overflow-y-auto
              bg-[#f7f8fc] px-4 py-5
              scrollbar-thin
            "
          >
            {/* Date label */}
            <div className="mb-5 flex justify-center">
              <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-medium text-slate-400 shadow-sm">
                Your conversation
              </span>
            </div>

            {messages.map((message) => {
              const isUser = message.sender === "user";

              return (
                <div
                  key={message.id}
                  className={`mb-6 flex gap-2.5 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {/* Bot avatar */}
                  {!isUser && (
                    <div
                      className="
                        mt-1 flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-xl bg-indigo-100
                        text-indigo-700
                      "
                    >
                      <BsRobot size={18} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] ${
                      isUser ? "items-end" : "items-start"
                    } flex flex-col`}
                  >
                    {/* Sender name */}
                    <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {isUser ? "You" : "MedAssist AI"}
                    </p>

                    {/* Message */}
                    <div
                      className={`
                        rounded-[20px] px-4 py-3.5
                        ${
                          isUser
                            ? "rounded-br-md bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-lg shadow-indigo-500/10"
                            : message.error
                            ? "rounded-bl-md border border-red-200 bg-red-50 text-red-700"
                            : "rounded-bl-md border border-slate-100 bg-white text-slate-700 shadow-sm"
                        }
                      `}
                    >
                      {message.error && (
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold">
                          <FiAlertCircle />
                          Something went wrong
                        </div>
                      )}

                      {message.text ? (
                        <p className="whitespace-pre-wrap break-words text-[13px] leading-6">
                          {message.text}
                        </p>
                      ) : (
                        message.streaming && (
                          <div className="flex items-center gap-2 py-1">
                            <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:150ms]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-500 [animation-delay:300ms]" />

                            <span className="ml-1 text-xs text-slate-400">
                              Generating response...
                            </span>
                          </div>
                        )
                      )}

                      {/* Streaming cursor */}
                      {message.streaming && message.text && (
                        <span className="ml-1 inline-block h-4 w-1 animate-pulse rounded-full bg-indigo-500 align-middle" />
                      )}

                      {/* Additional structured data */}
                      {message.data && renderData(message.data)}

                      {/* Source documents */}
                      {renderSources(message.sources)}
                    </div>

                    {/* Message actions */}
                    {!isUser &&
                      message.text &&
                      !message.streaming &&
                      !message.error && (
                        <div className="mt-2 flex items-center gap-2 px-1">
                          <button
                            type="button"
                            onClick={() => copyMessage(message)}
                            className="
                              flex items-center gap-1.5
                              text-[10px] text-slate-400
                              transition hover:text-indigo-600
                            "
                          >
                            {copiedId === message.id ? (
                              <>
                                <FiCheck size={12} />
                                Copied
                              </>
                            ) : (
                              <>
                                <FiCopy size={12} />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      )}
                  </div>

                  {/* User avatar */}
                  {isUser && (
                    <div
                      className="
                        mt-6 flex h-9 w-9 shrink-0
                        items-center justify-center
                        rounded-xl bg-slate-800
                        text-white
                      "
                    >
                      <FiUser size={17} />
                    </div>
                  )}
                </div>
              );
            })}

            <div ref={messageEndRef} />
          </div>

          {/* SCROLL TO BOTTOM */}
          {!shouldAutoScrollRef.current && (
            <button
              type="button"
              onClick={() => {
                shouldAutoScrollRef.current = true;
                scrollToBottom();
              }}
              className="
                absolute bottom-28 right-7
                flex h-9 w-9 items-center justify-center
                rounded-full border border-slate-200
                bg-white text-indigo-600 shadow-lg
              "
            >
              <FiArrowDown />
            </button>
          )}

          {/* INPUT AREA */}
          <div className="border-t border-slate-100 bg-white p-4">
            <div
              className="
                flex items-end gap-2
                rounded-2xl border border-slate-200
                bg-slate-50 p-2
                transition
                focus-within:border-indigo-300
                focus-within:ring-4
                focus-within:ring-indigo-50
              "
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your medical documents..."
                rows={1}
                className="
                  max-h-28 min-h-[42px]
                  flex-1 resize-none
                  bg-transparent px-3 py-3
                  text-[13px] text-slate-700
                  outline-none placeholder:text-slate-400
                "
              />

              {loading ? (
                <button
                  type="button"
                  onClick={stopGeneration}
                  title="Stop generating"
                  className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl bg-red-500
                    text-white transition
                    hover:bg-red-600
                  "
                >
                  <FiStopCircle size={19} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={!input.trim()}
                  title="Send message"
                  className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl bg-indigo-600
                    text-white transition
                    hover:bg-indigo-700
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                  "
                >
                  <FiSend size={17} />
                </button>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between px-1">
              <p className="text-[10px] text-slate-400">
                Enter to send • Shift + Enter for new line
              </p>

              <div className="flex items-center gap-1 text-[10px] text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Connected UI
              </div>
            </div>

            <p className="mt-3 text-center text-[10px] leading-4 text-slate-400">
              AI-generated information is for educational purposes only.
              It is not a substitute for professional medical advice.
            </p>
          </div>
        </section>
      )}
    </>
  );
};

export default Chatbot;
