import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea"; // Using shadcn Textarea
import { ArrowUp } from "lucide-react";
import React, { useState } from "react";

const ChatsSection = ({ messages, onSend, loading }: any) => {
  const [input, setInput] = useState("");

  const handleSend = () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;
    onSend(trimmedInput);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Send on Enter, new line on Shift+Enter
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    // 1. MAIN CONTAINER:
    // - `flex flex-col` creates the layout.
    // - `bg-white` sets the light background.
    <div className="w-96 h-[91vh] flex flex-col bg-white border-l border-gray-200">
      {/* 2. MESSAGE LIST:
          - `flex-1` makes this section grow, pushing the input box to the bottom.
          - `overflow-y-auto` adds the scrollbar ("slider") when messages fill the space.
      */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-sm">No messages yet</p>
          </div>
        ) : (
          messages.map((msg: any, index: any) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* 3. MESSAGE BUBBLES: Light colors as requested */}
              <div
                className={`p-3 rounded-lg max-w-[80%] text-sm ${
                  msg.role === "user"
                    ? "bg-gray-100 text-black" // User bubble
                    : "bg-gray-100 text-gray-800" // Assistant bubble
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-center items-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-zinc-800"></div>
            <span className="ml-2 text-zinc-800 text-sm">
              Thinking And Working on your request ....
            </span>
          </div>
        )}
      </div>

      {/* 4. INPUT AREA: This is pushed to the bottom by `flex-1` above */}
      <div className="p-3 border-t border-gray-200 flex items-start gap-2">
        <Textarea
          value={input}
          placeholder="Describe Your Changes"
          className="flex-1 resize-none h-20 bg-gray-50 border-gray-300" // Light textarea
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={input.trim() === ""}
          aria-label="Send message"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default ChatsSection;
