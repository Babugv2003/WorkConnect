import {useSelector} from 'react-redux';
import {Navigate, useLocation} from 'react-router-dom';

import {ROUTES} from '../../constants/routes';

/**
 *
 * Usage of withRole (HOC)
 * const AdminOnlyPage = withRole(AdminPage, ['admin']);
 * const AnyLoggedInPage = withRole(NotificationsPage);   // any role, just logged in
 *
 * - Not logged in      -> goes to Login, and comes back here after login
 * - Wrong role         -> goes to Home
 * - Allowed            -> shows the page
 *
 */

const withRole = (WrappedComponent, allowedRoles = []) => {
	const RoleGuard = (props) => {
		const user = useSelector((state) => state.auth.user);
		const location = useLocation();

		if (!user) {
			return <Navigate to={ROUTES.LOGIN} replace state={{from: location.pathname + location.search}} />;
		}
		if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
			return <Navigate to={ROUTES.HOME} replace />;
		}
		return <WrappedComponent {...props} />;
	};

	RoleGuard.displayName = `withRole(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
	return RoleGuard;
};

export default withRole;
