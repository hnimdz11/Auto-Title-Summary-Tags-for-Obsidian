export class TextCleaner {
	static clean(text: string, maxLength: number = 8000): string {
		let cleaned = text;

		// Remove frontmatter
		cleaned = cleaned.replace(/^---\n[\s\S]*?\n---\n/, '');

		// Remove code blocks
		cleaned = cleaned.replace(/```[\s\S]*?```/g, '');

		// Remove inline code
		cleaned = cleaned.replace(/`[^`]*`/g, '');

		// Remove images
		cleaned = cleaned.replace(/!\[.*?\]\(.*?\)/g, '');

		// Remove long URLs
		cleaned = cleaned.replace(/https?:\/\/[^\s]+/g, '');

		// Remove HTML tags
		cleaned = cleaned.replace(/<[^>]*>/g, '');

		// Truncate to save tokens (e.g., 8000 characters by default)
		if (cleaned.length > maxLength) {
			cleaned = cleaned.substring(0, maxLength) + '...';
		}

		return cleaned.trim();
	}
}
