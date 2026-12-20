import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { rtdb } from "./firebase-mock";

const reading = {
  BPM: 72,
  SPO2: 98,
  Temp: 36.6,
  Pressure: 1009.5,
  Lat: 12.9716,
  Long: 77.5946,
  Compass: { X: 0.1, Y: 2.1, Z: 9.7 },
  Alert: 0,
  STATUS: "1",
};

const groqReply = (content: string) => ({
  ok: true,
  json: async () => ({
    choices: [{ message: { content } }],
    usage: { total_time: 0.2, queue_time: 0.01, prompt_time: 0.05, completion_time: 0.14 },
  }),
});

describe("Chat page", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    rtdb.root = reading;
    localStorage.clear();
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(groqReply("Your vitals look steady."));
    vi.stubGlobal("fetch", fetchMock);
    window.history.pushState({}, "", "/chat");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // Renders the chat, sends one question and returns the request sent to Groq.
  const ask = async (question: string) => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText("Type your query here..."), {
      target: { value: question },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    return { url, body: JSON.parse(init.body) };
  };

  it("asks Groq's openai/gpt-oss-20b, not the retired llama-3.1-8b-instant", async () => {
    const { url, body } = await ask("How am I doing?");

    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(body.model).toBe("openai/gpt-oss-20b");
    expect(await screen.findByText("Your vitals look steady.")).toBeInTheDocument();
  });

  it("tells the model the BMP180 reading is ambient pressure in hPa, not blood pressure", async () => {
    const { body } = await ask("Is my pressure okay?");
    const systemPrompt: string = body.messages[0].content;

    expect(systemPrompt).toContain("1009.5 hPa");
    expect(systemPrompt).not.toContain("Blood Pressure");
    expect(systemPrompt).not.toContain("mmHg");
  });
});
