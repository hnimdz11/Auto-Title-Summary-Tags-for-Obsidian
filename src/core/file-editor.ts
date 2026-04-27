import { App, TFile } from "obsidian";

export class FileEditor {
	static sanitizeFilename(name: string): string {
		return name.replace(/[\\/:*?"<>|]/g, "").trim();
	}

	static formatTag(tag: string, format: string): string {
		let cleanTag = tag.replace(/^#/, "").trim();
		
		if (format === "lowercase") {
			return cleanTag.toLowerCase().replace(/\s+/g, "");
		} else if (format === "kebab-case") {
			return cleanTag.toLowerCase().replace(/\s+/g, "-");
		} else if (format === "camelCase") {
			return cleanTag.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
				return index === 0 ? word.toLowerCase() : word.toUpperCase();
			}).replace(/\s+/g, "");
		}
		return cleanTag;
	}

	static async safeRename(app: App, file: TFile, newName: string): Promise<void> {
		let cleanName = this.sanitizeFilename(newName);
		if (!cleanName || cleanName === file.basename) return;

		let folderPath = file.parent?.path;
		if (folderPath === "/") folderPath = "";
		
		let targetPath = `${folderPath ? folderPath + "/" : ""}${cleanName}.md`;
		
		let counter = 1;
		while (app.vault.getAbstractFileByPath(targetPath)) {
			targetPath = `${folderPath ? folderPath + "/" : ""}${cleanName} (${counter}).md`;
			counter++;
		}

		await app.fileManager.renameFile(file, targetPath);
	}
}
