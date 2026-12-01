/**
 *
 * Image helpers for uploads.
 *
 * Phones take 4-12 MB photos. Before saving, we shrink every photo in the browser
 * (draw it on a <canvas> at a smaller size and save as JPEG). A 6 MB photo becomes ~100 KB.
 *
 * Usage:
 *   const dataUrl = await resizeImage(file, {maxSize: 1000});
 *
 */

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_FILE_MB = 10;

export const IMAGE_SIZES = Object.freeze({
	AVATAR: 320,
	PHOTO: 1000
});

// Returns an error message, or '' if the file is fine
export const checkImageFile = (file) => {
	if (!ACCEPTED_TYPES.includes(file.type)) {
		return `"${file.name}" is not a JPG, PNG or WebP photo`;
	}
	if (file.size > MAX_FILE_MB * 1024 * 1024) {
		return `"${file.name}" is bigger than ${MAX_FILE_MB} MB`;
	}
	return '';
};

const readAsDataUrl = (file) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => resolve(reader.result);
	reader.onerror = () => reject(new Error(`Could not read "${file.name}"`));
	reader.readAsDataURL(file);
});

const loadImage = (src) => new Promise((resolve, reject) => {
	const image = new Image();
	image.onload = () => resolve(image);
	image.onerror = () => reject(new Error('This photo could not be opened'));
	image.src = src;
});

// Shrinks the photo so its longest side is at most maxSize pixels.
// square = true crops the centre to a square (for profile photos).
export const resizeImage = async (file, {maxSize = IMAGE_SIZES.PHOTO, quality = 0.75, square = false} = {}) => {
	const error = checkImageFile(file);
	if (error) {
		throw new Error(error);
	}

	const image = await loadImage(await readAsDataUrl(file));

	// Part of the original photo to use
	let sourceX = 0;
	let sourceY = 0;
	let sourceWidth = image.naturalWidth;
	let sourceHeight = image.naturalHeight;
	if (square) {
		const side = Math.min(sourceWidth, sourceHeight);
		sourceX = (sourceWidth - side) / 2;
		sourceY = (sourceHeight - side) / 2;
		sourceWidth = side;
		sourceHeight = side;
	}

	const scale = Math.min(1, maxSize / Math.max(sourceWidth, sourceHeight));
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(sourceWidth * scale);
	canvas.height = Math.round(sourceHeight * scale);

	const context = canvas.getContext('2d');
	// White background so transparent PNGs don't turn black in JPEG
	context.fillStyle = '#ffffff';
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);

	return canvas.toDataURL('image/jpeg', quality);
};
