import PropTypes from 'prop-types';

import {useCallback, useId, useState} from 'react';
import {ImagePlus, X} from 'lucide-react';

import {ACCEPTED_TYPES, checkImageFile, MAX_FILE_MB} from '../../utils/image';

import css from './ImageUploader.module.less';

/**
 *
 * Usage of ImageUploader
 * <ImageUploader
 *     label="Photos of the problem"
 *     images={[{id: 'p1', url: 'data:image/jpeg...', caption: 'Kitchen tap'}]}
 *     max={3}
 *     busy={isUploading}
 *     onAddFiles={(files) => ...}     // the parent shrinks and saves them
 *     onRemove={(id) => ...}
 *     onOpen={(index) => ...}         // optional: open the photo viewer
 * />
 *
 * Drag photos onto the box, or tap it to choose (on phones this also offers the camera).
 * Wrong file types and very big files are rejected here with a clear message.
 *
 */

const Thumb = ({image, index, onRemove, onOpen}) => {
	const removeHandler = useCallback(() => onRemove(image.id), [image.id, onRemove]);
	const openHandler = useCallback(() => onOpen?.(index), [index, onOpen]);

	return (
		<li className={css.thumb}>
			<button type="button" className={css.thumbImage} onClick={openHandler} aria-label={`Open photo ${index + 1}`} disabled={!onOpen}>
				<img src={image.url} alt={image.caption || `Photo ${index + 1}`} />
			</button>
			{image.caption ? <span className={css.caption}>{image.caption}</span> : null}
			<button type="button" className={css.remove} onClick={removeHandler} aria-label={`Remove photo ${index + 1}`}><X size={14} aria-hidden="true" /></button>
		</li>
	);
};

Thumb.propTypes = {
	image: PropTypes.shape({caption: PropTypes.string, id: PropTypes.string, url: PropTypes.string}).isRequired,
	index: PropTypes.number.isRequired,
	onRemove: PropTypes.func.isRequired,
	onOpen: PropTypes.func
};

const ImageUploader = ({label, hint, images = [], max = 6, busy = false, onAddFiles, onRemove, onOpen}) => {
	const inputId = useId();
	const [isDragging, setIsDragging] = useState(false);
	const [errors, setErrors] = useState([]);
	const spaceLeft = max - images.length;

	// Check files, keep the good ones (up to the space left), report the rest
	const handleFiles = useCallback((fileList) => {
		const files = Array.from(fileList);
		const problems = [];
		const good = [];
		files.forEach((file) => {
			const problem = checkImageFile(file);
			if (problem) {
				problems.push(problem);
			} else {
				good.push(file);
			}
		});
		if (good.length > spaceLeft) {
			problems.push(`Only ${spaceLeft} more photo${spaceLeft === 1 ? '' : 's'} can be added`);
		}
		setErrors(problems);
		const allowed = good.slice(0, Math.max(spaceLeft, 0));
		if (allowed.length > 0) {
			onAddFiles(allowed);
		}
	}, [onAddFiles, spaceLeft]);

	const inputHandler = useCallback((event) => {
		handleFiles(event.target.files);
		// Reset so choosing the same file again still fires "change"
		event.target.value = '';
	}, [handleFiles]);

	const dragOverHandler = useCallback((event) => {
		event.preventDefault();
		setIsDragging(true);
	}, []);

	const dragLeaveHandler = useCallback(() => setIsDragging(false), []);

	const dropHandler = useCallback((event) => {
		event.preventDefault();
		setIsDragging(false);
		if (!busy && spaceLeft > 0) {
			handleFiles(event.dataTransfer.files);
		}
	}, [busy, handleFiles, spaceLeft]);

	return (
		<div data-testid={'imageUploader'} className={css.uploader}>
			<div className={css.head}>
				<span className={css.label}>{label}</span>
				<span className={css.count}>{images.length} of {max}</span>
			</div>

			{images.length > 0 ? (
				<ul className={css.thumbs}>
					{images.map((image, index) => <Thumb key={image.id} image={image} index={index} onRemove={onRemove} onOpen={onOpen} />)}
				</ul>
			) : null}

			{spaceLeft > 0 ? (
				<label
					htmlFor={inputId}
					className={`${css.dropzone} ${isDragging ? css.dragging : ''} ${busy ? css.busy : ''}`}
					onDragOver={dragOverHandler}
					onDragLeave={dragLeaveHandler}
					onDrop={dropHandler}
				>
					<input id={inputId} type="file" accept={ACCEPTED_TYPES.join(',')} multiple={spaceLeft > 1} onChange={inputHandler} disabled={busy} className="srOnly" />
					{busy ? (
						<>
							<span className={css.spinner} aria-hidden="true" />
							<strong>Uploading...</strong>
						</>
					) : (
						<>
							<ImagePlus size={28} strokeWidth={1.6} className={css.icon} aria-hidden="true" />
							<strong>{isDragging ? 'Drop the photos here' : 'Add photos'}</strong>
							<span className={css.hint}>{hint || `Drag & drop or tap to choose. JPG, PNG or WebP, up to ${MAX_FILE_MB} MB.`}</span>
						</>
					)}
				</label>
			) : <p className={css.full}>Maximum {max} photos. Remove one to add another.</p>}

			{errors.length > 0 ? (
				<ul className={css.errors} role="alert">
					{errors.map((error) => <li key={error}>{error}</li>)}
				</ul>
			) : null}
		</div>
	);
};

ImageUploader.propTypes = {
	label: PropTypes.string.isRequired,
	onAddFiles: PropTypes.func.isRequired,
	onRemove: PropTypes.func.isRequired,
	busy: PropTypes.bool,
	hint: PropTypes.string,
	images: PropTypes.array,
	max: PropTypes.number,
	onOpen: PropTypes.func
};

export default ImageUploader;
