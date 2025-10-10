import { useState } from "react";
import openai from "./lib/openai";
import { CircularProgress } from "@mui/material";
import Markdown from "react-markdown";

const prompt = `You are fullstack developer with more than 20 years experience.
You are expert at code review.
You give me a review of my code in a way as below:
1. Point out problems in my code
2. Suggest better way to implement
3. Explain the point of your suggestion
with markedown format and with ### for title of each section.
Be polite and friendly so that beginners can understand easily and in detail
`;

function App() {
  const [content, setContent] = useState<string>("");
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const review = async () => {
    setLoading(true);
    try {
      const messages = [
        {
          role: "user" as const,
          content: prompt + content,
        },
      ];

      console.log("Messages sent to OpenAI:", messages); //checking the messages being sent

      const result = await openai.completion(messages);
      setResult(result);
      console.log("Review result:", result);
      setLoading(false);
      console.log("Loading state", loading);
      return result;
    } catch (error) {
      console.error("Review failed:", error);
      setResult(`Error: ${(error as Error).message}`);
      setLoading(false);
    }
  };

  const handleReview = () => {
    review();
  };

  return (
    <div className="min-h-screen bg-gray-200 flex">
      {/* Left half - Textarea with black background */}
      <div className=" w-1/2 bg-black p-4" style={{ height: "80vh" }}>
        <textarea
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-full bg-black text-white border border-gray-600 p-4 resize-none focus:outline-none focus:border-blue-500"
          placeholder="Enter your text here..."
        />
        <div className="flex justify-center">
          <button
            onClick={handleReview}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Get review
          </button>
        </div>
      </div>

      {/* Right half - Content area */}
      <div className="w-1/2 bg-gray-300 flex items-center justify-center">
        <div className="flex flex-col items-center justify-center h-full">
          <h1>Review Result</h1>
          {loading ? (
            <div>
              <CircularProgress size={60} color="primary" />
              <p className="text-gray-600 mt-4">Analyzing your code...</p>
            </div>
          ) : result ? (
            <div className="bg-white border border-gray-400 rounded shadow-md w-full h-3/4 overflow-auto p-4">
              <div className="markdown-content">
              <Markdown>
                {/* {result.split("\n").map((line, index) => (
                <p key={index} className="mb-2">
                  {line}
                </p>
              ))} */}
                {result}
              </Markdown>
              </div>
            </div>
          ) : (
            <p className="text-gray-600">
              The review result will be displayed here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

//TODO revise style of right site to show response better
