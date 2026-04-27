import { App, PluginSettingTab, Setting, Notice } from "obsidian";
import AIAssistantPlugin from "./main";
import { DEFAULT_SETTINGS } from "./interfaces";
import { GeminiProvider } from "./api/gemini";
import { OllamaProvider } from "./api/ollama";

export class AIAssistantSettingTab extends PluginSettingTab {
	plugin: AIAssistantPlugin;

	constructor(app: App, plugin: AIAssistantPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'AI Assistant Settings' });
		
		const tabsContainer = containerEl.createDiv('tabs-container');
		const generalTabBtn = tabsContainer.createEl('button', { text: 'General' });
		const aiTabBtn = tabsContainer.createEl('button', { text: 'AI Configuration' });

		const generalContainer = containerEl.createDiv('general-settings');
		const aiContainer = containerEl.createDiv('ai-settings');
		
		generalContainer.style.display = 'block';
		aiContainer.style.display = 'none';

		generalTabBtn.onclick = () => {
			generalContainer.style.display = 'block';
			aiContainer.style.display = 'none';
		};
		aiTabBtn.onclick = () => {
			generalContainer.style.display = 'none';
			aiContainer.style.display = 'block';
		};

		this.buildGeneralTab(generalContainer);
		this.buildAITab(aiContainer);
		
		new Setting(containerEl)
			.addButton(btn => btn
				.setButtonText("Khôi phục mặc định")
				.setWarning()
				.onClick(async () => {
					this.plugin.settings = Object.assign({}, DEFAULT_SETTINGS);
					await this.plugin.saveSettings();
					this.display();
					new Notice("Đã khôi phục cài đặt gốc.");
				}));
	}

	private buildGeneralTab(containerEl: HTMLElement) {
		new Setting(containerEl)
			.setName("Bật tạo Title")
			.setDesc("Tự động đổi tên file dựa trên nội dung.")
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableTitle)
				.onChange(async (value) => {
					this.plugin.settings.enableTitle = value;
					await this.plugin.saveSettings();
				}));



		new Setting(containerEl)
			.setName("Bật tạo Summary")
			.setDesc("Thêm một đoạn tóm tắt ở đầu bài viết.")
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableSummary)
				.onChange(async (value) => {
					this.plugin.settings.enableSummary = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName("Bật tạo Tags")
			.setDesc("Cập nhật tags vào Frontmatter.")
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enableTags)
				.onChange(async (value) => {
					this.plugin.settings.enableTags = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName("Số lượng tags tối đa")
			.addDropdown(drop => drop
				.addOptions({"3": "3", "5": "5", "10": "10"})
				.setValue(this.plugin.settings.maxTags.toString())
				.onChange(async (value) => {
					this.plugin.settings.maxTags = parseInt(value);
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName("Format Tags")
			.addDropdown(drop => drop
				.addOption("lowercase", "lowercase")
				.addOption("kebab-case", "kebab-case")
				.addOption("camelCase", "camelCase")
				.setValue(this.plugin.settings.tagFormat)
				.onChange(async (value: "lowercase"| "kebab-case"| "camelCase") => {
					this.plugin.settings.tagFormat = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName("Thư mục loại trừ")
			.setDesc("Danh sách thư mục bỏ qua khi chạy hàng loạt (cách nhau bởi dấu phẩy).")
			.addText(text => text
				.setValue(this.plugin.settings.excludedFolders)
				.onChange(async (value) => {
					this.plugin.settings.excludedFolders = value;
					await this.plugin.saveSettings();
				}));
	}

	private buildAITab(containerEl: HTMLElement) {
		new Setting(containerEl)
			.setName("AI Provider")
			.addDropdown(drop => drop
				.addOption("gemini", "Google Gemini (API)")
				.addOption("ollama", "Local Ollama")
				.setValue(this.plugin.settings.defaultProvider)
				.onChange(async (value: "gemini" | "ollama") => {
					this.plugin.settings.defaultProvider = value;
					await this.plugin.saveSettings();
					this.display(); // refresh view
				}));

		new Setting(containerEl)
			.setName("Temperature")
			.setDesc("0.0 - 1.0 (sáng tạo).")
			.addText(text => text
				.setValue(this.plugin.settings.temperature.toString())
				.onChange(async (value) => {
					this.plugin.settings.temperature = parseFloat(value);
					await this.plugin.saveSettings();
				}));

		if (this.plugin.settings.defaultProvider === "gemini") {
			new Setting(containerEl)
				.setName("Gemini API Key")
				.addText(text => text
					.setValue(this.plugin.settings.geminiApiKey)
					.onChange(async (value) => {
						this.plugin.settings.geminiApiKey = value;
						await this.plugin.saveSettings();
					}));

			new Setting(containerEl)
				.setName("Gemini Model")
				.addDropdown(drop => drop
					.addOptions({
						"gemini-3.1-pro-preview": "Gemini 3.1 Pro (Preview)",
						"gemini-3-flash-preview": "Gemini 3 Flash (Preview)",
						"gemini-3.1-flash-lite-preview": "Gemini 3.1 Flash-Lite (Preview)",
						"gemini-2.5-pro": "Gemini 2.5 Pro",
						"gemini-2.5-flash": "Gemini 2.5 Flash",
						"gemini-2.5-flash-lite": "Gemini 2.5 Flash-Lite"
					})
					.setValue(this.plugin.settings.geminiModel)
					.onChange(async (value) => {
						this.plugin.settings.geminiModel = value;
						await this.plugin.saveSettings();
					}));

			new Setting(containerEl)
				.addButton(btn => btn
					.setButtonText("Test Connection")
					.onClick(async () => {
						const gemini = new GeminiProvider(this.plugin.settings.geminiApiKey, this.plugin.settings.geminiModel);
						try {
							await gemini.testConnection();
							new Notice("Kết nối Gemini thành công!");
						} catch (e) {
							new Notice("Lỗi Gemini: " + e.message);
						}
					}));
		} else {
			new Setting(containerEl)
				.setName("Ollama URL")
				.addText(text => text
					.setValue(this.plugin.settings.ollamaUrl)
					.onChange(async (value) => {
						this.plugin.settings.ollamaUrl = value;
						await this.plugin.saveSettings();
					}));

			const modelSetting = new Setting(containerEl)
				.setName("Ollama Model")
				.setDesc("Load từ local.");
			
			const loadModels = async () => {
				try {
					const models = await OllamaProvider.getModels(this.plugin.settings.ollamaUrl);
					if (models.length > 0) {
						modelSetting.addDropdown(drop => {
							models.forEach(m => drop.addOption(m, m));
							drop.setValue(this.plugin.settings.ollamaModel);
							drop.onChange(async (val) => {
								this.plugin.settings.ollamaModel = val;
								await this.plugin.saveSettings();
							});
						});
					} else {
						modelSetting.addText(text => text.setValue(this.plugin.settings.ollamaModel).onChange(async (val) => {
							this.plugin.settings.ollamaModel = val;
							await this.plugin.saveSettings();
						}));
					}
				} catch (e) {
					modelSetting.addText(text => text.setValue(this.plugin.settings.ollamaModel));
				}
			};
			loadModels();

			new Setting(containerEl)
				.addButton(btn => btn
					.setButtonText("Test Connection")
					.onClick(async () => {
						const ollama = new OllamaProvider(this.plugin.settings.ollamaUrl, this.plugin.settings.ollamaModel);
						try {
							const success = await ollama.testConnection();
							if (success) new Notice("Kết nối Ollama thành công!");
							else new Notice("Ollama phản hồi lỗi.");
						} catch (e) {
							new Notice(e.message);
						}
					}));
		}

		containerEl.createEl('h3', { text: 'Prompts' });

		new Setting(containerEl)
			.setName("Title Prompt")
			.addTextArea(text => {
				text.inputEl.style.width = '100%';
				text.inputEl.style.height = '100px';
				text.setValue(this.plugin.settings.titlePrompt)
					.onChange(async (value) => {
						this.plugin.settings.titlePrompt = value;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Summary Prompt")
			.addTextArea(text => {
				text.inputEl.style.width = '100%';
				text.inputEl.style.height = '100px';
				text.setValue(this.plugin.settings.summaryPrompt)
					.onChange(async (value) => {
						this.plugin.settings.summaryPrompt = value;
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Tags Prompt")
			.addTextArea(text => {
				text.inputEl.style.width = '100%';
				text.inputEl.style.height = '100px';
				text.setValue(this.plugin.settings.tagsPrompt)
					.onChange(async (value) => {
						this.plugin.settings.tagsPrompt = value;
						await this.plugin.saveSettings();
					});
			});
	}
}
