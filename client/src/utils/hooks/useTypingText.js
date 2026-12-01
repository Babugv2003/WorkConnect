import {useEffect, useState} from 'react';

import {prefersReducedMotion} from './motion';

/**
 *
 * Usage of useTypingText
 * const text = useTypingText(['fan repair', 'tap leaking'], isActive);
 *
 * Types each phrase letter by letter, waits, deletes it, then moves to the next one.
 * Used for the search box placeholder. Stops (and shows the first phrase) when isActive is false.
 *
 */

const TYPE_MS = 70;
const DELETE_MS = 35;
const HOLD_MS = 1600;

export const useTypingText = (phrases, isActive = true) => {
	const [phraseIndex, setPhraseIndex] = useState(0);
	const [length, setLength] = useState(0);
	const [isDeleting, setIsDeleting] = useState(false);

	const phrase = phrases[phraseIndex % phrases.length] || '';

	useEffect(() => {
		if (!isActive || prefersReducedMotion()) {
			return undefined;
		}

		let delay = isDeleting ? DELETE_MS : TYPE_MS;
		if (!isDeleting && length === phrase.length) {
			delay = HOLD_MS;
		}

		const timer = setTimeout(() => {
			if (!isDeleting && length === phrase.length) {
				setIsDeleting(true);
			} else if (isDeleting && length === 0) {
				setIsDeleting(false);
				setPhraseIndex((index) => index + 1);
			} else {
				setLength((value) => value + (isDeleting ? -1 : 1));
			}
		}, delay);

		return () => clearTimeout(timer);
	}, [isActive, isDeleting, length, phrase.length]);

	if (!isActive || prefersReducedMotion()) {
		return phrases[0] || '';
	}
	return phrase.slice(0, length);
};

export default useTypingText;
