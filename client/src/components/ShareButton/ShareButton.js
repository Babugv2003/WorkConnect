import PropTypes from 'prop-types';

import {useCallback} from 'react';
import {useDispatch} from 'react-redux';
import {Share2} from 'lucide-react';

import {showToastAction} from '../../actions/uiActions';
import AppButton from '../AppButton/AppButton';

/**
 *
 * Usage of ShareButton
 * <ShareButton title="Ravi Kumar, Electrician on WorkConnect" />
 *
 * Phones: opens the share menu (WhatsApp, SMS...).
 * Computers: copies the page link and says so.
 *
 */

const ShareButton = ({title, url}) => {
	const dispatch = useDispatch();

	const shareHandler = useCallback(async () => {
		const link = url || window.location.href;
		if (navigator.share) {
			try {
				await navigator.share({title, url: link});
			} catch (error) {
				// User closed the share menu: nothing to do
			}
			return;
		}
		try {
			await navigator.clipboard.writeText(link);
			dispatch(showToastAction('Link copied. Paste it in WhatsApp or SMS.'));
		} catch (error) {
			dispatch(showToastAction('Could not copy the link. Copy it from the address bar.', 'error'));
		}
	}, [dispatch, title, url]);

	return <AppButton data-testid={'shareButton'} variant="secondary" size="small" icon={<Share2 size={16} />} onClick={shareHandler}>Share</AppButton>;
};

ShareButton.propTypes = {
	title: PropTypes.string.isRequired,
	url: PropTypes.string
};

export default ShareButton;
