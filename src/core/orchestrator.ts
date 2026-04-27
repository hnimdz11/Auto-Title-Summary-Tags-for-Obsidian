import { App, TFile, Notice } from "obsidian";
import { AIAssistantSettings, AIProvider } from "../interfaces";
import { GeminiProvider } from "../api/gemini";
import { OllamaProvider } from "../api/ollama";
import { TextCleaner } from "./text-cleaner";
import { FileEditor } from "./file-editor";

export class Orchestrator {
	private app: App;
	private settings: AIAssistantSettings;

	constructor(app: App, settings: AIAssistantSettings) {
		this.app = app;
		this.settings = settings;
	}

	private getProvider(): AIProvider {
		if (this.settings.defaultProvider === "gemini") {
			return new GeminiProvider(this.settings.geminiApiKey, this.settings.geminiModel);
		} else {
			return new OllamaProvider(this.settings.ollamaUrl, this.settings.ollamaModel);
		}
	}

	private async logError(msg: string) {
		const logPath = "AI_generation.log";
		const time = new Date().toISOString();
		const logLine = `[${time}] ${msg}\n`;
		
		const abstractFile = this.app.vault.getAbstractFileByPath(logPath);
		if (abstractFile && abstractFile instanceof TFile) {
			await this.app.vault.append(abstractFile, logLine);
		} else {
			await this.app.vault.create(logPath, logLine);
		}
	}

	async processFile(file: TFile) {
		const content = await this.app.vault.read(file);
		const cleanedContent = TextCleaner.clean(content);

		if (cleanedContent.split(/\s+/).length < 10) {
			new Notice(`File ${file.name} quá ngắn để xử lý.`);
			return;
		}

		const provider = this.getProvider();
		const notice = new Notice(`Đang xử lý ${file.name}...`, 0);
		
		let promptParts = [];
		let jsonFormat: any = {};

		if (this.settings.enableTitle) {
			promptParts.push(`- title: ${this.settings.titlePrompt}`);
			jsonFormat.title = "string";
		}
		if (this.settings.enableSummary) {
			promptParts.push(`- summary: ${this.settings.summaryPrompt}`);
			jsonFormat.summary = "string";
		}
		if (this.settings.enableTags) {
			promptParts.push(`- tags: ${this.settings.tagsPrompt}`);
			jsonFormat.tags = ["string1", "string2"];
		}

		if (promptParts.length === 0) {
			notice.hide();
			new Notice("Chưa bật tác vụ nào (Title, Summary, Tags).");
			return;
		}

		const combinedPrompt = `Analyze the text and follow these instructions to generate metadata:
${promptParts.join('\n')}

Respond ONLY with a valid JSON object in this exact format:
${JSON.stringify(jsonFormat, null, 2)}
No markdown blocks, no extra text.`;

		let title = "";
		let summary = "";
		let tags: string[] = [];

		try {
			const result = await provider.generateAll(cleanedContent, combinedPrompt, this.settings.temperature);
			if (this.settings.enableTitle && result.title) title = result.title;
			if (this.settings.enableSummary && result.summary) summary = result.summary;
			if (this.settings.enableTags && result.tags) tags = result.tags;

			let applied = false;

			// Áp dụng kết quả tuần tự vào file để tránh xung đột
			if (summary) {
				await this.app.vault.process(file, (data) => {
					const lines = data.split('\n');
					let insertIndex = 0;
					if (data.startsWith('---\n')) {
						const endIdx = data.indexOf('\n---\n');
						if (endIdx > -1) {
							const frontmatterSection = data.substring(0, endIdx + 5);
							insertIndex = frontmatterSection.split('\n').length - 1;
						}
					}
					const blockquoteSummary = summary.split('\n').filter(l => l.trim()).map(l => `> ${l}`).join('\n');
					lines.splice(insertIndex, 0, `\n> [!summary]\n${blockquoteSummary}\n`);
					return lines.join('\n');
				});
				applied = true;
			}

			if (tags && tags.length > 0) {
				const formattedTags = tags
					.slice(0, this.settings.maxTags)
					.map(t => FileEditor.formatTag(t, this.settings.tagFormat));
				
				await this.app.fileManager.processFrontMatter(file, (frontmatter) => {
					frontmatter.tags = formattedTags;
				});
				applied = true;
			}

			if (title) {
				await FileEditor.safeRename(this.app, file, title);
				applied = true;
			}

			notice.hide();
			if (applied) {
				new Notice(`Xử lý thành công: ${file.name}`, 3000);
			} else {
				new Notice(`Hoàn tất nhưng không có nội dung nào được áp dụng.`, 3000);
			}

		} catch (error) {
			notice.hide();
			new Notice(`Xử lý thất bại: ${error.message}`, 5000);
			this.logError(error.message);
		}
	}
}
