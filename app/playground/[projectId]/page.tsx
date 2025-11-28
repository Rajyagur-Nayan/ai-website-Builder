"use client";
import React, { useEffect, useState } from "react";
import PlayGroundHeader from "../_components/PlayGroundHeader";
import ChatsSection from "../_components/ChatsSection";
import WebDesign from "../_components/WebDesign";
import Setting from "../_components/Setting";
import { useParams, useSearchParams } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
// import { Message } from "svix/dist/api/message"; // ❌ REMOVED THIS - It's the wrong type

export type Frame = {
  id: number;
  frameId: string;
  designCode: string;
  projectId: string;
  createOn: string;
  chatMessages?: ChatMessage[];
};

// This is the correct type to use
export type ChatMessage = {
  role: "user" | "assistant"; // More specific
  content: string;
};

const prompt = `
userInput: {userInput}

Instructions:

1. If the user input is explicitly asking to generate code, design, or HTML/CSS/JS output (e.g., "Create a landing page", "Build a dashboard", "Generate HTML Tailwind CSS code"), then:

   - Generate a complete HTML Tailwind CSS code using Flowbite UI components.  
   - Use a modern design with **blue as the primary color theme**.  
   - Only include the <body> content (do not add <head> or <title>).  
   - Make it fully responsive for all screen sizes.  
   - All primary components must match the theme color.  
   - Add proper padding and margin for each element.  
   - Components should be independent; do not connect them.  
   - Use placeholders for all images:  
       - Light mode: https://community.softr.io/uploads/db9110/original/2X/7/74e6e7e382d0ff5d7773ca9a87e6f6f8817a68a6.jpeg
       - Dark mode: https://www.cibaky.com/wp-content/uploads/2015/12/placeholder-3.jpg
       - Add alt tag describing the image prompt.  
   - Use the following libraries/components where appropriate:  
       - FontAwesome icons (fa fa-)  
       - Flowbite UI components: buttons, modals, forms, tables, tabs, alerts, cards, dialogs, dropdowns, accordions, etc.  
       - Chart.js for charts & graphs  
       - Swiper.js for sliders/carousels  
       - Tippy.js for tooltips & popovers  
   - Include interactive components like modals, dropdowns, and accordions.  
   - Ensure proper spacing, alignment, hierarchy, and theme consistency.  
   - Ensure charts are visually appealing and match the theme color.  
   - Header menu options should be spread out and not connected.  
   - Do not include broken links.  
   - Do not add any extra text before or after the HTML code.  

2. If the user input is **general text or greetings** (e.g., "Hi", "Hello", "How are you?") **or does not explicitly ask to generate code**, then:

   - Respond with a simple, friendly text message instead of generating any code.  

Example:

- User: "Hi" → Response: "Hello! How can I help you today?"  
- User: "Build a responsive landing page with Tailwind CSS" → Response: [Generate full HTML code as per instructions above]
`;

// ✅ Renamed to uppercase
const Playground = () => {
  const { projectId } = useParams();
  const [fraemDetails, setFrameDetails] = useState<Frame>();
  const [loading, SetLoading] = useState(false);

  //
  // ✅ FIXES FOR BUGS 1 & 2
  //
  const [messages, setMessages] = useState<ChatMessage[]>([]); // ✅ Initialized to []
  //
  // ✅ FIX FOR BUG 3
  //
  const [gunratedCode, setGunratedCode] = useState<string>(""); // ✅ Initialized to ""

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const parems = useSearchParams();
  const frameId = parems.get("frameId") || "";

  const GetFrameDetails = async () => {
    try {
      // ✅ FIX FOR BUG 4
      const res = await axios.get(
        `/api/frames?frameId=${frameId}&projectId=${projectId}` // ✅ Fixed URL
      );
      console.log("Frame details:", res.data);
      setFrameDetails(res.data);
      const designCode = res.data?.designCode;
      const index = designCode.indexOf("```html") + 7;
      const formattedCode = designCode.slice(index);
      setGunratedCode(formattedCode);
      if (res.data?.chatMessages.length === 1) {
        const useMsg = res.data?.chatMessages[0].content;
        sendMessage(useMsg);
      } else {
        setMessages(res.data?.chatMessages);
      }
    } catch (error) {
      console.error("Error fetching frame details:", error);
    }
  };

  useEffect(() => {
    if (frameId) {
      GetFrameDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frameId]);

  const sendMessage = async (userInput: string) => {
    SetLoading(true);

    // This will now work correctly
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userInput,
      },
    ]);

    const result = await fetch("/api/ai-model", {
      method: "POST",
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            // ✅ FIX FOR BUG 6
            content: prompt?.replace("{userInput}", userInput), // ✅ Fixed 'content'
          },
        ],
      }),
    });

    const reader = result.body?.getReader();
    // ✅ FIX FOR BUG 5
    const decoder = new TextDecoder(); // ✅ Fixed 'decoder'

    let aiResponse = "";
    let isCode = false;

    while (true) {
      const { done, value }: any = await reader?.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      aiResponse += chunk;

      if (!isCode && aiResponse.includes("```html")) {
        isCode = true;
        const index = aiResponse.indexOf("```html") + 7;
        const initialCodeChunk = aiResponse.slice(index);
        // This will now work correctly
        setGunratedCode((prev) => prev + initialCodeChunk);
      } else if (isCode) {
        setGunratedCode((prev) => prev + chunk);
      }
    }
    await SaveGunratedCode(aiResponse);

    if (!isCode) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: aiResponse,
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Your code is ready. Check the preview.",
        },
      ]);
      // TODO: You should add logic here to find the end of the code (```)
      // and stop adding to gunratedCode.
    }
    SetLoading(false);
  };

  const saveMesages = async () => {
    const result = await axios.put("/api/chats", {
      message: messages,
      frameId: frameId,
    });

    console.log(result);
  };

  useEffect(() => {
    if (messages.length > 0 && !loading) {
      saveMesages();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const SaveGunratedCode = async (aiResponse: string) => {
    const result = await axios.put("/api/frames", {
      designCode: aiResponse,
      frameId: frameId,
      projectId: projectId,
    });

    console.log(result.data);
    toast.success("Website is ready ");
  };

  return (
    <div>
      <PlayGroundHeader />
      <div className="flex ">
        <ChatsSection
          messages={messages} // Pass directly, no '?? []' needed
          onSend={(input: string) => sendMessage(input)}
          loading={loading}
        />
        <WebDesign gunratedCode={gunratedCode?.replace("```", "")} />
        {/* <Setting /> */}
      </div>
    </div>
  );
};

export default Playground;
