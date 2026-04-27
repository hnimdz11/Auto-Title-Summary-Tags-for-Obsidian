import { requestUrl } from "obsidian";
import { AIProvider } from "../interfaces";

export class GeminiProvider implements AIProvider {
	private apiKey: string;
	private model: string;

	constructor(apiKey: string, model: string) {
		this.apiKey = apiKey;
		this.model = model;
	}

	private async callGemini(text: string, prompt: string, temp: number): Promise<string> {
		if (!this.apiKey) {
			throw new Error("Gemini API Key is missing. Please set it in settings.");
		}

		const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
		
		const payload = {
			contents: [
				{
					role: "user",
					parts: [
						{ text: prompt + "\n\nText:\n" + text }
					]
				}
			],
			generationConfig: {
				temperature: temp,
				responseMimeType: "application/json"
			}
		};

		try {
			const response = await requestUrl({
				url: url,
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify(payload),
				throw: false
			});

			if (response.status !== 200) {
				const errBody = response.json ? JSON.stringify(response.json) : response.text;
				throw new Error(`Gemini API Error: ${response.status} - ${errBody}`);
			}

			const data = response.json;
			if (data.candidates && data.candidates.length > 0) {
				return data.candidates[0].content.parts[0].text;
			}
			throw new Error("Invalid response format from Gemini");
		} catch (error) {
			throw new Error(`Gemini Connection Error: ${error.message}`);
		}
	}

	async generateAll(text: string, prompt: string, temp: number): Promise<{title?: string, summary?: string, tags?: string[]}> {
		const result = await this.callGemini(text, prompt, temp);
		try {
			const parsed = JSON.parse(result);
			return parsed;
		} catch (e) {
			throw new Error("Failed to parse Gemini response for All tasks.");
		}
	}

	async testConnection(): Promise<boolean> {
		try {
			await this.callGemini("Hello", "Return JSON: {\"status\": \"ok\"}", 0.1);
			return true;
		} catch (e) {
			throw e;
		}
	}
}
