import AppButton from '../../components/AppButton/AppButton';
import {ROUTES} from '../../constants/routes';

import css from './NotFoundPage.module.less';

/**
 *
 * NotFoundPage
 * Shown for any URL that does not exist.
 *
 */

const NotFoundPage = () => {
	return (
		<div data-testid={'notFoundPage'} className={`container ${css.page}`}>
			<p className={css.code}>404</p>
			<h1 className={css.title}>This page is under repair</h1>
			<p className={css.text}>We could not find what you were looking for.</p>
			<AppButton to={ROUTES.HOME} size="large">Go to home</AppButton>
		</div>
	);
};

export default NotFoundPage;
