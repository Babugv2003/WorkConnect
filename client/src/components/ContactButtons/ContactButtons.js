import PropTypes from 'prop-types';
import {MessageCircle, Phone} from 'lucide-react';

import AppButton from '../AppButton/AppButton';

import css from './ContactButtons.module.less';

/**
 *
 * Usage of ContactButtons
 * <ContactButtons phone="9800000001" name="Ravi" />
 *
 * Shown only after a booking is accepted (privacy rule).
 * "Call" opens the phone dialer, "WhatsApp" opens a chat.
 *
 */

const ContactButtons = ({phone, name}) => {
	const message = encodeURIComponent(`Hi ${name}, I am contacting you from WorkConnect about my booking.`);

	return (
		<div data-testid={'contactButtons'} className={css.buttons}>
			<AppButton href={`tel:+91${phone}`} variant="secondary" size="small" icon={<Phone size={16} />}>Call</AppButton>
			<AppButton href={`https://wa.me/91${phone}?text=${message}`} variant="success" size="small" icon={<MessageCircle size={16} />}>WhatsApp</AppButton>
		</div>
	);
};

ContactButtons.propTypes = {
	name: PropTypes.string.isRequired,
	phone: PropTypes.string.isRequired
};

export default ContactButtons;
