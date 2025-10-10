import axios from "axios";

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

class OpenaiClient {
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    console.log("OpenAI API Key:", this.apiKey ? "YES" : "NO"); //checking if the API key is loaded correctly
  }

  async completion(messages: Message[]): Promise<string> {
    if (!this.apiKey) {
      throw new Error("OpenAI API key is not set in environment variables.");
    }
    const requestData = {
      model: "gpt-3.5-turbo",
      messages: messages,
      max_tokens: 150, // Limit response length
    };
    try {
      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
          },
          timeout: 30000, // Set timeout to 30 seconds
        }
      );
      const data = response.data;
      return data.choices[0].message.content;
    } catch (error) {
      console.error("Error during OpenAI API request:", error);

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const errorMessage =
          error.response?.data?.error?.message || error.message;

        if (status === 429) {
          throw new Error(
            "Rate limit exceeded. Please wait a moment and try again."
          );
        } else if (status === 401) {
          throw new Error("Invalid API key. Please check your OpenAI API key.");
        } else if (status === 403) {
          throw new Error("Access denied. Check your API key permissions.");
        } else {
          throw new Error(`OpenAI API failed (${status}): ${errorMessage}`);
        }
      }

      throw error;
    }
  }
}
const openai = new OpenaiClient();
export default openai;
