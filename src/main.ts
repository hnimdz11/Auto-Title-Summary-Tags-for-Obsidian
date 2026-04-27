import { Plugin, Notice, TFile, TFolder } from "obsidian";
import { AIAssistantSettings, DEFAULT_SETTINGS } from "./interfaces";
import { AIAssistantSettingTab } from "./settings";
import { Orchestrator } from "./core/orchestrator";
import { BulkProcessor } from "./core/bulk";

export default class AIAssistantPlugin extends Plugin {
	settings: AIAssistantSettings;
	orchestrator: Orchestrator;

	async onload() {
		await this.loadSettings();
		this.orchestrator = new Orchestrator(this.app, this.settings);

		const ribbonIconEl = this.addRibbonIcon('bot', 'AI Assistant (Title, Summary, Tags)', (evt: MouseEvent) => {
			this.processCurrentFile();
		});
		ribbonIconEl.addClass('ai-assistant-ribbon-class');

		this.addCommand({
			id: 'process-current-file',
			name: 'Generate cho bài viết hiện tại',
			callback: () => {
				this.processCurrentFile();
			}
		});

		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (file instanceof TFolder) {
					menu.addItem((item) => {
						item
							.setTitle("AI Assistant: Generate cho toàn bộ thư mục")
							.setIcon("bot")
							.onClick(async () => {
								await BulkProcessor.processFolder(this.app, file, this.orchestrator, this.settings.excludedFolders);
							});
					});
				}
			})
		);

		this.addSettingTab(new AIAssistantSettingTab(this.app, this));
	}

	async processCurrentFile() {
		const activeFile = this.app.workspace.getActiveFile();
		if (activeFile) {
			await this.orchestrator.processFile(activeFile);
		} else {
			new Notice('Không có file nào đang mở!');
		}
	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
		// Update orchestrator with new settings
		this.orchestrator = new Orchestrator(this.app, this.settings);
	}
}
