import PropTypes from 'prop-types';

import {useCallback, useState} from 'react';
import {ImageOff} from 'lucide-react';

import {getPhotoSrcSet, getPhotoUrl} from '../../constants/photos';

import css from './Photo.module.less';

/**
 *
 * Usage of Photo
 * <Photo id={257736} alt="Electrician at work" sizes="(min-width: 900px) 33vw, 100vw" />
 * <Photo src={uploadedDataUrl} alt="My work" />            -> a photo the user uploaded
 * <Photo id={null} fallbackIcon={<Zap />} tone="#FFC233" /> -> no photo: coloured panel with icon
 *
 * - Lazy loads (only downloads when it comes near the screen)
 * - Fades in when loaded, shows a soft coloured block while loading
 * - If the photo fails to load, shows the fallback panel instead of a broken image
 * - Always fills its parent; give the parent a size or aspect-ratio
 *
 */

const Photo = ({id, src = '', alt = '', sizes = '100vw', tone = '#dce4f1', fallbackIcon = null, eager = false, className = ''}) => {
	const [status, setStatus] = useState(id || src ? 'loading' : 'failed');

	const loadHandler = useCallback(() => setStatus('loaded'), []);
	const errorHandler = useCallback(() => setStatus('failed'), []);

	return (
		<span data-testid={'photo'} className={`${css.frame} ${className}`} style={{'--tone': tone}}>
			{status === 'failed' ? (
				<span className={css.fallback} aria-hidden="true">{fallbackIcon || <ImageOff size={36} strokeWidth={1.5} />}</span>
			) : (
				<img
					className={`${css.image} ${status === 'loaded' ? css.loaded : ''}`}
					src={src || getPhotoUrl(id, 800)}
					srcSet={src ? undefined : getPhotoSrcSet(id)}
					sizes={src ? undefined : sizes}
					alt={alt}
					loading={eager ? 'eager' : 'lazy'}
					decoding="async"
					onLoad={loadHandler}
					onError={errorHandler}
				/>
			)}
		</span>
	);
};

Photo.propTypes = {
	alt: PropTypes.string,
	className: PropTypes.string,
	eager: PropTypes.bool,
	fallbackIcon: PropTypes.node,
	id: PropTypes.number,
	sizes: PropTypes.string,
	src: PropTypes.string,
	tone: PropTypes.string
};

export default Photo;
