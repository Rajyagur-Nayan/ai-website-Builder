import { Button } from "@/components/ui/button";
import {
  Code2Icon,
  Download,
  Monitor,
  SquareArrowOutUpRight,
  TabletSmartphone,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import ViewCodeBlock from "./ViewCodeBlock";

const HTMl_CODE = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta name="description" content="AI Website Builder - Modern TailwindCSS + Flowbite Template">
                <title>AI Website Builder</title>

                <!-- Tailwind CSS -->
                <script src="https://cdn.tailwindcss.com"></script>

                <!-- Flowbite CSS & JS -->
                <link href="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.css" rel="stylesheet">
                <script src="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.js"></script>

                <!-- Font Awesome Icons -->
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" integrity="sha512-SnH5WK+zQj+Mj7Vp7k8E5x29nLNX6j+CWeN/Xg7fGqOpM8R1+a5/fQ1fJbO1Tz2uE5wP5yQ5uI5uA==" crossorigin="anonymous" referrerpolicy="no-referrer" />

                <!-- Chart.js for charts & graphs -->
                <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

                <!-- AOS (Animate On Scroll) for scroll animations -->
                <link href="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css" rel="stylesheet">
                <script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"></script>

                <!-- GSAP (GreenSock) for advanced animations -->
                <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>

                <!-- Lottie for JSON-based animations -->
                <script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.11.2/lottie.min.js"></script>

                <!-- Swiper.js for sliders/carousels -->
                <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.css" />
                <script src="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.js"></script>

                <!-- Optional: Tooltip & Popover library (Tippy.js) -->
                <link rel="stylesheet" href="https://unpkg.com/tippy.js@6/dist/tippy.css" />
                <script src="https://unpkg.com/@popperjs/core@2"></script>
                <script src="https://unpkg.com/tippy.js@6"></script>
            </head>
            {code}
            </html>`;

const WebPageTools = ({
  selectedScreeSize,
  setSelectedScreenSize,
  gunratedCode,
}: any) => {
  const [finalCode, setFinalCode] = useState<string>();

  useEffect(() => {
    const cleanCode = (HTMl_CODE.replace(`{code}`, gunratedCode) || "")
      .replaceAll("```html", "")
      .replace("```", "")
      .replace("html", "");

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFinalCode(cleanCode);
  }, [gunratedCode]);

  const viewInNewTab = () => {
    if (!finalCode) {
      return;
    }

    const blob = new Blob([finalCode ?? ""], { type: "text/html" });
    const url = URL.createObjectURL(blob);

    window.open(url, "_blank");
  };

  const dowenlodFile = () => {
    const blob = new Blob([finalCode ?? ""], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "index.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-2 shadow rounded-xl w-full flex items-center justify-between ">
      <div className="flex gap-2">
        <Button
          variant={"ghost"}
          onClick={() => setSelectedScreenSize("web")}
          className={`${
            selectedScreeSize == "web" ? "border border-primary " : null
          }`}
        >
          <Monitor />
        </Button>
        <Button
          variant={"ghost"}
          onClick={() => setSelectedScreenSize("mobile")}
          className={`${
            selectedScreeSize == "mobile" ? "border border-primary " : null
          }`}
        >
          <TabletSmartphone />
        </Button>
      </div>
      <div className="flex gap-1.5">
        <Button variant={"outline"} onClick={() => viewInNewTab()}>
          View <SquareArrowOutUpRight />
        </Button>
        <ViewCodeBlock code={finalCode}>
          <Button className="bg-black text-white">
            View <Code2Icon />
          </Button>
        </ViewCodeBlock>
        <Button className="bg-black text-white" onClick={dowenlodFile}>
          Download <Download />
        </Button>
      </div>
    </div>
  );
};

export default WebPageTools;
