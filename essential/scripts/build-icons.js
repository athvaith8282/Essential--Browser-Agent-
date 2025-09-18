/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const sizes = [16, 32, 48, 128];
const root = path.resolve(__dirname, '..');
const iconsDir = path.join(root, 'icons');
const svgPath = path.join(iconsDir, 'icon.svg');

async function ensureDir(dir) {
	await fs.promises.mkdir(dir, { recursive: true });
}

async function build() {
	if (!fs.existsSync(svgPath)) {
		console.error(`SVG not found at: ${svgPath}`);
		process.exit(1);
	}
	await ensureDir(iconsDir);
	const svg = await fs.promises.readFile(svgPath);
	await Promise.all(
		sizes.map(async (size) => {
			const out = path.join(iconsDir, `${size}.png`);
			await sharp(svg).resize(size, size).png().toFile(out);
			console.log(`Wrote ${out}`);
		})
	);
	console.log('Icons built.');
}

build().catch((err) => {
	console.error(err);
	process.exit(1);
});
