import { App, TFolder, TFile, Notice } from "obsidian";
import { Orchestrator } from "./orchestrator";

export class BulkProcessor {
	static async processFolder(app: App, folder: TFolder, orchestrator: Orchestrator, excludedFolders: string) {
		const excludeList = excludedFolders.split(',').map(f => f.trim()).filter(f => f.length > 0);
		
		const filesToProcess: TFile[] = [];

		const traverse = (currentFolder: TFolder) => {
			if (excludeList.includes(currentFolder.name)) return;
			
			for (const child of currentFolder.children) {
				if (child instanceof TFolder) {
					traverse(child);
				} else if (child instanceof TFile && child.extension === "md") {
					filesToProcess.push(child);
				}
			}
		};

		traverse(folder);

		if (filesToProcess.length === 0) {
			new Notice(`Không tìm thấy file markdown nào trong thư mục ${folder.name}`);
			return;
		}

		new Notice(`Bắt đầu xử lý hàng loạt ${filesToProcess.length} files trong ${folder.name}...`);
		
		for (let i = 0; i < filesToProcess.length; i++) {
			const file = filesToProcess[i];
			await orchestrator.processFile(file);
			
			// Thêm delay 4 giây để tránh bị Rate Limit của API
			if (i < filesToProcess.length - 1) {
				await new Promise(resolve => setTimeout(resolve, 4000));
			}
		}

		new Notice(`Đã xử lý xong toàn bộ files trong ${folder.name}!`);
	}
}
