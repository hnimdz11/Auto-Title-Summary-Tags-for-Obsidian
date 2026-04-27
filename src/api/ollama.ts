import { requestUrl } from "obsidian";
import { AIProvider } from "../interfaces";

export class OllamaProvider implements AIProvider {
	private url: string;
	private model: string;

	constructor(url: string, model: string) {
		this.url = url.replace(/\/$/, "");
		this.model = model;
	}

	private async callOllama(text: string, prompt: string, temp: number): Promise<string> {
		const endpoint = `${this.url}/api/generate`;
		const fullPrompt = `${prompt}\n\nText:\n${text}`;
		
		const payload = {
			model: this.model,
			prompt: fullPrompt,
			stream: false,
			format: "json",
			options: {
				temperature: temp
			}
		};

		try {
			const response = await requestUrl({
				url: endpoint,
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify(payload)
			});

			if (response.status !== 200) {
				throw new Error(`Ollama Error: ${response.status} - ${response.text}`);
			}

			return response.json.response;
		} catch (error) {
			if (error.message && error.message.includes("ECONNREFUSED")) {
				throw new Error("Ollama chưa chạy hoặc sai URL. Vui lòng kiểm tra lại.");
			}
			throw new Error(`Ollama Connection Error: ${error.message}`);
		}
	}

	async generateAll(text: string, prompt: string, temp: number): Promise<{title?: string, summary?: string, tags?: string[]}> {
		const result = await this.callOllama(text, prompt, temp);
		try {
			const parsed = JSON.parse(result);
			return parsed;
		} catch (e) {
			throw new Error("Failed to parse Ollama response for All tasks.");
		}
	}

	async testConnection(): Promise<boolean> {
		try {
			const endpoint = `${this.url}/api/tags`;
			const response = await requestUrl({ url: endpoint });
			if (response.status === 200) {
				return true;
			}
			return false;
		} catch (error) {
			throw new Error("Ollama chưa chạy. Vui lòng khởi động Ollama.");
		}
	}

	static async getModels(url: string): Promise<string[]> {
		try {
			const endpoint = `${url.replace(/\/$/, "")}/api/tags`;
			const response = await requestUrl({ url: endpoint });
			if (response.status === 200) {
				return response.json.models.map((m: any) => m.name);
			}
			return [];
		} catch (e) {
			return [];
		}
	}
}
