export interface AIAssistantSettings {
	// General
	enableTitle: boolean;
	enableSummary: boolean;
	enableTags: boolean;
	maxTags: number;
	tagFormat: "camelCase" | "kebab-case" | "lowercase";
	excludedFolders: string; // comma separated

	// AI
	defaultProvider: "gemini" | "ollama";
	geminiApiKey: string;
	geminiModel: string;
	ollamaUrl: string;
	ollamaModel: string;
	temperature: number;
	
	// Prompts
	titlePrompt: string;
	summaryPrompt: string;
	tagsPrompt: string;
}

export const DEFAULT_SETTINGS: AIAssistantSettings = {
	enableTitle: true,
	enableSummary: true,
	enableTags: true,
	maxTags: 5,
	tagFormat: "kebab-case",
	excludedFolders: "",
	defaultProvider: "gemini",
	geminiApiKey: "",
	geminiModel: "gemini-3-flash-preview",
	ollamaUrl: "http://localhost:11434",
	ollamaModel: "llama3",
	temperature: 0.7,
	titlePrompt: "Generate a short, catchy, and accurate title for the text. Output language must match the text language.",
	summaryPrompt: "Generate a summary of the text as a list of bullet points. Output language must match the text language.",
	tagsPrompt: "Generate relevant tags for the text.",
};

export interface AIProvider {
	generateAll(text: string, prompt: string, temp: number): Promise<{title?: string, summary?: string, tags?: string[]}>;
	testConnection(): Promise<boolean>;
}
